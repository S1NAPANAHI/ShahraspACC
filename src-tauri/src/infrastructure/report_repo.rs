use sqlx::sqlite::SqlitePool;
use sqlx::FromRow;

use crate::application::ports::TrialBalanceRepository;
use crate::domain::fx::ExchangeRate;
use crate::domain::report::{
    AgingBucket, AgingRow, BalanceSheetRow, CashFlowRow, GeneralLedgerRow, ProfitLossRow,
    TrialBalanceRow,
};
use crate::error::AppError;

/// SQLite-backed trial balance reader (read-only).
pub struct SqliteReportRepo {
    pool: SqlitePool,
}

impl SqliteReportRepo {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

#[derive(FromRow)]
struct TrialBalanceRowDb {
    account_id: String,
    code: String,
    name: String,
    currency: String,
    minor_unit_exponent: i64,
    opening_debit_minor: i64,
    opening_credit_minor: i64,
    total_debit_minor: i64,
    total_credit_minor: i64,
}

impl From<TrialBalanceRowDb> for TrialBalanceRow {
    fn from(r: TrialBalanceRowDb) -> Self {
        TrialBalanceRow {
            account_id: r.account_id,
            code: r.code,
            name: r.name,
            currency: r.currency,
            minor_unit_exponent: r.minor_unit_exponent as u32,
            opening_minor: r.opening_debit_minor - r.opening_credit_minor,
            total_debit_minor: r.total_debit_minor,
            total_credit_minor: r.total_credit_minor,
            base_currency: None,
            converted_opening_minor: None,
            converted_total_debit_minor: None,
            converted_total_credit_minor: None,
        }
    }
}

#[derive(FromRow)]
struct ExchangeRateDb {
    base_currency: String,
    target_currency: String,
    rate_date: String,
    rate: f64,
    rate_micro: i64,
    source: String,
    rate_type: String,
}

impl From<ExchangeRateDb> for ExchangeRate {
    fn from(r: ExchangeRateDb) -> Self {
        ExchangeRate {
            base_currency: r.base_currency,
            target_currency: r.target_currency,
            rate_date: r.rate_date,
            rate: r.rate,
            rate_micro: r.rate_micro,
            source: r.source,
            rate_type: r.rate_type,
        }
    }
}

/// Inclusive range: opening = posted lines with `date < start`; movement = posted lines
/// with `start <= date <= end`; Closing = Opening + movement (computed in Rust). Blank
/// bounds are open-ended via sentinels (`0000-01-01` / `9999-12-31`), so both-blank is
/// all-time. Accounts LEFT JOIN a posted-lines subquery, then COALESCE(SUM(...),0) so
/// zero-movement accounts still appear with 0. Bind order (6): start, start, start, end, start, end.
const RANGE_SQL: &str = "\
SELECT a.id AS account_id, a.code, a.name, a.currency, a.minor_unit_exponent, \
       COALESCE(SUM(CASE WHEN l.date <  ? THEN l.debit_minor  ELSE 0 END), 0) AS opening_debit_minor, \
       COALESCE(SUM(CASE WHEN l.date <  ? THEN l.credit_minor ELSE 0 END), 0) AS opening_credit_minor, \
       COALESCE(SUM(CASE WHEN l.date >= ? AND l.date <= ? THEN l.debit_minor  ELSE 0 END), 0) AS total_debit_minor, \
       COALESCE(SUM(CASE WHEN l.date >= ? AND l.date <= ? THEN l.credit_minor ELSE 0 END), 0) AS total_credit_minor \
FROM accounts a \
LEFT JOIN ( \
    SELECT l.account_id, l.debit_minor, l.credit_minor, e.date \
    FROM journal_lines l \
    JOIN journal_entries e ON e.id = l.entry_id \
    WHERE e.status = 'posted' \
) l ON l.account_id = a.id \
GROUP BY a.id ORDER BY a.code";

#[allow(async_fn_in_trait)]
impl TrialBalanceRepository for SqliteReportRepo {
    async fn trial_balance(
        &self,
        start: Option<&str>,
        end: Option<&str>,
    ) -> Result<Vec<TrialBalanceRow>, AppError> {
        let start = start.unwrap_or("0000-01-01");
        let end = end.unwrap_or("9999-12-31");
        let rows: Vec<TrialBalanceRowDb> = sqlx::query_as(RANGE_SQL)
            .bind(start)
            .bind(start)
            .bind(start)
            .bind(end)
            .bind(start)
            .bind(end)
            .fetch_all(&self.pool)
            .await?;
        Ok(rows.into_iter().map(TrialBalanceRow::from).collect())
    }

