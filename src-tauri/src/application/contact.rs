//! Contact use cases.
//!
//! Orchestrates the `ContactRepository` port. Business rules live here; commands
//! are thin adapters that call these functions.

use crate::application::ports::ContactRepository;
use crate::domain::contact::{Contact, ContactType, CreateContactInput, UpdateContactInput};
use crate::error::AppError;
use chrono::Utc;
use uuid::Uuid;

/// Use case: list all contacts, newest first by created_at then id.
pub async fn list_contacts<R: ContactRepository>(repo: &R) -> Result<Vec<Contact>, AppError> {
    repo.list_all().await
}

/// Use case: fetch a single contact by id, or `None` if absent.
pub async fn get_contact<R: ContactRepository>(
    repo: &R,
    id: &str,
) -> Result<Option<Contact>, AppError> {
    repo.get(id).await
}

/// Use case: create a new contact. Validates input, applies defaults, persists.
pub async fn create_contact<R: ContactRepository>(
    repo: &R,
    input: CreateContactInput,
) -> Result<Contact, AppError> {
    input.validate()?;
    let now = Utc::now().to_rfc3339();
    let contact_type = input.contact_type();
    let currency = input.currency();
    let contact = Contact {
        id: Uuid::new_v4().to_string(),
        name: input.name,
        national_id: input.national_id.unwrap_or_default(),
        economic_code: input.economic_code.unwrap_or_default(),
        shenase_melli_legal: input.shenase_melli_legal.unwrap_or_default(),
        contact_person: input.contact_person.unwrap_or_default(),
        email: input.email.unwrap_or_default(),
        phone: input.phone.unwrap_or_default(),
        fax: input.fax.unwrap_or_default(),
        address: input.address.unwrap_or_default(),
        city: input.city.unwrap_or_default(),
        province: input.province.unwrap_or_default(),
        postal_code: input.postal_code.unwrap_or_default(),
        contact_type,
        currency,
        bank_account: input.bank_account.unwrap_or_default(),
        iban: input.iban.unwrap_or_default(),
        customer_code: input.customer_code.unwrap_or_default(),
        supplier_code: input.supplier_code.unwrap_or_default(),
        credit_limit_minor: input.credit_limit_minor.unwrap_or(0),
        payment_terms: input.payment_terms.unwrap_or_default(),
        is_active: input.is_active.unwrap_or(true),
        receivable_balance_minor: 0,
        payable_balance_minor: 0,
        notes: input.notes.unwrap_or_default(),
        created_at: now.clone(),
        updated_at: now,
    };
    repo.insert(&contact).await?;
    Ok(contact)
}

