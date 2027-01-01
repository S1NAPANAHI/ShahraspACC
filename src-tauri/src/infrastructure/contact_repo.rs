//! SQLite-backed contact repository.
//!
//! All SQL is parameterized and lives here (never in commands). Implements the
//! [`ContactRepository`](crate::application::ports::ContactRepository) port.

use std::str::FromStr;

use sqlx::sqlite::SqlitePool;
use sqlx::FromRow;

use crate::application::ports::ContactRepository;
use crate::domain::contact::{Contact, ContactType};
use crate::error::AppError;

/// SQLite-backed implementation of [`ContactRepository`].
pub struct SqliteContactRepo {
    pool: SqlitePool,
}

impl SqliteContactRepo {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

#[derive(FromRow)]
struct ContactRow {
    id: String,
    name: String,
    national_id: String,
    economic_code: String,
    shenase_melli_legal: String,
    contact_person: String,
    email: String,
    phone: String,
    fax: String,
    address: String,
    city: String,
    province: String,
    postal_code: String,
    contact_type: String,
    currency: String,
    bank_account: String,
    iban: String,
    customer_code: String,
    supplier_code: String,
    credit_limit_minor: i64,
    payment_terms: String,
    is_active: i32,
    receivable_balance_minor: i64,
    payable_balance_minor: i64,
    notes: String,
    created_at: String,
    updated_at: String,
}

impl TryFrom<ContactRow> for Contact {
    type Error = AppError;

    fn try_from(row: ContactRow) -> Result<Self, Self::Error> {
        let contact_type = ContactType::from_str(&row.contact_type).map_err(|_| {
            AppError::InvalidInput(format!("unknown contact type: {}", row.contact_type))
        })?;

        Ok(Contact {
            id: row.id,
            name: row.name,
            national_id: row.national_id,
            economic_code: row.economic_code,
            shenase_melli_legal: row.shenase_melli_legal,
            contact_person: row.contact_person,
            email: row.email,
            phone: row.phone,
            fax: row.fax,
            address: row.address,
            city: row.city,
            province: row.province,
            postal_code: row.postal_code,
            contact_type,
            currency: row.currency,
            bank_account: row.bank_account,
            iban: row.iban,
            customer_code: row.customer_code,
            supplier_code: row.supplier_code,
            credit_limit_minor: row.credit_limit_minor,
            payment_terms: row.payment_terms,
            is_active: row.is_active != 0,
            receivable_balance_minor: row.receivable_balance_minor,
            payable_balance_minor: row.payable_balance_minor,
            notes: row.notes,
            created_at: row.created_at,
            updated_at: row.updated_at,
        })
    }
}

const CONTACT_COLUMNS: &str = "id, name, national_id, economic_code, shenase_melli_legal, \
    contact_person, email, phone, fax, address, city, province, postal_code, \
    contact_type, currency, bank_account, iban, customer_code, supplier_code, \
    credit_limit_minor, payment_terms, is_active, receivable_balance_minor, \
    payable_balance_minor, notes, created_at, updated_at";

#[allow(async_fn_in_trait)]
impl ContactRepository for SqliteContactRepo {
    async fn list_all(&self) -> Result<Vec<Contact>, AppError> {
        let rows: Vec<ContactRow> = sqlx::query_as(&format!(
            "SELECT {CONTACT_COLUMNS} FROM contacts ORDER BY created_at DESC, id DESC"
        ))
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter().map(Contact::try_from).collect()
    }

    async fn get(&self, id: &str) -> Result<Option<Contact>, AppError> {
        let row: Option<ContactRow> = sqlx::query_as(&format!(
            "SELECT {CONTACT_COLUMNS} FROM contacts WHERE id = ?1"
        ))
        .bind(id)
        .fetch_optional(&self.pool)
        .await?;
        row.map(Contact::try_from).transpose()
    }