    async fn exchange_rates(&self) -> Result<Vec<ExchangeRate>, AppError> {
        let rows: Vec<ExchangeRateDb> = sqlx::query_as(
            "SELECT base_currency, target_currency, rate_date, rate, rate_micro, source, rate_type \
             FROM exchange_rates ORDER BY base_currency, target_currency, rate_date",
        )
        .fetch_all(&self.pool)
        .await?;
        Ok(rows.into_iter().map(ExchangeRate::from).collect())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::application::ports::ReportRepository;
    use sqlx::sqlite::{SqliteConnectOptions, SqlitePoolOptions};

    async fn memory_pool() -> SqlitePool {
        let pool = SqlitePoolOptions::new()
            .max_connections(1)
            .idle_timeout(None)
            .max_lifetime(None)
            .connect_with(
                SqliteConnectOptions::new()
                    .filename(":memory:")
                    .foreign_keys(true),
            )
            .await
            .expect("in-memory pool");
        sqlx::migrate!("./migrations")
            .run(&pool)
            .await
            .expect("migrations");
        pool
    }

    async fn seed_account(pool: &SqlitePool, id: &str, code: &str, currency: &str) {
        sqlx::query(
            "INSERT INTO accounts (id, code, name, type, currency) VALUES (?1, ?2, ?3, 'asset', ?4)",
        )
        .bind(id)
        .bind(code)
        .bind(code)
        .bind(currency)
        .execute(pool)
        .await
        .unwrap();
    }

    async fn seed_entry(pool: &SqlitePool, id: &str, date: &str, status: &str) {
        sqlx::query(
            "INSERT INTO journal_entries (id, date, description, status) \
             VALUES (?1, ?2, 'seed', ?3)",
        )
        .bind(id)
        .bind(date)
        .bind(status)
        .execute(pool)
        .await
        .unwrap();
    }

    async fn seed_line(
        pool: &SqlitePool,
        entry_id: &str,
        account_id: &str,
        debit: i64,
        credit: i64,
    ) {
        sqlx::query(
            "INSERT INTO journal_lines (entry_id, account_id, debit_minor, credit_minor) \
             VALUES (?1, ?2, ?3, ?4)",
        )
        .bind(entry_id)
        .bind(account_id)
        .bind(debit)
        .bind(credit)
        .execute(pool)
        .await
        .unwrap();
    }

    #[sqlx::test]
    async fn all_time_sums_posted_lines_and_keeps_zero_accounts() -> sqlx::Result<()> {
        let pool = memory_pool().await;

        seed_account(&pool, "acc-gbp", "1000", "GBP").await;
        seed_account(&pool, "acc-eur", "2000", "EUR").await;
        seed_account(&pool, "acc-zero", "3000", "GBP").await;

        seed_entry(&pool, "e1", "2026-12-04", "posted").await;
        seed_entry(&pool, "e2", "2026-12-04", "posted").await;
        seed_line(&pool, "e1", "acc-gbp", 1000, 0).await;
        seed_line(&pool, "e1", "acc-gbp", 0, 400).await;
        seed_line(&pool, "e2", "acc-eur", 300, 0).await;
        seed_line(&pool, "e2", "acc-eur", 0, 300).await;

        seed_entry(&pool, "e3", "2026-12-04", "draft").await;
        seed_line(&pool, "e3", "acc-gbp", 9999, 0).await;

        let repo = SqliteReportRepo::new(pool);
        let rows = repo.trial_balance(None, None).await.unwrap();

        assert_eq!(rows.len(), 3);

        let gbp = rows.iter().find(|r| r.code == "1000").unwrap();
        assert_eq!(gbp.opening_minor, 0);
        assert_eq!(gbp.total_debit_minor, 1000);
        assert_eq!(gbp.total_credit_minor, 400);
        assert_eq!(gbp.net_minor(), 600);
        assert_eq!(gbp.closing_minor(), 600);

        let eur = rows.iter().find(|r| r.code == "2000").unwrap();
        assert_eq!(eur.total_debit_minor, 300);
        assert_eq!(eur.net_minor(), 0);

        let zero = rows.iter().find(|r| r.code == "3000").unwrap();
        assert_eq!(zero.total_debit_minor, 0);
        assert_eq!(zero.total_credit_minor, 0);
        assert_eq!(zero.net_minor(), 0);
        Ok(())
    }

    #[sqlx::test]
    async fn range_inclusive_on_both_ends() -> sqlx::Result<()> {
        let pool = memory_pool().await;

        seed_account(&pool, "acc-gbp", "1000", "GBP").await;

        // before start: opening
        seed_entry(&pool, "e-before", "2026-11-30", "posted").await;
        seed_line(&pool, "e-before", "acc-gbp", 500, 0).await;

        // on start: movement (inclusive)
        seed_entry(&pool, "e-start", "2026-12-01", "posted").await;
        seed_line(&pool, "e-start", "acc-gbp", 100, 0).await;

        // on end: movement (inclusive)
        seed_entry(&pool, "e-end", "2026-12-31", "posted").await;
        seed_line(&pool, "e-end", "acc-gbp", 200, 0).await;

        // after end: excluded
        seed_entry(&pool, "e-after", "2027-01-05", "posted").await;
        seed_line(&pool, "e-after", "acc-gbp", 9999, 0).await;

        let repo = SqliteReportRepo::new(pool);
        let rows = repo
            .trial_balance(Some("2026-12-01"), Some("2026-12-31"))
            .await
            .unwrap();

        assert_eq!(rows.len(), 1);
        let gbp = &rows[0];
        assert_eq!(gbp.opening_minor, 500);
        assert_eq!(gbp.total_debit_minor, 300); // 100 (start) + 200 (end)
        assert_eq!(gbp.total_credit_minor, 0);
        assert_eq!(gbp.net_minor(), 300);
        assert_eq!(gbp.closing_minor(), 800);
        Ok(())
    }

    #[sqlx::test]
    async fn range_open_start_includes_all_before_end() -> sqlx::Result<()> {
        let pool = memory_pool().await;

        seed_account(&pool, "acc-gbp", "1000", "GBP").await;
        seed_entry(&pool, "e1", "2026-06-01", "posted").await;
        seed_line(&pool, "e1", "acc-gbp", 400, 0).await;
        seed_entry(&pool, "e2", "2026-12-31", "posted").await;
        seed_line(&pool, "e2", "acc-gbp", 200, 0).await;
        seed_entry(&pool, "e3", "2027-02-01", "posted").await;
        seed_line(&pool, "e3", "acc-gbp", 9999, 0).await;

        let repo = SqliteReportRepo::new(pool);
        // blank start, end = 2026-12-31
        let rows = repo.trial_balance(None, Some("2026-12-31")).await.unwrap();

        let gbp = &rows[0];
        assert_eq!(gbp.opening_minor, 0); // no lower bound → nothing before
        assert_eq!(gbp.total_debit_minor, 600); // 400 + 200
        assert_eq!(gbp.closing_minor(), 600);
        Ok(())
    }

    #[sqlx::test]
    async fn range_open_end_includes_all_after_start() -> sqlx::Result<()> {
        let pool = memory_pool().await;

        seed_account(&pool, "acc-gbp", "1000", "GBP").await;
        seed_entry(&pool, "e1", "2026-06-01", "posted").await;
        seed_line(&pool, "e1", "acc-gbp", 400, 0).await;
        seed_entry(&pool, "e2", "2027-02-01", "posted").await;
        seed_line(&pool, "e2", "acc-gbp", 200, 0).await;

        let repo = SqliteReportRepo::new(pool);
        // start = 2026-12-01, blank end
        let rows = repo.trial_balance(Some("2026-12-01"), None).await.unwrap();

        let gbp = &rows[0];
        assert_eq!(gbp.opening_minor, 400); // before start
        assert_eq!(gbp.total_debit_minor, 200); // after start, no upper bound
        assert_eq!(gbp.closing_minor(), 600);
        Ok(())
    }

    #[sqlx::test]
    async fn single_day_range_matches_as_of() -> sqlx::Result<()> {
        let pool = memory_pool().await;

        seed_account(&pool, "acc-gbp", "1000", "GBP").await;
        seed_entry(&pool, "e-before", "2026-12-01", "posted").await;
        seed_line(&pool, "e-before", "acc-gbp", 500, 0).await;
        seed_entry(&pool, "e-on", "2026-12-04", "posted").await;
        seed_line(&pool, "e-on", "acc-gbp", 300, 0).await;

        let repo = SqliteReportRepo::new(pool);
        let rows = repo
            .trial_balance(Some("2026-12-04"), Some("2026-12-04"))
            .await
            .unwrap();

        let gbp = &rows[0];
        assert_eq!(gbp.opening_minor, 500);
        assert_eq!(gbp.net_minor(), 300);
        assert_eq!(gbp.closing_minor(), 800);
        Ok(())
    }

    async fn seed_account_type(pool: &SqlitePool, id: &str, code: &str, currency: &str, ty: &str) {
        sqlx::query(
            "INSERT INTO accounts (id, code, name, type, currency) VALUES (?1, ?2, ?3, ?4, ?5)",
        )
        .bind(id)
        .bind(code)
        .bind(code)
        .bind(ty)
        .bind(currency)
        .execute(pool)
        .await
        .unwrap();
    }

    #[sqlx::test]
    async fn profit_loss_revenue_and_expense_totals() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "rev-sales", "4100", "GBP", "revenue").await;
        seed_account_type(&pool, "exp-rent", "5100", "GBP", "expense").await;
        seed_account_type(&pool, "ast-cash", "1100", "GBP", "asset").await;