/// Use case: update an existing contact. Only supplied fields are changed.
pub async fn update_contact<R: ContactRepository>(
    repo: &R,
    input: UpdateContactInput,
) -> Result<Contact, AppError> {
    input.validate()?;
    let existing = repo
        .get(&input.id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown contact id: {}", input.id)))?;
    let now = Utc::now().to_rfc3339();
    let contact = Contact {
        id: existing.id,
        name: input.name.unwrap_or(existing.name),
        national_id: input.national_id.unwrap_or(existing.national_id),
        economic_code: input.economic_code.unwrap_or(existing.economic_code),
        shenase_melli_legal: input
            .shenase_melli_legal
            .unwrap_or(existing.shenase_melli_legal),
        contact_person: input.contact_person.unwrap_or(existing.contact_person),
        email: input.email.unwrap_or(existing.email),
        phone: input.phone.unwrap_or(existing.phone),
        fax: input.fax.unwrap_or(existing.fax),
        address: input.address.unwrap_or(existing.address),
        city: input.city.unwrap_or(existing.city),
        province: input.province.unwrap_or(existing.province),
        postal_code: input.postal_code.unwrap_or(existing.postal_code),
        contact_type: input.contact_type.unwrap_or(existing.contact_type),
        currency: input.currency.unwrap_or(existing.currency),
        bank_account: input.bank_account.unwrap_or(existing.bank_account),
        iban: input.iban.unwrap_or(existing.iban),
        customer_code: input.customer_code.unwrap_or(existing.customer_code),
        supplier_code: input.supplier_code.unwrap_or(existing.supplier_code),
        credit_limit_minor: input
            .credit_limit_minor
            .unwrap_or(existing.credit_limit_minor),
        payment_terms: input.payment_terms.unwrap_or(existing.payment_terms),
        is_active: input.is_active.unwrap_or(existing.is_active),
        receivable_balance_minor: input
            .receivable_balance_minor
            .unwrap_or(existing.receivable_balance_minor),
        payable_balance_minor: input
            .payable_balance_minor
            .unwrap_or(existing.payable_balance_minor),
        notes: input.notes.unwrap_or(existing.notes),
        created_at: existing.created_at,
        updated_at: now,
    };
    repo.update(&contact).await?;
    Ok(contact)
}

/// Use case: delete a contact by id.
pub async fn delete_contact<R: ContactRepository>(repo: &R, id: &str) -> Result<(), AppError> {
    repo.get(id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown contact id: {id}")))?;
    repo.delete(id).await
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::contact::ContactType;

    /// Minimal in-memory fake for use-case tests (no DB).
    #[derive(Default, Clone)]
    struct FakeContactRepo {
        contacts: std::sync::Arc<std::sync::Mutex<Vec<Contact>>>,
    }

    impl FakeContactRepo {
        fn with(contacts: Vec<Contact>) -> Self {
            Self {
                contacts: std::sync::Arc::new(std::sync::Mutex::new(contacts)),
            }
        }
    }

    #[allow(async_fn_in_trait)]
    impl ContactRepository for FakeContactRepo {
        async fn list_all(&self) -> Result<Vec<Contact>, AppError> {
            Ok(self.contacts.lock().unwrap().clone())
        }

        async fn get(&self, id: &str) -> Result<Option<Contact>, AppError> {
            Ok(self
                .contacts
                .lock()
                .unwrap()
                .iter()
                .find(|c| c.id == id)
                .cloned())
        }

        async fn insert(&self, contact: &Contact) -> Result<(), AppError> {
            self.contacts.lock().unwrap().push(contact.clone());
            Ok(())
        }

        async fn update(&self, contact: &Contact) -> Result<(), AppError> {
            let mut guard = self.contacts.lock().unwrap();
            match guard.iter_mut().find(|c| c.id == contact.id) {
                Some(existing) => *existing = contact.clone(),
                None => {
                    return Err(AppError::InvalidInput(format!(
                        "unknown contact id: {}",
                        contact.id
                    )))
                }
            }
            Ok(())
        }

        async fn delete(&self, id: &str) -> Result<(), AppError> {
            let mut guard = self.contacts.lock().unwrap();
            if !guard.iter().any(|c| c.id == id) {
                return Err(AppError::InvalidInput(format!("unknown contact id: {id}")));
            }
            guard.retain(|c| c.id != id);
            Ok(())
        }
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

    fn input() -> CreateContactInput {
        CreateContactInput {
            name: "test contact".to_string(),
            national_id: None,
            economic_code: None,
            shenase_melli_legal: None,
            contact_person: None,
            email: None,
            phone: None,
            fax: None,
            address: None,
            city: None,
            province: None,
            postal_code: None,
            contact_type: None,
            currency: None,
            bank_account: None,
            iban: None,
            customer_code: None,
            supplier_code: None,
            credit_limit_minor: None,
            payment_terms: None,
            is_active: None,
            notes: None,
        }
    }

    #[tokio::test]
    async fn create_contact_inserts_valid_contact() {
        let repo = FakeContactRepo::default();
        let contact = create_contact(&repo, input()).await.expect("create");
        assert_eq!(contact.name, "test contact");
        assert_eq!(contact.contact_type, ContactType::Customer);
        assert_eq!(contact.currency, "IRR");
        assert!(contact.id.len() > 0);
        let all = list_contacts(&repo).await.expect("list");
        assert_eq!(all.len(), 1);
    }

    #[tokio::test]
    async fn create_contact_rejects_invalid_input() {
        let repo = FakeContactRepo::default();
        let mut bad = input();
        bad.name = "   ".to_string();
        assert!(create_contact(&repo, bad).await.is_err());
        assert!(list_contacts(&repo).await.expect("list").is_empty());
    }

    #[tokio::test]
    async fn get_contact_returns_none_when_missing() {
        let repo = FakeContactRepo::default();
        assert!(get_contact(&repo, "nope").await.expect("get").is_none());
    }

    #[tokio::test]
    async fn get_contact_returns_inserted() {
        let repo = FakeContactRepo::with(vec![contact("c1")]);
        let got = get_contact(&repo, "c1").await.expect("get").expect("some");
        assert_eq!(got.id, "c1");
    }

    #[tokio::test]
    async fn update_contact_changes_fields() {
        let repo = FakeContactRepo::with(vec![contact("c1")]);
        let upd = UpdateContactInput {
            id: "c1".to_string(),
            name: None,
            national_id: None,
            economic_code: None,
            shenase_melli_legal: None,
            contact_person: None,
            email: None,
            phone: None,
            fax: None,
            address: None,
            city: None,
            province: None,
            postal_code: None,
            contact_type: None,
            currency: None,
            bank_account: None,
            iban: None,
            customer_code: None,
            supplier_code: None,
            credit_limit_minor: None,
            payment_terms: None,
            is_active: None,
            receivable_balance_minor: None,
            payable_balance_minor: None,
            notes: Some("updated notes".to_string()),
        };
        let updated = update_contact(&repo, upd).await.expect("update");
        assert_eq!(updated.notes, "updated notes");
        assert_ne!(updated.updated_at, contact("c1").updated_at);
    }

    #[tokio::test]
    async fn update_contact_unknown_id_errs() {
        let repo = FakeContactRepo::default();
        let upd = UpdateContactInput {
            id: "missing".to_string(),
            name: None,
            national_id: None,
            economic_code: None,
            shenase_melli_legal: None,
            contact_person: None,
            email: None,
            phone: None,
            fax: None,
            address: None,
            city: None,
            province: None,
            postal_code: None,
            contact_type: None,
            currency: None,
            bank_account: None,
            iban: None,
            customer_code: None,
            supplier_code: None,
            credit_limit_minor: None,
            payment_terms: None,
            is_active: None,
            receivable_balance_minor: None,
            payable_balance_minor: None,
            notes: None,
        };
        assert!(update_contact(&repo, upd).await.is_err());
    }

    #[tokio::test]
    async fn delete_contact_removes() {
        let repo = FakeContactRepo::with(vec![contact("c1"), contact("c2")]);
        delete_contact(&repo, "c1").await.expect("delete");
        let all = list_contacts(&repo).await.expect("list");
        assert_eq!(all.len(), 1);
        assert_eq!(all[0].id, "c2");
    }

    #[tokio::test]
    async fn delete_contact_unknown_errs() {
        let repo = FakeContactRepo::default();
        assert!(delete_contact(&repo, "missing").await.is_err());
    }
}
