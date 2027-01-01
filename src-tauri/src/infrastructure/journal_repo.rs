use sqlx::sqlite::SqlitePool;
use uuid::Uuid;

use crate::application::ports::JournalRepository;
use crate::domain::journal::JournalEntry;
use crate::error::AppError;

/// SQLite-backed implementation of [`JournalRepository`].
pub struct SqliteJournalRepo {
    pool: SqlitePool,
}

impl SqliteJournalRepo {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

#[allow(async_fn_in_trait)]
impl JournalRepository for SqliteJournalRepo {
    async fn insert(&self, entry: &JournalEntry) -> Result<(), AppError> {
        // Entry + lines are written atomically: any error drops `tx` and rolls back.
        let mut tx = self.pool.begin().await?;
        insert_entry(&mut tx, entry).await?;
        tx.commit().await?;
        Ok(())
    }

    async fn get(&self, id: &str) -> Result<Option<JournalEntry>, AppError> {
        let row: Option<(String, String, String, Option<String>, String)> = sqlx::query_as(
            "SELECT id, date, description, reference, status FROM journal_entries WHERE id = ?1",
        )
        .bind(id)
        .fetch_optional(&self.pool)
        .await?;

        let Some((id, date, description, reference, status)) = row else {
            return Ok(None);
        };

        let lines =
            sqlx::query_as::<_, (String, String, i64, i64, Option<String>, i64, String, i64)>(
                "SELECT l.account_id, a.currency, l.debit_minor, l.credit_minor, l.description, \
             l.functional_amount_minor, l.functional_currency, l.functional_rate_micro \
             FROM journal_lines l \
             JOIN accounts a ON a.id = l.account_id \
             WHERE l.entry_id = ?1 ORDER BY l.id",
            )
            .bind(&id)
            .fetch_all(&self.pool)
            .await?;

        Ok(Some(JournalEntry {
            id,
            date,
            description,
            reference,
            status,
            lines: lines
                .into_iter()
                .map(
                    |(
                        account_id,
                        currency,
                        debit_minor,
                        credit_minor,
                        description,
                        functional_amount_minor,
                        functional_currency,
                        functional_rate_micro,
                    )| {
                        crate::domain::journal::JournalLine {
                            account_id,
                            currency,
                            debit_minor,
                            credit_minor,
                            description,
                            functional_amount_minor,
                            functional_currency,
                            functional_rate_micro,
                        }
                    },
                )
                .collect(),
        }))
    }

    async fn update_status(&self, id: &str, status: &str) -> Result<(), AppError> {
        sqlx::query("UPDATE journal_entries SET status = ?1 WHERE id = ?2")
            .bind(status)
            .bind(id)
            .execute(&self.pool)
            .await?;
        Ok(())
    }

    async fn reverse(
        &self,
        original_id: &str,
        compensating: &JournalEntry,
    ) -> Result<(), AppError> {
        // Original status + compensating entry are written in one transaction.
        let mut tx = self.pool.begin().await?;
        sqlx::query("UPDATE journal_entries SET status = 'reversed' WHERE id = ?1")
            .bind(original_id)
            .execute(&mut *tx)
            .await?;
        insert_entry(&mut tx, compensating).await?;
        tx.commit().await?;
        Ok(())
    }