        seed_entry(&pool, "e1", "2026-12-01", "posted").await;
        seed_line(&pool, "e1", "exp-rent", 600, 0).await;
        seed_line(&pool, "e1", "ast-cash", 0, 600).await;

        seed_entry(&pool, "e2", "2026-12-15", "posted").await;
        seed_line(&pool, "e2", "ast-cash", 200, 0).await;
        seed_line(&pool, "e2", "rev-sales", 0, 200).await;

        seed_entry(&pool, "e3", "2026-12-15", "draft").await;
        seed_line(&pool, "e3", "rev-sales", 0, 9999).await;

        seed_entry(&pool, "e4", "2027-01-05", "posted").await;
        seed_line(&pool, "e4", "rev-sales", 0, 500).await;

        let repo = SqliteReportRepo::new(pool);
        let rows = repo
            .profit_loss(Some("2026-12-01"), Some("2026-12-31"))
            .await
            .unwrap();

        assert_eq!(rows.len(), 2);

        let sales = rows.iter().find(|r| r.code == "4100").unwrap();
        assert_eq!(sales.account_type, "revenue");
        assert_eq!(sales.total_debit_minor, 0);
        assert_eq!(sales.total_credit_minor, 200);
        assert_eq!(sales.net_minor, 200);

        let rent = rows.iter().find(|r| r.code == "5100").unwrap();
        assert_eq!(rent.account_type, "expense");
        assert_eq!(rent.total_debit_minor, 600);
        assert_eq!(rent.total_credit_minor, 0);
        assert_eq!(rent.net_minor, 600);

        Ok(())
    }