    async fn insert(&self, contact: &Contact) -> Result<(), AppError> {
        sqlx::query(
            "INSERT INTO contacts (id, name, national_id, economic_code, \
             shenase_melli_legal, contact_person, email, phone, fax, address, \
             city, province, postal_code, contact_type, currency, bank_account, \
             iban, customer_code, supplier_code, credit_limit_minor, payment_terms, \
             is_active, receivable_balance_minor, payable_balance_minor, notes, \
             created_at, updated_at) \
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, \
             ?14, ?15, ?16, ?17, ?18, ?19, ?20, ?21, ?22, ?23, ?24, ?25, ?26, ?27)",
        )
        .bind(&contact.id)
        .bind(&contact.name)
        .bind(&contact.national_id)
        .bind(&contact.economic_code)
        .bind(&contact.shenase_melli_legal)
        .bind(&contact.contact_person)
        .bind(&contact.email)
        .bind(&contact.phone)
        .bind(&contact.fax)
        .bind(&contact.address)
        .bind(&contact.city)
        .bind(&contact.province)
        .bind(&contact.postal_code)
        .bind(contact.contact_type.as_str())
        .bind(&contact.currency)
        .bind(&contact.bank_account)
        .bind(&contact.iban)
        .bind(&contact.customer_code)
        .bind(&contact.supplier_code)
        .bind(contact.credit_limit_minor)
        .bind(&contact.payment_terms)
        .bind(contact.is_active as i32)
        .bind(contact.receivable_balance_minor)
        .bind(contact.payable_balance_minor)
        .bind(&contact.notes)
        .bind(&contact.created_at)
        .bind(&contact.updated_at)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn update(&self, contact: &Contact) -> Result<(), AppError> {
        sqlx::query(
            "UPDATE contacts SET \
             name = ?2, national_id = ?3, economic_code = ?4, \
             shenase_melli_legal = ?5, contact_person = ?6, email = ?7, phone = ?8, \
             fax = ?9, address = ?10, city = ?11, province = ?12, postal_code = ?13, \
             contact_type = ?14, currency = ?15, bank_account = ?16, iban = ?17, \
             customer_code = ?18, supplier_code = ?19, credit_limit_minor = ?20, \
             payment_terms = ?21, is_active = ?22, receivable_balance_minor = ?23, \
             payable_balance_minor = ?24, notes = ?25, updated_at = ?27 \
             WHERE id = ?1",
        )
        .bind(&contact.id)
        .bind(&contact.name)
        .bind(&contact.national_id)
        .bind(&contact.economic_code)
        .bind(&contact.shenase_melli_legal)
        .bind(&contact.contact_person)
        .bind(&contact.email)
        .bind(&contact.phone)
        .bind(&contact.fax)
        .bind(&contact.address)
        .bind(&contact.city)
        .bind(&contact.province)
        .bind(&contact.postal_code)
        .bind(contact.contact_type.as_str())
        .bind(&contact.currency)
        .bind(&contact.bank_account)
        .bind(&contact.iban)
        .bind(&contact.customer_code)
        .bind(&contact.supplier_code)
        .bind(contact.credit_limit_minor)
        .bind(&contact.payment_terms)
        .bind(contact.is_active as i32)
        .bind(contact.receivable_balance_minor)
        .bind(contact.payable_balance_minor)
        .bind(&contact.notes)
        .bind(&contact.created_at)
        .bind(&contact.updated_at)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn delete(&self, id: &str) -> Result<(), AppError> {
        sqlx::query("DELETE FROM contacts WHERE id = ?1")
            .bind(id)
            .execute(&self.pool)
            .await?;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use sqlx::sqlite::{SqliteConnectOptions, SqlitePoolOptions};

    async fn test_pool() -> SqlitePool {
        // In-memory DB is per-connection; a single never-reaped connection keeps
        // the schema alive for the whole test (see sqlx issues #2510 / #1647).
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

    fn contact(id: &str) -> Contact {
        Contact {
            id: id.to_string(),
            name: "test contact".to_string(),
            national_id: "".to_string(),
            economic_code: "".to_string(),
            shenase_melli_legal: "".to_string(),
            contact_person: "".to_string(),
            email: "".to_string(),
            phone: "".to_string(),
            fax: "".to_string(),
            address: "".to_string(),
            city: "".to_string(),
            province: "".to_string(),
            postal_code: "".to_string(),
            contact_type: ContactType::Customer,
            currency: "IRR".to_string(),
            bank_account: "".to_string(),
            iban: "".to_string(),
            customer_code: "".to_string(),
            supplier_code: "".to_string(),
            credit_limit_minor: 0,
            payment_terms: "".to_string(),
            is_active: true,
            receivable_balance_minor: 0,
            payable_balance_minor: 0,
            notes: "".to_string(),
            created_at: "2026-12-05T00:00:00Z".to_string(),
            updated_at: "2026-12-05T00:00:00Z".to_string(),
        }
    }

    #[tokio::test]
    async fn insert_then_get_round_trips() {
        let pool = test_pool().await;
        let repo = SqliteContactRepo::new(pool.clone());
        let c = contact("c1");
        repo.insert(&c).await.expect("insert");
        let got = repo.get("c1").await.expect("get").expect("some");
        assert_eq!(got.id, "c1");
        assert_eq!(got.name, "test contact");
        assert_eq!(got.currency, "IRR");
    }

    #[tokio::test]
    async fn get_missing_returns_none() {
        let pool = test_pool().await;
        let repo = SqliteContactRepo::new(pool);
        assert!(repo.get("nope").await.expect("get").is_none());
    }

    #[tokio::test]
    async fn list_all_returns_inserted_newest_first() {
        let pool = test_pool().await;
        let repo = SqliteContactRepo::new(pool.clone());
        repo.insert(&contact("c1")).await.expect("insert c1");
        repo.insert(&contact("c2")).await.expect("insert c2");
        let all = repo.list_all().await.expect("list");
        assert_eq!(all.len(), 2);
        assert_eq!(all[0].id, "c2");
    }

    #[tokio::test]
    async fn update_contact_changes_fields() {
        let pool = test_pool().await;
        let repo = SqliteContactRepo::new(pool.clone());
        repo.insert(&contact("c1")).await.expect("insert");
        let mut updated = contact("c1");
        updated.name = "renamed".to_string();
        updated.notes = "notes".to_string();
        repo.update(&updated).await.expect("update");
        let got = repo.get("c1").await.expect("get").expect("some");
        assert_eq!(got.name, "renamed");
        assert_eq!(got.notes, "notes");
    }

    #[tokio::test]
    async fn delete_contact_removes() {
        let pool = test_pool().await;
        let repo = SqliteContactRepo::new(pool.clone());
        repo.insert(&contact("c1")).await.expect("insert");
        repo.delete("c1").await.expect("delete");
        assert!(repo.get("c1").await.expect("get").is_none());
    }
}