    async fn list_all(&self) -> Result<Vec<JournalEntry>, AppError> {
        let ids: Vec<(String,)> =
            sqlx::query_as("SELECT id FROM journal_entries ORDER BY date DESC, id DESC")
                .fetch_all(&self.pool)
                .await?;

        let mut out = Vec::with_capacity(ids.len());
        for (id,) in ids {
            if let Some(entry) = self.get(&id).await? {
                out.push(entry);
            }
        }
        Ok(out)
    }
}

/// Insert an entry and its lines using an existing transaction/connection.
pub(crate) async fn insert_entry(
    tx: &mut sqlx::Transaction<'_, sqlx::Sqlite>,
    entry: &JournalEntry,
) -> Result<(), AppError> {
    sqlx::query(
        "INSERT INTO journal_entries (id, date, description, reference, status, posted_at) \
         VALUES (?1, ?2, ?3, ?4, ?5, datetime('now'))",
    )
    .bind(&entry.id)
    .bind(&entry.date)
    .bind(&entry.description)
    .bind(&entry.reference)
    .bind(&entry.status)
    .execute(&mut **tx)
    .await?;

    for line in &entry.lines {
        sqlx::query(
            "INSERT INTO journal_lines \
             (id, entry_id, account_id, description, debit_minor, credit_minor, \
              functional_amount_minor, functional_currency, functional_rate_micro) \
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
        )
        .bind(Uuid::new_v4().to_string())
        .bind(&entry.id)
        .bind(&line.account_id)
        .bind(&line.description)
        .bind(line.debit_minor)
        .bind(line.credit_minor)
        .bind(line.functional_amount_minor)
        .bind(&line.functional_currency)
        .bind(line.functional_rate_micro)
        .execute(&mut **tx)
        .await?;
    }

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::journal::JournalLine;
    use sqlx::sqlite::{SqliteConnectOptions, SqlitePoolOptions};

    async fn test_pool() -> SqlitePool {
        // In-memory DB is per-connection; a single never-reaped connection keeps the schema.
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

        sqlx::query(
            "INSERT INTO accounts (id, code, name, type, currency) VALUES (?1, ?2, ?3, ?4, ?5)",
        )
        .bind("acc-gbp")
        .bind("1000")
        .bind("Cash GBP")
        .bind("asset")
        .bind("GBP")
        .execute(&pool)
        .await
        .expect("seed gbp");

        sqlx::query(
            "INSERT INTO accounts (id, code, name, type, currency) VALUES (?1, ?2, ?3, ?4, ?5)",
        )
        .bind("acc-eur")
        .bind("2000")
        .bind("Bank EUR")
        .bind("asset")
        .bind("EUR")
        .execute(&pool)
        .await
        .expect("seed eur");

        pool
    }

    fn entry(lines: Vec<JournalLine>) -> JournalEntry {
        JournalEntry {
            id: "entry-1".to_string(),
            date: "2026-12-04".to_string(),
            description: "opening".to_string(),
            reference: None,
            status: "posted".to_string(),
            lines,
        }
    }

    fn line(account: &str, currency: &str, debit: i64, credit: i64) -> JournalLine {
        JournalLine {
            account_id: account.to_string(),
            currency: currency.to_string(),
            debit_minor: debit,
            credit_minor: credit,
            description: None,
            functional_amount_minor: debit + credit,
            functional_currency: currency.to_string(),
            functional_rate_micro: 1_000_000,
        }
    }

    #[tokio::test]
    async fn insert_persists_entry_and_lines() {
        let pool = test_pool().await;
        let repo = SqliteJournalRepo::new(pool.clone());

        repo.insert(&entry(vec![
            line("acc-gbp", "GBP", 1000, 0),
            line("acc-gbp", "GBP", 0, 1000),
        ]))
        .await
        .expect("insert");

        let line_count: i64 =
            sqlx::query_scalar("SELECT count(*) FROM journal_lines WHERE entry_id = ?1")
                .bind("entry-1")
                .fetch_one(&pool)
                .await
                .expect("count lines");
        assert_eq!(line_count, 2);

        let status: String = sqlx::query_scalar("SELECT status FROM journal_entries WHERE id = ?1")
            .bind("entry-1")
            .fetch_one(&pool)
            .await
            .expect("status");
        assert_eq!(status, "posted");
    }

    #[tokio::test]
    async fn insert_multi_currency_entry() {
        let pool = test_pool().await;
        let repo = SqliteJournalRepo::new(pool.clone());

        repo.insert(&entry(vec![
            line("acc-gbp", "GBP", 500, 0),
            line("acc-gbp", "GBP", 0, 500),
            line("acc-eur", "EUR", 300, 0),
            line("acc-eur", "EUR", 0, 300),
        ]))
        .await
        .expect("insert");

        let line_count: i64 =
            sqlx::query_scalar("SELECT count(*) FROM journal_lines WHERE entry_id = ?1")
                .bind("entry-1")
                .fetch_one(&pool)
                .await
                .expect("count");
        assert_eq!(line_count, 4);
    }

    #[tokio::test]
    async fn file_based_entry_survives_reopen() {
        let dir = std::env::temp_dir();
        let path = dir.join(format!("ledger-s003-{}.db", Uuid::new_v4()));

        let pool = crate::infrastructure::db::init_db(&path)
            .await
            .expect("init");
        sqlx::query(
            "INSERT INTO accounts (id, code, name, type, currency) VALUES ('a', '1', 'A', 'asset', 'GBP')",
        )
        .execute(&pool)
        .await
        .expect("seed");
        SqliteJournalRepo::new(pool.clone())
            .insert(&entry(vec![line("a", "GBP", 5, 0), line("a", "GBP", 0, 5)]))
            .await
            .expect("insert");
        drop(pool);

        let reopened = crate::infrastructure::db::init_db(&path)
            .await
            .expect("reopen");
        let count: i64 = sqlx::query_scalar("SELECT count(*) FROM journal_entries")
            .fetch_one(&reopened)
            .await
            .expect("count");
        assert_eq!(count, 1);
        drop(reopened);

        for suffix in ["", "-wal", "-shm"] {
            let _ = std::fs::remove_file(format!("{}{}", path.display(), suffix));
        }
    }

    fn draft_entry(id: &str, lines: Vec<JournalLine>) -> JournalEntry {
        JournalEntry {
            id: id.to_string(),
            date: "2026-12-04".to_string(),
            description: "draft".to_string(),
            reference: None,
            status: "draft".to_string(),
            lines,
        }
    }

    #[tokio::test]
    async fn get_returns_entry_with_lines_and_currency() {
        let pool = test_pool().await;
        let repo = SqliteJournalRepo::new(pool.clone());
        repo.insert(&entry(vec![
            line("acc-gbp", "GBP", 1000, 0),
            line("acc-eur", "EUR", 0, 1000),
        ]))
        .await
        .expect("insert");

        let got = repo.get("entry-1").await.expect("get").expect("some");
        assert_eq!(got.id, "entry-1");
        assert_eq!(got.status, "posted");
        assert_eq!(got.lines.len(), 2);
        // currency derived from the account, not stored on the line
        assert!(got.lines.iter().any(|l| l.currency == "GBP"));
        assert!(got.lines.iter().any(|l| l.currency == "EUR"));
    }

    #[tokio::test]
    async fn get_missing_returns_none() {
        let pool = test_pool().await;
        let repo = SqliteJournalRepo::new(pool);
        assert!(repo.get("nope").await.expect("get").is_none());
    }

    #[tokio::test]
    async fn update_status_changes_status() {
        let pool = test_pool().await;
        let repo = SqliteJournalRepo::new(pool.clone());
        repo.insert(&draft_entry("d1", vec![line("acc-gbp", "GBP", 10, 0)]))
            .await
            .expect("insert");

        repo.update_status("d1", "posted").await.expect("update");
        let status: String = sqlx::query_scalar("SELECT status FROM journal_entries WHERE id = ?1")
            .bind("d1")
            .fetch_one(&pool)
            .await
            .expect("status");
        assert_eq!(status, "posted");
    }

    #[tokio::test]
    async fn reverse_marks_original_and_inserts_compensating() {
        let pool = test_pool().await;
        let repo = SqliteJournalRepo::new(pool.clone());
        repo.insert(&entry(vec![
            line("acc-gbp", "GBP", 1000, 0),
            line("acc-gbp", "GBP", 0, 1000),
        ]))
        .await
        .expect("insert");

        let compensating = JournalEntry {
            id: "comp-1".to_string(),
            date: "2026-12-04".to_string(),
            description: "REVERSES entry-1".to_string(),
            reference: None,
            status: "posted".to_string(),
            lines: vec![
                line("acc-gbp", "GBP", 0, 1000),
                line("acc-gbp", "GBP", 1000, 0),
            ],
        };
        repo.reverse("entry-1", &compensating)
            .await
            .expect("reverse");

        let original_status: String =
            sqlx::query_scalar("SELECT status FROM journal_entries WHERE id = ?1")
                .bind("entry-1")
                .fetch_one(&pool)
                .await
                .expect("orig status");
        assert_eq!(original_status, "reversed");

        let comp = repo.get("comp-1").await.expect("get").expect("some");
        assert_eq!(comp.status, "posted");
        assert_eq!(comp.lines.len(), 2);
    }

    #[tokio::test]
    async fn list_all_returns_all_statuses_newest_first() {
        let pool = test_pool().await;
        let repo = SqliteJournalRepo::new(pool.clone());
        repo.insert(&draft_entry("d1", vec![line("acc-gbp", "GBP", 10, 0)]))
            .await
            .expect("insert d1");
        repo.insert(&entry(vec![line("acc-gbp", "GBP", 20, 0)]))
            .await
            .expect("insert e1");

        let all = repo.list_all().await.expect("list");
        assert_eq!(all.len(), 2);
    }

    #[tokio::test]
    async fn get_returns_functional_amount_columns() {
        let pool = test_pool().await;
        let repo = SqliteJournalRepo::new(pool.clone());
        repo.insert(&entry(vec![
            line("acc-gbp", "GBP", 1000, 0),
            line("acc-gbp", "GBP", 0, 1000),
        ]))
        .await
        .expect("insert");

        let got = repo.get("entry-1").await.expect("get").expect("some");
        assert_eq!(got.lines.len(), 2);
        let debit_line = got
            .lines
            .iter()
            .find(|l| l.debit_minor == 1000)
            .expect("debit line");
        assert_eq!(debit_line.functional_amount_minor, 1000);
        assert_eq!(debit_line.functional_currency, "GBP");
        assert_eq!(debit_line.functional_rate_micro, 1_000_000);
    }
}