    #[sqlx::test]
    async fn profit_loss_open_bounds() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "rev", "4100", "GBP", "revenue").await;
        seed_entry(&pool, "e1", "2026-12-01", "posted").await;
        seed_line(&pool, "e1", "rev", 0, 200).await;

        let repo = SqliteReportRepo::new(pool);
        let all = repo.profit_loss(None, None).await.unwrap();
        assert_eq!(all.len(), 1);
        assert_eq!(all[0].net_minor, 200);

        let start_only = repo.profit_loss(Some("2026-12-01"), None).await.unwrap();
        assert_eq!(start_only[0].net_minor, 200);

        let end_only = repo.profit_loss(None, Some("2026-12-31")).await.unwrap();
        assert_eq!(end_only[0].net_minor, 200);
        Ok(())
    }

    #[sqlx::test]
    async fn profit_loss_empty_when_no_accounts() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        let repo = SqliteReportRepo::new(pool);
        let rows = repo.profit_loss(None, None).await.unwrap();
        assert!(rows.is_empty());
        Ok(())
    }

    #[sqlx::test]
    async fn balance_sheet_asset_liability_equity_as_of() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "cash", "1100", "GBP", "asset").await;
        seed_account_type(&pool, "loan", "2100", "GBP", "liability").await;
        seed_account_type(&pool, "equity", "3100", "GBP", "equity").await;

        seed_entry(&pool, "e1", "2026-12-01", "posted").await;
        seed_line(&pool, "e1", "cash", 1000, 0).await;
        seed_line(&pool, "e1", "loan", 0, 1000).await;

        seed_entry(&pool, "e2", "2026-12-10", "posted").await;
        seed_line(&pool, "e2", "cash", 400, 0).await;
        seed_line(&pool, "e2", "equity", 0, 400).await;

        seed_entry(&pool, "e3", "2026-12-20", "posted").await;
        seed_line(&pool, "e3", "cash", 9999, 0).await;
        seed_line(&pool, "e3", "equity", 0, 9999).await;

        let repo = SqliteReportRepo::new(pool);
        let rows = repo.balance_sheet(Some("2026-12-10")).await.unwrap();

        assert_eq!(rows.len(), 3);

        let cash = rows.iter().find(|r| r.code == "1100").unwrap();
        assert_eq!(cash.account_type, "asset");
        assert_eq!(cash.balance_minor, 1400);

        let loan = rows.iter().find(|r| r.code == "2100").unwrap();
        assert_eq!(loan.account_type, "liability");
        assert_eq!(loan.balance_minor, -1000);

        let equity = rows.iter().find(|r| r.code == "3100").unwrap();
        assert_eq!(equity.account_type, "equity");
        assert_eq!(equity.balance_minor, -400);

        let total: i64 = rows.iter().map(|r| r.balance_minor).sum();
        assert_eq!(total, 0);
        Ok(())
    }

    #[sqlx::test]
    async fn balance_sheet_excludes_posted_after_as_of() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "cash", "1100", "GBP", "asset").await;
        seed_entry(&pool, "e1", "2026-12-01", "posted").await;
        seed_line(&pool, "e1", "cash", 1000, 0).await;
        seed_entry(&pool, "e2", "2026-12-20", "posted").await;
        seed_line(&pool, "e2", "cash", 9999, 0).await;

        let repo = SqliteReportRepo::new(pool);
        let rows = repo.balance_sheet(Some("2026-12-10")).await.unwrap();

        assert_eq!(rows.len(), 1);
        assert_eq!(rows[0].balance_minor, 1000);
        Ok(())
    }

    #[sqlx::test]
    async fn balance_sheet_empty_when_no_accounts() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        let repo = SqliteReportRepo::new(pool);
        let rows = repo.balance_sheet(None).await.unwrap();
        assert!(rows.is_empty());
        Ok(())
    }

    #[sqlx::test]
    async fn general_ledger_running_balance_and_filters() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "cash", "1100", "GBP", "asset").await;
        seed_account_type(&pool, "loan", "2100", "GBP", "liability").await;

        seed_entry(&pool, "e-before", "2026-11-20", "posted").await;
        seed_line(&pool, "e-before", "cash", 500, 0).await;

        seed_entry(&pool, "e1", "2026-12-01", "posted").await;
        seed_line(&pool, "e1", "cash", 1000, 0).await;
        seed_line(&pool, "e1", "loan", 0, 1000).await;

        seed_entry(&pool, "e2", "2026-12-05", "posted").await;
        seed_line(&pool, "e2", "cash", 0, 300).await;
        seed_line(&pool, "e2", "loan", 300, 0).await;

        seed_entry(&pool, "e3", "2026-12-10", "posted").await;
        seed_line(&pool, "e3", "cash", 200, 0).await;
        seed_line(&pool, "e3", "loan", 0, 200).await;

        seed_entry(&pool, "e4", "2026-12-10", "draft").await;
        seed_line(&pool, "e4", "cash", 9999, 0).await;

        let repo = SqliteReportRepo::new(pool);
        let rows = repo
            .general_ledger(Some("cash"), Some("2026-12-01"), Some("2026-12-31"))
            .await
            .unwrap();

        assert_eq!(rows.len(), 3);
        assert_eq!(rows[0].entry_id, "e1");
        assert_eq!(rows[0].debit_minor, 1000);
        assert_eq!(rows[0].credit_minor, 0);
        assert_eq!(rows[0].running_balance_minor, 1000);
        assert_eq!(rows[1].entry_id, "e2");
        assert_eq!(rows[1].debit_minor, 0);
        assert_eq!(rows[1].credit_minor, 300);
        assert_eq!(rows[1].running_balance_minor, 700);
        assert_eq!(rows[2].entry_id, "e3");
        assert_eq!(rows[2].debit_minor, 200);
        assert_eq!(rows[2].credit_minor, 0);
        assert_eq!(rows[2].running_balance_minor, 900);
        Ok(())
    }

    #[sqlx::test]
    async fn general_ledger_account_filter_and_debit_credit_invariant() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "cash", "1100", "GBP", "asset").await;
        seed_account_type(&pool, "loan", "2100", "GBP", "liability").await;

        seed_entry(&pool, "e1", "2026-12-01", "posted").await;
        seed_line(&pool, "e1", "cash", 1000, 0).await;
        seed_line(&pool, "e1", "loan", 0, 1000).await;

        let repo = SqliteReportRepo::new(pool);

        let cash = repo.general_ledger(Some("cash"), None, None).await.unwrap();
        assert_eq!(cash.len(), 1);
        assert_eq!(cash[0].account_id, "cash");

        let all = repo.general_ledger(None, None, None).await.unwrap();
        let total_debit: i64 = all.iter().map(|r| r.debit_minor).sum();
        let total_credit: i64 = all.iter().map(|r| r.credit_minor).sum();
        assert_eq!(total_debit, total_credit);
        Ok(())
    }

    #[sqlx::test]
    async fn general_ledger_empty_when_no_posted_entries() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "cash", "1100", "GBP", "asset").await;
        let repo = SqliteReportRepo::new(pool);
        let rows = repo.general_ledger(None, None, None).await.unwrap();
        assert!(rows.is_empty());
        Ok(())
    }

    /// Locate one bucket by name; every row always contains all five bucket names.
    fn aging_bucket(row: &AgingRow, name: &str) -> i64 {
        row.buckets
            .iter()
            .find(|b| b.bucket == name)
            .map(|b| b.amount_minor)
            .unwrap_or_else(|| {
                panic!(
                    "aging bucket '{name}' missing from row {:?}",
                    row.account_code
                )
            })
    }

    #[sqlx::test]
    async fn ar_ap_aging_ar_aging_fifo_reduces_old_bucket() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "ar-1210", "1210", "GBP", "asset").await;
        seed_entry(&pool, "e-inv", "2026-10-01", "posted").await;
        seed_line(&pool, "e-inv", "ar-1210", 1000, 0).await;
        seed_entry(&pool, "e-pay", "2026-12-01", "posted").await;
        seed_line(&pool, "e-pay", "ar-1210", 0, 400).await;

        let repo = SqliteReportRepo::new(pool);
        let rows = repo.ar_ap_aging(Some("2026-12-20")).await.unwrap();

        assert_eq!(rows.len(), 1);
        let row = &rows[0];
        assert_eq!(row.account_code, "1210");
        assert_eq!(row.total_minor, 600);
        // 80-day-old invoice reduced by the payment; nothing spills into current.
        assert_eq!(aging_bucket(row, "current"), 0);
        assert_eq!(aging_bucket(row, "1-30"), 0);
        assert_eq!(aging_bucket(row, "31-60"), 600);
        assert_eq!(aging_bucket(row, "61-90"), 0);
        assert_eq!(aging_bucket(row, "90+"), 0);
        Ok(())
    }

    #[sqlx::test]
    async fn ar_ap_aging_ap_payable_fifo_reduces_old_bucket() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "ap-2110", "2110", "GBP", "liability").await;
        seed_entry(&pool, "e-inv", "2026-10-01", "posted").await;
        seed_line(&pool, "e-inv", "ap-2110", 0, 1000).await;
        seed_entry(&pool, "e-pay", "2026-12-01", "posted").await;
        seed_line(&pool, "e-pay", "ap-2110", 300, 0).await;

        let repo = SqliteReportRepo::new(pool);
        let rows = repo.ar_ap_aging(Some("2026-12-20")).await.unwrap();

        assert_eq!(rows.len(), 1);
        let row = &rows[0];
        assert_eq!(row.account_code, "2110");
        assert_eq!(row.total_minor, 700);
        assert_eq!(aging_bucket(row, "current"), 0);
        assert_eq!(aging_bucket(row, "1-30"), 0);
        assert_eq!(aging_bucket(row, "31-60"), 700);
        assert_eq!(aging_bucket(row, "61-90"), 0);
        assert_eq!(aging_bucket(row, "90+"), 0);
        Ok(())
    }

    #[sqlx::test]
    async fn ar_ap_aging_multi_bucket_partial_payment() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "ar-1210", "1210", "GBP", "asset").await;
        seed_entry(&pool, "e1", "2026-08-01", "posted").await;
        seed_line(&pool, "e1", "ar-1210", 1000, 0).await;
        seed_entry(&pool, "e2", "2026-10-15", "posted").await;
        seed_line(&pool, "e2", "ar-1210", 500, 0).await;
        seed_entry(&pool, "e3", "2026-11-20", "posted").await;
        seed_line(&pool, "e3", "ar-1210", 200, 0).await;
        seed_entry(&pool, "e4", "2026-12-01", "posted").await;
        seed_line(&pool, "e4", "ar-1210", 0, 1200).await;

        let repo = SqliteReportRepo::new(pool);
        let rows = repo.ar_ap_aging(Some("2026-12-20")).await.unwrap();

        assert_eq!(rows.len(), 1);
        let row = &rows[0];
        assert_eq!(row.account_code, "1210");
        // 1700 debited − 1200 paid = 500 remaining; FIFO pays the 90+ lot in full
        // and 200 of the 31-60 lot; the current lot (11-20) is untouched.
        assert_eq!(row.total_minor, 500);
        assert_eq!(aging_bucket(row, "current"), 200);
        assert_eq!(aging_bucket(row, "1-30"), 0);
        assert_eq!(aging_bucket(row, "31-60"), 300);
        assert_eq!(aging_bucket(row, "61-90"), 0);
        assert_eq!(aging_bucket(row, "90+"), 0);
        Ok(())
    }

    #[sqlx::test]
    async fn ar_ap_aging_excludes_non_trade_accounts() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "cash", "1110", "GBP", "asset").await;
        seed_account_type(&pool, "loan", "2210", "GBP", "liability").await;
        seed_account_type(&pool, "ar", "1210", "GBP", "asset").await;
        seed_entry(&pool, "e1", "2026-12-01", "posted").await;
        seed_line(&pool, "e1", "cash", 1000, 0).await;
        seed_line(&pool, "e1", "loan", 0, 1000).await;
        seed_line(&pool, "e1", "ar", 100, 0).await;

        let repo = SqliteReportRepo::new(pool);
        let rows = repo.ar_ap_aging(Some("2026-12-31")).await.unwrap();

        assert_eq!(rows.len(), 1);
        assert_eq!(rows[0].account_code, "1210");
        assert_eq!(rows[0].total_minor, 100);
        assert_eq!(aging_bucket(&rows[0], "current"), 100);
        Ok(())
    }

    #[sqlx::test]
    async fn ar_ap_aging_empty_when_no_trade_activity() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "cash", "1110", "GBP", "asset").await;
        seed_account_type(&pool, "loan", "2210", "GBP", "liability").await;
        seed_entry(&pool, "e1", "2026-12-01", "posted").await;
        seed_line(&pool, "e1", "cash", 1000, 0).await;
        seed_line(&pool, "e1", "loan", 0, 1000).await;

        let repo = SqliteReportRepo::new(pool);
        let rows = repo.ar_ap_aging(Some("2026-12-31")).await.unwrap();
        assert!(rows.is_empty());
        Ok(())
    }

    #[sqlx::test]
    async fn ar_ap_aging_excludes_posted_after_as_of() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "ar", "1210", "GBP", "asset").await;
        seed_entry(&pool, "e1", "2027-01-05", "posted").await;
        seed_line(&pool, "e1", "ar", 1000, 0).await;

        let repo = SqliteReportRepo::new(pool);
        let rows = repo.ar_ap_aging(Some("2026-12-31")).await.unwrap();
        assert!(rows.is_empty());
        Ok(())
    }

    #[sqlx::test]
    async fn ar_ap_aging_ap_positive_sign() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "ap-2110", "2110", "GBP", "liability").await;
        seed_entry(&pool, "e1", "2026-12-01", "posted").await;
        seed_line(&pool, "e1", "ap-2110", 0, 500).await;
        seed_line(&pool, "e1", "ap-2110", 100, 0).await;

        let repo = SqliteReportRepo::new(pool);
        let rows = repo.ar_ap_aging(Some("2026-12-31")).await.unwrap();

        assert_eq!(rows.len(), 1);
        assert_eq!(rows[0].account_code, "2110");
        assert_eq!(rows[0].total_minor, 400);
        assert_eq!(aging_bucket(&rows[0], "current"), 400);
        Ok(())
    }

    #[sqlx::test]
    async fn cash_flow_operating_revenue_inflow() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "rev", "4100", "GBP", "revenue").await;
        seed_entry(&pool, "e1", "2026-12-15", "posted").await;
        seed_line(&pool, "e1", "rev", 0, 1000).await;
        let repo = SqliteReportRepo::new(pool);
        let rows = repo
            .cash_flow(Some("2026-12-01"), Some("2026-12-31"))
            .await
            .unwrap();
        let r = rows.iter().find(|x| x.code == "4100").unwrap();
        assert_eq!(r.category, "operating");
        assert_eq!(r.inflow_minor, 1000);
        assert_eq!(r.outflow_minor, 0);
        assert_eq!(r.net_minor, 1000);
        Ok(())
    }
    #[sqlx::test]
    async fn cash_flow_investing_asset_inflow() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "ast", "1110", "GBP", "asset").await;
        seed_entry(&pool, "e1", "2026-12-05", "posted").await;
        seed_line(&pool, "e1", "ast", 500, 0).await;
        let repo = SqliteReportRepo::new(pool);
        let rows = repo
            .cash_flow(Some("2026-12-01"), Some("2026-12-31"))
            .await
            .unwrap();
        let r = rows.iter().find(|x| x.code == "1110").unwrap();
        assert_eq!(r.category, "investing");
        assert_eq!(r.inflow_minor, 500);
        assert_eq!(r.net_minor, 500);
        Ok(())
    }
    #[sqlx::test]
    async fn cash_flow_financing_liability_inflow() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "liab", "2110", "GBP", "liability").await;
        seed_entry(&pool, "e1", "2026-12-10", "posted").await;
        seed_line(&pool, "e1", "liab", 0, 300).await;
        let repo = SqliteReportRepo::new(pool);
        let rows = repo
            .cash_flow(Some("2026-12-01"), Some("2026-12-31"))
            .await
            .unwrap();
        let r = rows.iter().find(|x| x.code == "2110").unwrap();
        assert_eq!(r.category, "financing");
        assert_eq!(r.inflow_minor, 300);
        assert_eq!(r.net_minor, 300);
        Ok(())
    }
    #[sqlx::test]
    async fn cash_flow_expense_outflow() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "exp", "5100", "GBP", "expense").await;
        seed_entry(&pool, "e1", "2026-12-20", "posted").await;
        seed_line(&pool, "e1", "exp", 200, 0).await;
        let repo = SqliteReportRepo::new(pool);
        let rows = repo
            .cash_flow(Some("2026-12-01"), Some("2026-12-31"))
            .await
            .unwrap();
        let r = rows.iter().find(|x| x.code == "5100").unwrap();
        assert_eq!(r.category, "operating");
        assert_eq!(r.outflow_minor, 200);
        assert_eq!(r.net_minor, -200);
        Ok(())
    }
    #[sqlx::test]
    async fn cash_flow_excludes_draft_entries() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "rev", "4100", "GBP", "revenue").await;
        seed_entry(&pool, "e1", "2026-12-15", "draft").await;
        seed_line(&pool, "e1", "rev", 0, 9999).await;
        let repo = SqliteReportRepo::new(pool);
        let rows = repo
            .cash_flow(Some("2026-12-01"), Some("2026-12-31"))
            .await
            .unwrap();
        let r = rows.iter().find(|x| x.code == "4100").unwrap();
        assert_eq!(r.inflow_minor, 0);
        assert_eq!(r.outflow_minor, 0);
        assert_eq!(r.net_minor, 0);
        Ok(())
    }
    #[sqlx::test]
    async fn cash_flow_excludes_out_of_range() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        seed_account_type(&pool, "rev", "4100", "GBP", "revenue").await;
        seed_entry(&pool, "e1", "2027-01-05", "posted").await;
        seed_line(&pool, "e1", "rev", 0, 100).await;
        let repo = SqliteReportRepo::new(pool);
        let rows = repo
            .cash_flow(Some("2026-12-01"), Some("2026-12-31"))
            .await
            .unwrap();
        let r = rows.iter().find(|x| x.code == "4100").unwrap();
        assert_eq!(r.net_minor, 0);
        Ok(())
    }
    #[sqlx::test]
    async fn cash_flow_empty_when_no_accounts() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        let repo = SqliteReportRepo::new(pool);
        let rows = repo
            .cash_flow(Some("2026-12-01"), Some("2026-12-31"))
            .await
            .unwrap();
        assert!(rows.is_empty());
        Ok(())
    }
}

