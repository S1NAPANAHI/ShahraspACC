use std::collections::HashMap;

use serde::Deserialize;
use uuid::Uuid;

use crate::application::fx::resolve_line_rate;
use crate::application::ports::{
    AccountRepository, FiscalPeriodRepository, FxRepository, JournalRepository,
};
use crate::domain::fx::RATE_SCALE;
use crate::domain::journal::{
    check_balance, compute_functional_amount, compute_fx_gain_loss, validate_functional_amount,
    JournalEntry, JournalLine,
};
use crate::error::AppError;

#[derive(Debug, Clone, Deserialize)]
pub struct NewLineInput {
    pub account_id: String,
    pub debit_minor: i64,
    pub credit_minor: i64,
    pub description: Option<String>,
    /// Optional functional (reporting) currency for this line; defaults to the account's currency.
    pub functional_currency: Option<String>,
    /// Optional exchange rate snapshot (`rate * 1_000_000`); defaults to 1.0 when absent.
    pub functional_rate_micro: Option<i64>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct NewEntryInput {
    pub date: String,
    pub description: String,
    pub reference: Option<String>,
    pub lines: Vec<NewLineInput>,
    pub profile_id: String,
}

/// Use case: validate per-currency balance, then persist a **draft** entry.
/// If `functional_rate_micro` is not provided for a line, looks up the rate from
/// `exchange_rates` using IRR as base currency, the account's currency as target,
/// and the entry's date.
pub async fn post_entry<
    A: AccountRepository,
    J: JournalRepository,
    F: FxRepository,
    P: FiscalPeriodRepository,
>(
    accounts: &A,
    journal: &J,
    fx: &F,
    fp: &P,
    input: NewEntryInput,
) -> Result<JournalEntry, AppError> {
    if !fp.is_date_allowed(&input.profile_id, &input.date).await? {
        return Err(AppError::InvalidInput(format!(
            "date {} is outside the open fiscal period for profile {}",
            input.date, input.profile_id
        )));
    }
    let entry = build_entry(accounts, fx, &input, "draft").await?;
    journal.insert(&entry).await?;
    Ok(entry)
}

/// Build (without persisting) a journal entry in the given status.
///
/// Shared by the draft and posted paths so both resolve account currencies, snapshot
/// FX rates, validate per-currency balance, and construct the same `JournalEntry`
/// shape. The caller decides whether the entry is inserted alone (draft) or in one
/// transaction with the invoice update (posted).
pub(crate) async fn build_entry<A: AccountRepository, F: FxRepository>(
    accounts: &A,
    fx: &F,
    input: &NewEntryInput,
    status: &str,
) -> Result<JournalEntry, AppError> {
    if input.lines.is_empty() {
        return Err(AppError::InvalidInput(
            "entry must have at least one line".to_string(),
        ));
    }

    let ids: Vec<String> = input.lines.iter().map(|l| l.account_id.clone()).collect();
    let accounts = accounts.get_by_ids(&ids).await?;
    let currency_by_account: HashMap<String, String> =
        accounts.into_iter().map(|a| (a.id, a.currency)).collect();

    let mut lines = Vec::with_capacity(input.lines.len());
    for line in &input.lines {
        let currency = currency_by_account
            .get(&line.account_id)
            .cloned()
            .ok_or_else(|| {
                AppError::InvalidInput(format!("unknown account id: {}", line.account_id))
            })?;
        let amount_minor = line.debit_minor + line.credit_minor;

        // IRR is the functional/base currency (D-021); no FX rate is required.
        if line.functional_currency.is_none()
            && line.functional_rate_micro.is_none()
            && currency == "IRR"
        {
            let journal_line = JournalLine {
                account_id: line.account_id.clone(),
                currency: currency.clone(),
                debit_minor: line.debit_minor,
                credit_minor: line.credit_minor,
                description: line.description.clone(),
                functional_amount_minor: amount_minor,
                functional_currency: "IRR".to_string(),
                functional_rate_micro: RATE_SCALE,
            };
            validate_functional_amount(&journal_line).map_err(AppError::InvalidInput)?;
            lines.push(journal_line);
            continue;
        }

        let functional_rate_micro = if let Some(rate) = line.functional_rate_micro {
            rate
        } else {
            // Look up rate from exchange_rates: IRR -> account currency on entry date
            let (_resolved_currency, resolved_rate) =
                resolve_line_rate(fx, &currency, &input.date).await?;
            resolved_rate
        };

        // Determine final functional_currency: user-provided or resolved (IRR)
        let final_functional_currency = line.functional_currency.clone().unwrap_or_else(|| {
            if line.functional_rate_micro.is_none() {
                "IRR".to_string()
            } else {
                currency.clone()
            }
        });

        if functional_rate_micro <= 0 {
            return Err(AppError::InvalidInput(format!(
                "functional rate must be positive for account {}",
                line.account_id
            )));
        }
        let functional_amount_minor =
            compute_functional_amount(amount_minor, functional_rate_micro);

        let journal_line = JournalLine {
            account_id: line.account_id.clone(),
            currency,
            debit_minor: line.debit_minor,
            credit_minor: line.credit_minor,
            description: line.description.clone(),
            functional_amount_minor,
            functional_currency: final_functional_currency,
            functional_rate_micro,
        };
        validate_functional_amount(&journal_line).map_err(AppError::InvalidInput)?;
        lines.push(journal_line);
    }

    check_balance(&lines).map_err(AppError::InvalidInput)?;

    let entry = JournalEntry {
        id: Uuid::new_v4().to_string(),
        date: input.date.clone(),
        description: input.description.clone(),
        reference: input.reference.clone(),
        status: status.to_string(),
        lines,
    };

    Ok(entry)
}

/// Use case: list all entries (any status), newest first by date then id.
pub async fn list_entries<J: JournalRepository>(
    journal: &J,
) -> Result<Vec<JournalEntry>, AppError> {
    journal.list_all().await
}

/// Use case: post a draft (draft → posted). Rejects non-draft entries.
pub async fn post_draft<J: JournalRepository, P: FiscalPeriodRepository>(
    journal: &J,
    profile_id: &str,
    fp: &P,
    id: &str,
) -> Result<(), AppError> {
    let entry = journal
        .get(id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown entry id: {id}")))?;
    if entry.status != "draft" {
        return Err(AppError::InvalidInput(format!(
            "entry {id} is {} and cannot be posted",
            entry.status
        )));
    }
    if !fp.is_date_allowed(profile_id, &entry.date).await? {
        return Err(AppError::InvalidInput(format!(
            "date {} is outside the open fiscal period for profile {}",
            entry.date, profile_id
        )));
    }
    journal.update_status(id, "posted").await
}

/// Use case: post multiple drafts (per-entry independent).
/// Skips non-drafts (each id is posted independently); returns per-id results
/// so the caller can surface which ids failed and which succeeded.
pub async fn post_drafts<J: JournalRepository, P: FiscalPeriodRepository>(
    journal: &J,
    profile_id: &str,
    fp: &P,
    ids: &[String],
) -> Vec<Result<(), AppError>> {
    let mut results = Vec::with_capacity(ids.len());
    for id in ids {
        results.push(post_draft(journal, profile_id, fp, id).await);
    }
    results
}

/// Use case: reverse a posted entry (posted → reversed) via a compensating entry.
/// Rejects non-posted entries. `reason` is optional and, when present, stored on
/// the compensating entry's description.
///
/// Computes FX gain/loss for each line by comparing the rate at post time
/// (`functional_rate_micro`) with the current rate at reversal time (looked up
/// from `exchange_rates` using the entry date). The gain/loss is posted to the
/// `gain_loss_account_id` as an additional line in the compensating entry.
pub async fn reverse_entry<J: JournalRepository, F: FxRepository + ?Sized>(
    journal: &J,
    fx: &F,
    id: &str,
    reason: Option<String>,
    gain_loss_account_id: &str,
) -> Result<JournalEntry, AppError> {
    let original = journal
        .get(id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown entry id: {id}")))?;
    if original.status != "posted" {
        return Err(AppError::InvalidInput(format!(
            "entry {id} is {} and cannot be reversed",
            original.status
        )));
    }

    let reason_text = reason
        .as_deref()
        .filter(|r| !r.trim().is_empty())
        .map(|r| r.trim().to_string());
    let description = match &reason_text {
        Some(r) => format!("REVERSES {} — {}", original.id, r),
        None => format!("REVERSES {}", original.id),
    };

    // Build compensating lines: swap debit/credit for each original line
    let mut compensating_lines: Vec<JournalLine> = original
        .lines
        .iter()
        .map(|l| JournalLine {
            account_id: l.account_id.clone(),
            currency: l.currency.clone(),
            debit_minor: l.credit_minor,
            credit_minor: l.debit_minor,
            description: l.description.clone(),
            // functional snapshot mirrors the original (same amount magnitude, same rate)
            functional_amount_minor: l.functional_amount_minor,
            functional_currency: l.functional_currency.clone(),
            functional_rate_micro: l.functional_rate_micro,
        })
        .collect();

    // Compute FX gain/loss for each line and add a gain/loss line
    let mut total_gain_loss_minor = 0i64;
    for line in &original.lines {
        let amount_minor = line.debit_minor + line.credit_minor;
        if amount_minor == 0 {
            continue;
        }
        // Look up current rate for this currency pair (IRR -> currency) on entry date
        // Use the same date as the original entry for consistency
        let current_rate_micro = match resolve_line_rate(fx, &line.currency, &original.date).await {
            Ok((_, rate)) => rate,
            Err(_) => {
                // If no current rate found, use the original rate (no gain/loss)
                line.functional_rate_micro
            }
        };

        let gain_loss =
            compute_fx_gain_loss(amount_minor, line.functional_rate_micro, current_rate_micro);
        total_gain_loss_minor += gain_loss;
    }

    // If there's a net FX gain/loss, add a line for it
    // Positive gain_loss = gain (credit to gain/loss account), negative = loss (debit to gain/loss account)
    if total_gain_loss_minor != 0 {
        let gain_loss_line = JournalLine {
            account_id: gain_loss_account_id.to_string(),
            currency: "IRR".to_string(), // gain/loss in functional currency
            debit_minor: if total_gain_loss_minor < 0 {
                -total_gain_loss_minor
            } else {
                0
            },
            credit_minor: if total_gain_loss_minor > 0 {
                total_gain_loss_minor
            } else {
                0
            },
            description: Some(format!("FX gain/loss on reversal of {}", original.id)),
            functional_amount_minor: total_gain_loss_minor.abs(),
            functional_currency: "IRR".to_string(),
            functional_rate_micro: RATE_SCALE, // 1.0 since already in functional currency
        };
        compensating_lines.push(gain_loss_line);
    }

    let compensating = JournalEntry {
        id: Uuid::new_v4().to_string(),
        date: original.date.clone(),
        description,
        reference: original.reference.clone(),
        status: "posted".to_string(),
        lines: compensating_lines,
    };

    journal.reverse(id, &compensating).await?;
    Ok(compensating)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::application::ports::FiscalPeriodRepository;

    #[derive(Default)]
    struct FakeFp;
    #[allow(async_fn_in_trait)]
    impl FiscalPeriodRepository for FakeFp {
        async fn insert(
            &self,
            _period: &crate::domain::fiscal_period::FiscalPeriod,
        ) -> Result<(), AppError> {
            Ok(())
        }
        async fn get_by_id(
            &self,
            _id: &str,
        ) -> Result<Option<crate::domain::fiscal_period::FiscalPeriod>, AppError> {
            Ok(None)
        }
        async fn get_current(
            &self,
            _profile_id: &str,
        ) -> Result<Option<crate::domain::fiscal_period::FiscalPeriod>, AppError> {
            Ok(None)
        }
        async fn get_all(
            &self,
            _profile_id: &str,
        ) -> Result<Vec<crate::domain::fiscal_period::FiscalPeriod>, AppError> {
            Ok(vec![])
        }
        async fn update_status(&self, _id: &str, _status: &str) -> Result<(), AppError> {
            Ok(())
        }
        async fn is_date_allowed(&self, _profile_id: &str, _date: &str) -> Result<bool, AppError> {
            Ok(true)
        }
    }
    use crate::domain::account::{Account, AccountType};
    use crate::domain::journal::JournalLine;
    use std::collections::{BTreeMap, HashMap};

    /// Minimal in-memory fake for use-case tests (no DB).
    #[derive(Default)]
    struct FakeJournal {
        entries: Vec<JournalEntry>,
        reversed: Vec<String>,
    }

    impl FakeJournal {
        fn with(entries: Vec<JournalEntry>) -> Self {
            Self {
                entries,
                reversed: Vec::new(),
            }
        }
    }

    #[allow(async_fn_in_trait)]
    impl JournalRepository for FakeJournal {
        async fn insert(&self, entry: &JournalEntry) -> Result<(), AppError> {
            let mut e = self.entries.clone();
            e.push(entry.clone());
            let _ = e;
            Ok(())
        }
        async fn get(&self, id: &str) -> Result<Option<JournalEntry>, AppError> {
            Ok(self.entries.iter().find(|e| e.id == id).cloned())
        }
        async fn update_status(&self, _id: &str, _status: &str) -> Result<(), AppError> {
            Ok(())
        }
        async fn reverse(
            &self,
            original_id: &str,
            _compensating: &JournalEntry,
        ) -> Result<(), AppError> {
            let mut r = self.reversed.clone();
            r.push(original_id.to_string());
            let _ = r;
            Ok(())
        }
        async fn list_all(&self) -> Result<Vec<JournalEntry>, AppError> {
            Ok(self.entries.clone())
        }
    }

    fn line(account: &str, currency: &str, debit: i64, credit: i64) -> JournalLine {
        JournalLine {
            account_id: account.to_string(),
            currency: currency.to_string(),
            debit_minor: debit,
            credit_minor: credit,
            description: None,
            // rate 1.0 default → functional amount equals the line amount, same currency
            functional_amount_minor: debit + credit,
            functional_currency: currency.to_string(),
            functional_rate_micro: RATE_SCALE,
        }
    }

    fn entry(id: &str, status: &str, lines: Vec<JournalLine>) -> JournalEntry {
        JournalEntry {
            id: id.to_string(),
            date: "2026-12-04".to_string(),
            description: "test".to_string(),
            reference: None,
            status: status.to_string(),
            lines,
        }
    }

    /// Minimal in-memory fake for `FxRepository`, used by `post_entry` and `reverse_entry` tests.
    #[derive(Default)]
    struct FakeFx {
        rates: std::sync::Arc<std::sync::Mutex<Vec<crate::domain::fx::ExchangeRate>>>,
    }

    impl FakeFx {
        fn with(rates: Vec<crate::domain::fx::ExchangeRate>) -> Self {
            Self {
                rates: std::sync::Arc::new(std::sync::Mutex::new(rates)),
            }
        }
    }

    #[allow(async_fn_in_trait)]
    impl crate::application::ports::FxRepository for FakeFx {
        async fn upsert_rate(
            &self,
            rate: &crate::domain::fx::ExchangeRate,
        ) -> Result<(), crate::error::AppError> {
            let mut guard = self.rates.lock().unwrap();
            match guard.iter_mut().find(|x| {
                x.base_currency == rate.base_currency
                    && x.target_currency == rate.target_currency
                    && x.rate_date == rate.rate_date
                    && x.source == rate.source
                    && x.rate_type == rate.rate_type
            }) {
                Some(existing) => *existing = rate.clone(),
                None => guard.push(rate.clone()),
            }
            Ok(())
        }
        async fn list_rates(
            &self,
        ) -> Result<Vec<crate::domain::fx::ExchangeRate>, crate::error::AppError> {
            Ok(self.rates.lock().unwrap().clone())
        }
    }

    fn rate(base: &str, target: &str, date: &str, micro: i64) -> crate::domain::fx::ExchangeRate {
        crate::domain::fx::ExchangeRate {
            base_currency: base.to_string(),
            target_currency: target.to_string(),
            rate_date: date.to_string(),
            rate: micro as f64 / 1_000_000.0,
            rate_micro: micro,
            source: "manual".to_string(),
            rate_type: "manual".to_string(),
        }
    }

    #[tokio::test]
    async fn post_draft_from_draft_ok() {
        let repo = FakeJournal::with(vec![entry("e1", "draft", vec![])]);
        assert!(post_draft(&repo, "user-1", &FakeFp::default(), "e1")
            .await
            .is_ok());
    }

    #[tokio::test]
    async fn post_draft_from_posted_errs() {
        let repo = FakeJournal::with(vec![entry("e1", "posted", vec![])]);
        assert!(post_draft(&repo, "user-1", &FakeFp::default(), "e1")
            .await
            .is_err());
    }

    #[tokio::test]
    async fn post_draft_unknown_errs() {
        let repo = FakeJournal::with(vec![]);
        assert!(post_draft(&repo, "user-1", &FakeFp::default(), "missing")
            .await
            .is_err());
    }

    #[tokio::test]
    async fn reverse_posted_swaps_lines() {
        let repo = FakeJournal::with(vec![entry(
            "e1",
            "posted",
            vec![line("a", "GBP", 1000, 0), line("b", "GBP", 0, 1000)],
        )]);
        let fx = FakeFx::default();
        let comp = reverse_entry(&repo, &fx, "e1", None, "fx-gain-loss")
            .await
            .unwrap();
        assert_eq!(comp.status, "posted");
        assert_eq!(comp.description, "REVERSES e1");
        assert_eq!(comp.lines[0].debit_minor, 0);
        assert_eq!(comp.lines[0].credit_minor, 1000);
        assert_eq!(comp.lines[1].debit_minor, 1000);
        assert_eq!(comp.lines[1].credit_minor, 0);
        // swapped lines still balance per currency
        let totals: BTreeMap<&str, (i64, i64)> =
            comp.lines.iter().fold(BTreeMap::new(), |mut acc, l| {
                let e = acc.entry(l.currency.as_str()).or_insert((0, 0));
                e.0 += l.debit_minor;
                e.1 += l.credit_minor;
                acc
            });
        assert!(totals.values().all(|(d, c)| d == c));
    }

    #[tokio::test]
    async fn post_drafts_posts_all_drafts() {
        let repo = FakeJournal::with(vec![
            entry("e1", "draft", vec![line("a", "GBP", 1000, 0)]),
            entry("e2", "draft", vec![line("a", "GBP", 1000, 0)]),
        ]);
        let results = post_drafts(
            &repo,
            "user-1",
            &FakeFp::default(),
            &["e1".to_string(), "e2".to_string()],
        )
        .await;
        assert_eq!(results.len(), 2);
        assert!(results.iter().all(|r| r.is_ok()));
    }

    #[tokio::test]
    async fn post_drafts_skips_non_drafts() {
        let repo = FakeJournal::with(vec![
            entry("e1", "draft", vec![line("a", "GBP", 1000, 0)]),
            entry("e2", "posted", vec![line("a", "GBP", 1000, 0)]),
            entry("e3", "reversed", vec![line("a", "GBP", 1000, 0)]),
        ]);
        let results = post_drafts(
            &repo,
            "user-1",
            &FakeFp::default(),
            &["e1".to_string(), "e2".to_string(), "e3".to_string()],
        )
        .await;
        assert_eq!(results.len(), 3);
        assert!(results[0].is_ok()); // draft posted
        assert!(results[1].is_err()); // posted skipped
        assert!(results[2].is_err()); // reversed skipped
    }

    #[tokio::test]
    async fn post_drafts_unknown_id_errs() {
        let repo = FakeJournal::with(vec![entry("e1", "draft", vec![])]);
        let results = post_drafts(
            &repo,
            "user-1",
            &FakeFp::default(),
            &["missing".to_string()],
        )
        .await;
        assert_eq!(results.len(), 1);
        assert!(results[0].is_err());
    }

    #[tokio::test]
    async fn reverse_with_reason_stored_on_compensating() {
        let repo = FakeJournal::with(vec![entry(
            "e1",
            "posted",
            vec![line("a", "GBP", 1000, 0), line("b", "GBP", 0, 1000)],
        )]);
        let fx = FakeFx::default();
        let comp = reverse_entry(
            &repo,
            &fx,
            "e1",
            Some("wrong amount".to_string()),
            "fx-gain-loss",
        )
        .await
        .unwrap();
        assert_eq!(comp.status, "posted");
        assert_eq!(comp.description, "REVERSES e1 — wrong amount");
    }

    #[tokio::test]
    async fn reverse_with_empty_reason_uses_default() {
        let repo = FakeJournal::with(vec![entry("e1", "posted", vec![line("a", "GBP", 1000, 0)])]);
        let fx = FakeFx::default();
        let comp = reverse_entry(&repo, &fx, "e1", Some("   ".to_string()), "fx-gain-loss")
            .await
            .unwrap();
        assert_eq!(comp.description, "REVERSES e1");
    }

    #[tokio::test]
    async fn reverse_draft_errs() {
        let repo = FakeJournal::with(vec![entry("e1", "draft", vec![])]);
        let fx = FakeFx::default();
        assert!(reverse_entry(&repo, &fx, "e1", None, "fx-gain-loss")
            .await
            .is_err());
    }

    #[tokio::test]
    async fn reverse_reversed_errs() {
        let repo = FakeJournal::with(vec![entry("e1", "reversed", vec![])]);
        let fx = FakeFx::default();
        assert!(reverse_entry(&repo, &fx, "e1", None, "fx-gain-loss")
            .await
            .is_err());
    }

    #[tokio::test]
    async fn list_entries_returns_all() {
        let repo = FakeJournal::with(vec![
            entry("e1", "draft", vec![]),
            entry("e2", "posted", vec![]),
        ]);
        assert_eq!(list_entries(&repo).await.unwrap().len(), 2);
    }

    /// Minimal in-memory fake for `AccountRepository`, used by `post_entry` tests.
    #[derive(Default, Clone)]
    struct FakeAccounts {
        accounts: HashMap<String, Account>,
    }

    impl FakeAccounts {
        fn with(accounts: Vec<Account>) -> Self {
            Self {
                accounts: accounts.into_iter().map(|a| (a.id.clone(), a)).collect(),
            }
        }
    }

    #[allow(async_fn_in_trait)]
    impl AccountRepository for FakeAccounts {
        async fn list_all(&self) -> Result<Vec<Account>, AppError> {
            Ok(self.accounts.values().cloned().collect())
        }
        async fn get_by_ids(&self, ids: &[String]) -> Result<Vec<Account>, AppError> {
            Ok(ids
                .iter()
                .filter_map(|id| self.accounts.get(id).cloned())
                .collect())
        }
        async fn get(&self, id: &str) -> Result<Option<Account>, AppError> {
            Ok(self.accounts.get(id).cloned())
        }
        async fn insert(&self, _account: &Account) -> Result<(), AppError> {
            Ok(())
        }
        async fn update(&self, _account: &Account) -> Result<(), AppError> {
            Ok(())
        }
        async fn delete(&self, _id: &str) -> Result<(), AppError> {
            Ok(())
        }
    }

    fn gbp_account(id: &str) -> Account {
        Account {
            id: id.to_string(),
            code: "1000".to_string(),
            name: "Cash GBP".to_string(),
            account_type: AccountType::Asset,
            currency: "GBP".to_string(),
            minor_unit_exponent: 2,
            parent_id: None,
            created_at: "2026-12-04".to_string(),
            updated_at: "2026-12-04".to_string(),
        }
    }

    #[tokio::test]
    async fn post_entry_computes_functional_amount_default_rate() {
        let accounts = FakeAccounts::with(vec![gbp_account("acc-gbp")]);
        let journal = FakeJournal::default();
        // Provide GBP->IRR rate of 1/100 (1 GBP = 0.01 IRR), both exponent 2
        // rate_micro = (1/100) * 1e6 = 10,000
        // 1000 GBP minor = 10 GBP = 10 * 0.01 IRR = 0.1 IRR = 10 IRR minor
        let fx = FakeFx::with(vec![rate("GBP", "IRR", "2026-12-04", 10_000)]);

        let entry = post_entry(
            &accounts,
            &journal,
            &fx,
            &FakeFp::default(),
            NewEntryInput {
                date: "2026-12-04".to_string(),
                description: "test".to_string(),
                reference: None,
                profile_id: "user-1".to_string(),
                lines: vec![
                    NewLineInput {
                        account_id: "acc-gbp".to_string(),
                        debit_minor: 1000,
                        credit_minor: 0,
                        description: None,
                        functional_currency: None,
                        functional_rate_micro: None,
                    },
                    NewLineInput {
                        account_id: "acc-gbp".to_string(),
                        debit_minor: 0,
                        credit_minor: 1000,
                        description: None,
                        functional_currency: None,
                        functional_rate_micro: None,
                    },
                ],
            },
        )
        .await
        .expect("post_entry");

        assert_eq!(entry.lines.len(), 2);
        let debit_line = entry
            .lines
            .iter()
            .find(|l| l.debit_minor == 1000)
            .expect("debit line");
        // New behavior: rate looked up from exchange_rates (GBP->IRR), functional currency = IRR
        // 1000 GBP minor * 10000 rate_micro / 1e6 = 10 IRR minor
        assert_eq!(debit_line.functional_amount_minor, 10);
        assert_eq!(debit_line.functional_currency, "IRR");
        assert_eq!(debit_line.functional_rate_micro, 10_000);
    }

    #[tokio::test]
    async fn post_entry_computes_functional_amount_explicit_rate() {
        let accounts = FakeAccounts::with(vec![gbp_account("acc-gbp")]);
        let journal = FakeJournal::default();
        let fx = FakeFx::default();

        // rate 0.5 (500_000 micro): 1000 minor -> 500 functional
        let entry = post_entry(
            &accounts,
            &journal,
            &fx,
            &FakeFp::default(),
            NewEntryInput {
                date: "2026-12-04".to_string(),
                description: "test".to_string(),
                reference: None,
                profile_id: "user-1".to_string(),
                lines: vec![
                    NewLineInput {
                        account_id: "acc-gbp".to_string(),
                        debit_minor: 1000,
                        credit_minor: 0,
                        description: None,
                        functional_currency: Some("EUR".to_string()),
                        functional_rate_micro: Some(500_000),
                    },
                    NewLineInput {
                        account_id: "acc-gbp".to_string(),
                        debit_minor: 0,
                        credit_minor: 1000,
                        description: None,
                        functional_currency: Some("EUR".to_string()),
                        functional_rate_micro: Some(500_000),
                    },
                ],
            },
        )
        .await
        .expect("post_entry");

        let l = &entry.lines[0];
        assert_eq!(l.functional_amount_minor, 500);
        assert_eq!(l.functional_currency, "EUR");
        assert_eq!(l.functional_rate_micro, 500_000);
    }

    #[tokio::test]
    async fn reverse_entry_preserves_functional_fields() {
        let journal =
            FakeJournal::with(vec![entry("e1", "posted", vec![line("a", "GBP", 1000, 0)])]);
        let fx = FakeFx::default();
        let comp = reverse_entry(&journal, &fx, "e1", None, "fx-gain-loss")
            .await
            .unwrap();
        assert_eq!(comp.status, "posted");
        // debit/credit swapped, functional snapshot mirrored (same amount magnitude)
        assert_eq!(comp.lines[0].debit_minor, 0);
        assert_eq!(comp.lines[0].credit_minor, 1000);
        assert_eq!(comp.lines[0].functional_amount_minor, 1000);
        assert_eq!(comp.lines[0].functional_currency, "GBP");
        assert_eq!(comp.lines[0].functional_rate_micro, RATE_SCALE);
    }

    #[tokio::test]
    async fn reverse_entry_computes_fx_gain_loss() {
        // Original entry posted at rate 10,000 (1 GBP = 0.01 IRR)
        // 1000 GBP minor = 10 GBP = 10 IRR minor (functional)
        let original_line = line("acc-gbp", "GBP", 1000, 0);
        let mut original_entry = entry("e1", "posted", vec![original_line]);
        original_entry.lines[0].functional_currency = "IRR".to_string();
        original_entry.lines[0].functional_rate_micro = 10_000;
        original_entry.lines[0].functional_amount_minor = 10;

        let journal = FakeJournal::with(vec![original_entry]);

        // At reversal time, rate changed to 20,000 (1 GBP = 0.02 IRR)
        // Current functional = 1000 * 20000 / 1e6 = 20 IRR minor
        // Gain = 20 - 10 = 10 IRR minor
        let fx = FakeFx::with(vec![rate("GBP", "IRR", "2026-12-04", 20_000)]);

        let comp = reverse_entry(&journal, &fx, "e1", None, "fx-gain-loss")
            .await
            .unwrap();

        assert_eq!(comp.status, "posted");
        // Should have 2 lines: reversed line + gain/loss line
        assert_eq!(comp.lines.len(), 2);

        // Find the gain/loss line
        let gain_loss_line = comp
            .lines
            .iter()
            .find(|l| l.account_id == "fx-gain-loss")
            .expect("gain/loss line");
        // Gain is positive -> credit to gain/loss account
        assert_eq!(gain_loss_line.credit_minor, 10);
        assert_eq!(gain_loss_line.debit_minor, 0);
        assert_eq!(gain_loss_line.functional_amount_minor, 10);
        assert_eq!(gain_loss_line.functional_currency, "IRR");
    }

    #[tokio::test]
    async fn reverse_entry_computes_fx_loss() {
        // Original entry posted at rate 20,000 (1 GBP = 0.02 IRR)
        // 1000 GBP minor = 10 GBP = 20 IRR minor (functional)
        let original_line = line("acc-gbp", "GBP", 1000, 0);
        let mut original_entry = entry("e1", "posted", vec![original_line]);
        original_entry.lines[0].functional_currency = "IRR".to_string();
        original_entry.lines[0].functional_rate_micro = 20_000;
        original_entry.lines[0].functional_amount_minor = 20;

        let journal = FakeJournal::with(vec![original_entry]);

        // At reversal time, rate changed to 10,000 (1 GBP = 0.01 IRR)
        // Current functional = 1000 * 10000 / 1e6 = 10 IRR minor
        // Loss = 10 - 20 = -10 IRR minor
        let fx = FakeFx::with(vec![rate("GBP", "IRR", "2026-12-04", 10_000)]);

        let comp = reverse_entry(&journal, &fx, "e1", None, "fx-gain-loss")
            .await
            .unwrap();

        assert_eq!(comp.status, "posted");
        assert_eq!(comp.lines.len(), 2);

        // Find the gain/loss line
        let gain_loss_line = comp
            .lines
            .iter()
            .find(|l| l.account_id == "fx-gain-loss")
            .expect("gain/loss line");
        // Loss is negative -> debit to gain/loss account
        assert_eq!(gain_loss_line.debit_minor, 10);
        assert_eq!(gain_loss_line.credit_minor, 0);
        assert_eq!(gain_loss_line.functional_amount_minor, 10);
        assert_eq!(gain_loss_line.functional_currency, "IRR");
    }

    #[tokio::test]
    async fn post_entry_rejects_non_positive_functional_rate() {
        let accounts = FakeAccounts::with(vec![gbp_account("acc-gbp")]);
        let journal = FakeJournal::default();
        let fx = FakeFx::default();

        let result = post_entry(
            &accounts,
            &journal,
            &fx,
            &FakeFp::default(),
            NewEntryInput {
                date: "2026-12-04".to_string(),
                description: "test".to_string(),
                reference: None,
                profile_id: "user-1".to_string(),
                lines: vec![NewLineInput {
                    account_id: "acc-gbp".to_string(),
                    debit_minor: 1000,
                    credit_minor: 0,
                    description: None,
                    functional_currency: None,
                    functional_rate_micro: Some(0),
                }],
            },
        )
        .await;
        assert!(result.is_err());
    }
}