#[allow(async_fn_in_trait)]
impl crate::application::ports::ReportRepository for SqliteReportRepo {
    async fn profit_loss(
        &self,
        start: Option<&str>,
        end: Option<&str>,
    ) -> Result<Vec<ProfitLossRow>, AppError> {
        let start = start.unwrap_or("0000-01-01");
        let end = end.unwrap_or("9999-12-31");
        let sql = "SELECT a.id AS account_id, a.code, a.name, a.type AS account_type, a.currency, a.minor_unit_exponent, \
            COALESCE(SUM(l.debit_minor),0) AS total_debit_minor, COALESCE(SUM(l.credit_minor),0) AS total_credit_minor \
            FROM accounts a LEFT JOIN (SELECT l.account_id,l.debit_minor,l.credit_minor,e.date FROM journal_lines l JOIN journal_entries e ON e.id=l.entry_id WHERE e.status='posted') l ON l.account_id=a.id AND l.date>=?1 AND l.date<=?2 \
            WHERE a.type IN ('revenue','expense') GROUP BY a.id ORDER BY a.code";
        #[derive(sqlx::FromRow)]
        struct Row {
            account_id: String,
            code: String,
            name: String,
            account_type: String,
            currency: String,
            minor_unit_exponent: i64,
            total_debit_minor: i64,
            total_credit_minor: i64,
        }
        let rows: Vec<Row> = sqlx::query_as(sql)
            .bind(start)
            .bind(end)
            .fetch_all(&self.pool)
            .await?;
        Ok(rows
            .into_iter()
            .map(|r| {
                let net = if r.account_type == "revenue" {
                    r.total_credit_minor - r.total_debit_minor
                } else {
                    r.total_debit_minor - r.total_credit_minor
                };
                ProfitLossRow {
                    account_id: r.account_id,
                    code: r.code,
                    name: r.name,
                    account_type: r.account_type,
                    currency: r.currency,
                    minor_unit_exponent: r.minor_unit_exponent as u32,
                    total_debit_minor: r.total_debit_minor,
                    total_credit_minor: r.total_credit_minor,
                    net_minor: net,
                }
            })
            .collect())
    }
    async fn balance_sheet(&self, as_of: Option<&str>) -> Result<Vec<BalanceSheetRow>, AppError> {
        let end = as_of.unwrap_or("9999-12-31");
        let sql = "SELECT a.id AS account_id, a.code, a.name, a.type AS account_type, a.currency, a.minor_unit_exponent, \
            COALESCE(SUM(CASE WHEN l.date<=?1 THEN l.debit_minor ELSE 0 END),0) - COALESCE(SUM(CASE WHEN l.date<=?1 THEN l.credit_minor ELSE 0 END),0) AS balance_minor \
            FROM accounts a LEFT JOIN (SELECT l.account_id,l.debit_minor,l.credit_minor,e.date FROM journal_lines l JOIN journal_entries e ON e.id=l.entry_id WHERE e.status='posted') l ON l.account_id=a.id \
            WHERE a.type IN ('asset','liability','equity') GROUP BY a.id ORDER BY a.code";
        #[derive(sqlx::FromRow)]
        struct Row {
            account_id: String,
            code: String,
            name: String,
            account_type: String,
            currency: String,
            minor_unit_exponent: i64,
            balance_minor: i64,
        }
        let rows: Vec<Row> = sqlx::query_as(sql).bind(end).fetch_all(&self.pool).await?;
        Ok(rows
            .into_iter()
            .map(|r| BalanceSheetRow {
                account_id: r.account_id,
                code: r.code,
                name: r.name,
                account_type: r.account_type,
                currency: r.currency,
                minor_unit_exponent: r.minor_unit_exponent as u32,
                balance_minor: r.balance_minor,
            })
            .collect())
    }
    async fn general_ledger(
        &self,
        account_id: Option<&str>,
        start: Option<&str>,
        end: Option<&str>,
    ) -> Result<Vec<GeneralLedgerRow>, AppError> {
        let start = start.unwrap_or("0000-01-01");
        let end = end.unwrap_or("9999-12-31");
        let sql = "SELECT e.id AS entry_id, e.date, e.description, l.account_id, a.code AS account_code, l.debit_minor, l.credit_minor \
            FROM journal_lines l JOIN journal_entries e ON e.id=l.entry_id JOIN accounts a ON a.id=l.account_id \
            WHERE e.status='posted' AND e.date>=?1 AND e.date<=?2 AND (?3 IS NULL OR l.account_id=?3) ORDER BY e.date, e.id";
        #[derive(sqlx::FromRow)]
        struct Row {
            entry_id: String,
            date: String,
            description: String,
            account_id: String,
            account_code: String,
            debit_minor: i64,
            credit_minor: i64,
        }
        let rows: Vec<Row> = sqlx::query_as(sql)
            .bind(start)
            .bind(end)
            .bind(account_id)
            .fetch_all(&self.pool)
            .await?;
        let mut running: i64 = 0;
        let mut out = Vec::new();
        for r in rows {
            running += r.debit_minor - r.credit_minor;
            out.push(GeneralLedgerRow {
                entry_id: r.entry_id,
                date: r.date,
                description: r.description,
                account_id: r.account_id,
                account_code: r.account_code,
                debit_minor: r.debit_minor,
                credit_minor: r.credit_minor,
                running_balance_minor: running,
            });
        }
        Ok(out)
    }
    async fn ar_ap_aging(&self, as_of: Option<&str>) -> Result<Vec<AgingRow>, AppError> {
        use chrono::NaiveDate;
        let today = chrono::Utc::now().date_naive();
        let end_str_owned: String = as_of
            .map(|s| s.to_string())
            .unwrap_or_else(|| today.format("%Y-%m-%d").to_string());
        let end_str = end_str_owned.as_str();
        let as_of_date = NaiveDate::parse_from_str(end_str, "%Y-%m-%d").unwrap_or(today);

        #[derive(sqlx::FromRow, Clone)]
        struct LineRow {
            account_id: String,
            account_code: String,
            account_name: String,
            currency: String,
            minor_unit_exponent: i64,
            account_type: String,
            debit_minor: i64,
            credit_minor: i64,
            date: String,
        }

        let sql = "SELECT a.id AS account_id, a.code AS account_code, a.name AS account_name,             a.currency AS currency, a.minor_unit_exponent AS minor_unit_exponent,             a.type AS account_type, l.debit_minor AS debit_minor, l.credit_minor AS credit_minor,             e.date AS date             FROM accounts a             JOIN journal_lines l ON l.account_id = a.id             JOIN journal_entries e ON e.id = l.entry_id             WHERE e.status = 'posted' AND e.date <= ?1             AND (                 (a.type = 'asset' AND substr(a.code, 1, 3) IN ('121','122'))                 OR (a.type = 'liability' AND substr(a.code, 1, 3) IN ('211','212'))             )             ORDER BY a.code, e.date, e.id, l.id";

        let rows: Vec<LineRow> = sqlx::query_as(sql)
            .bind(end_str)
            .fetch_all(&self.pool)
            .await?;

        // Group lines by account, preserving code order.
        let mut accounts: Vec<(String, String, String, String, i64, String)> = Vec::new(); // id,code,name,currency,exp,type
        let mut lines_by_account: std::collections::BTreeMap<String, Vec<LineRow>> =
            std::collections::BTreeMap::new();
        for r in rows {
            if !lines_by_account.contains_key(&r.account_id) {
                accounts.push((
                    r.account_id.clone(),
                    r.account_code.clone(),
                    r.account_name.clone(),
                    r.currency.clone(),
                    r.minor_unit_exponent,
                    r.account_type.clone(),
                ));
            }
            lines_by_account
                .entry(r.account_id.clone())
                .or_default()
                .push(r);
        }

        let bucket_names = ["current", "1-30", "31-60", "61-90", "90+"];
        let mut out: Vec<AgingRow> = Vec::new();
        for (acct_id, acct_code, acct_name, currency, exp, acct_type) in accounts {
            let is_asset = acct_type == "asset";
            let lines = lines_by_account.get(&acct_id).cloned().unwrap_or_default();

            // lots: (bucket, amount)
            let mut lots: Vec<(String, i64)> = Vec::new();
            for l in lines {
                let movement = if is_asset {
                    l.debit_minor - l.credit_minor
                } else {
                    l.credit_minor - l.debit_minor
                };
                let line_date =
                    NaiveDate::parse_from_str(&l.date, "%Y-%m-%d").unwrap_or(as_of_date);
                let days = (as_of_date - line_date).num_days();
                // Aging buckets are interpreted as "days overdue under 30-day terms":
                // a line 31-60 days old is 1-30 days overdue, 61-90 days old is
                // 31-60 days overdue, etc. Boundaries are intentionally kept in
                // lockstep with the frontend labels in arApAgingConstants.ts.
                let bucket = if days <= 30 {
                    "current"
                } else if days <= 60 {
                    "1-30"
                } else if days <= 90 {
                    "31-60"
                } else if days <= 120 {
                    "61-90"
                } else {
                    "90+"
                };

                if movement >= 0 {
                    lots.push((bucket.to_string(), movement));
                } else {
                    let mut remaining = -movement;
                    // reduce oldest lots first
                    for lot in lots.iter_mut() {
                        if remaining <= 0 {
                            break;
                        }
                        if lot.1 > 0 {
                            let take = lot.1.min(remaining);
                            lot.1 -= take;
                            remaining -= take;
                        }
                    }
                    if remaining > 0 {
                        // overpayment: negative remainder in current bucket
                        // try to add to an existing current lot, else push
                        let mut added = false;
                        for lot in lots.iter_mut() {
                            if lot.0 == "current" {
                                lot.1 -= remaining;
                                added = true;
                                break;
                            }
                        }
                        if !added {
                            lots.push(("current".to_string(), -remaining));
                        }
                    }
                }
            }

            // aggregate by bucket
            let mut agg: std::collections::BTreeMap<String, i64> =
                std::collections::BTreeMap::new();
            for b in bucket_names {
                agg.insert(b.to_string(), 0);
            }
            for (b, amt) in lots {
                *agg.entry(b).or_insert(0) += amt;
            }
            let total_minor: i64 = agg.values().sum();
            if total_minor == 0 {
                // still include if any nonzero bucket? spec: include only rows with total !=0
                // but if total zero skip
                // However if buckets sum to zero skip
            }
            if total_minor == 0 {
                continue;
            }
            let buckets: Vec<AgingBucket> = bucket_names
                .iter()
                .map(|b| AgingBucket {
                    bucket: b.to_string(),
                    amount_minor: *agg.get(*b).unwrap_or(&0),
                })
                .collect();
            out.push(AgingRow {
                account_id: acct_id,
                account_code: acct_code,
                account_name: acct_name,
                currency,
                minor_unit_exponent: exp as u32,
                total_minor,
                buckets,
            });
        }

        // order by account_code (accounts already grouped in code order due to ORDER BY)
        out.sort_by(|a, b| a.account_code.cmp(&b.account_code));
        Ok(out)
    }
    async fn cash_flow(
        &self,
        start: Option<&str>,
        end: Option<&str>,
    ) -> Result<Vec<CashFlowRow>, AppError> {
        let start = start.unwrap_or("0000-01-01");
        let end = end.unwrap_or("9999-12-31");
        let sql = "SELECT a.id AS account_id, a.code, a.name, a.type AS account_type, a.currency, a.minor_unit_exponent,             COALESCE(SUM(l.debit_minor),0) AS total_debit_minor,             COALESCE(SUM(l.credit_minor),0) AS total_credit_minor             FROM accounts a LEFT JOIN (                 SELECT l.account_id, l.debit_minor, l.credit_minor, e.date                 FROM journal_lines l JOIN journal_entries e ON e.id = l.entry_id                 WHERE e.status='posted' AND e.date>=?1 AND e.date<=?2             ) l ON l.account_id=a.id             GROUP BY a.id ORDER BY a.code";
        #[derive(sqlx::FromRow)]
        struct Row {
            account_id: String,
            code: String,
            name: String,
            account_type: String,
            currency: String,
            minor_unit_exponent: i64,
            total_debit_minor: i64,
            total_credit_minor: i64,
        }
        let rows: Vec<Row> = sqlx::query_as(sql)
            .bind(start)
            .bind(end)
            .fetch_all(&self.pool)
            .await?;
        Ok(rows
            .into_iter()
            .map(|r| {
                let cash_flow = if r.account_type == "asset" {
                    r.total_debit_minor - r.total_credit_minor
                } else {
                    r.total_credit_minor - r.total_debit_minor
                };
                let category = match r.account_type.as_str() {
                    "revenue" | "expense" => "operating",
                    "asset" => "investing",
                    "liability" | "equity" => "financing",
                    _ => "operating",
                };
                CashFlowRow {
                    category: category.to_string(),
                    account_id: r.account_id,
                    code: r.code,
                    name: r.name,
                    account_type: r.account_type,
                    currency: r.currency,
                    minor_unit_exponent: r.minor_unit_exponent as u32,
                    inflow_minor: cash_flow.max(0),
                    outflow_minor: (-cash_flow).max(0),
                    net_minor: cash_flow,
                }
            })
            .collect())
    }
}
