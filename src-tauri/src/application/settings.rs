//! Settings use cases.
//!
//! Orchestrates the `SettingsRepository` port. Business rules live here;
//! commands are thin adapters that call these functions.

use crate::application::ports::SettingsRepository;
use crate::domain::settings::{
    GetSectionSettingsInput, GetSettingInput, Setting, UpsertSettingInput,
};
use crate::error::AppError;
use chrono::Utc;

/// Use case: upsert a setting value for a profile. Validates input, applies
/// `updated_at`, persists via the repository.
pub async fn upsert_setting<R: SettingsRepository>(
    repo: &R,
    input: UpsertSettingInput,
) -> Result<Setting, AppError> {
    input.validate()?;
    let now = Utc::now().to_rfc3339();
    let setting = Setting {
        key: input.key.clone(),
        value: input.value,
        profile_id: input.profile_id.clone(),
        updated_at: now.clone(),
    };
    repo.upsert(&setting.key, &setting.value, &setting.profile_id)
        .await?;
    Ok(setting)
}

/// Use case: fetch a single setting by (key, profile_id).
pub async fn get_setting<R: SettingsRepository>(
    repo: &R,
    input: GetSettingInput,
) -> Result<Option<Setting>, AppError> {
    input.validate()?;
    repo.get(&input.key, &input.profile_id).await
}

/// Use case: list all settings for a profile, optionally filtered by section
/// key-prefix.
pub async fn get_section_settings<R: SettingsRepository>(
    repo: &R,
    input: GetSectionSettingsInput,
) -> Result<Vec<Setting>, AppError> {
    if input.profile_id.trim().is_empty() {
        return Err(AppError::InvalidInput("profile id is required".to_string()));
    }
    repo.list(&input.profile_id, input.section.as_deref()).await
}

#[cfg(test)]
mod tests {
    use super::*;
    #[derive(Default, Clone)]
    struct FakeSettingsRepo {
        settings: std::sync::Arc<std::sync::Mutex<Vec<Setting>>>,
    }

    impl FakeSettingsRepo {
        fn with(settings: Vec<Setting>) -> Self {
            Self {
                settings: std::sync::Arc::new(std::sync::Mutex::new(settings)),
            }
        }
    }

    #[allow(async_fn_in_trait)]
    impl SettingsRepository for FakeSettingsRepo {
        async fn upsert(
            &self,
            key: &str,
            value: &str,
            profile_id: &str,
        ) -> Result<Setting, AppError> {
            let now = Utc::now().to_rfc3339();
            let setting = Setting {
                key: key.to_string(),
                value: value.to_string(),
                profile_id: profile_id.to_string(),
                updated_at: now,
            };
            let mut guard = self.settings.lock().unwrap();
            if let Some(existing) = guard
                .iter_mut()
                .find(|s| s.key == key && s.profile_id == profile_id)
            {
                *existing = setting.clone();
            } else {
                guard.push(setting.clone());
            }
            Ok(setting)
        }

        async fn get(&self, key: &str, profile_id: &str) -> Result<Option<Setting>, AppError> {
            Ok(self
                .settings
                .lock()
                .unwrap()
                .iter()
                .find(|s| s.key == key && s.profile_id == profile_id)
                .cloned())
        }

        async fn list(
            &self,
            profile_id: &str,
            section: Option<&str>,
        ) -> Result<Vec<Setting>, AppError> {
            let guard = self.settings.lock().unwrap();
            let matched: Vec<Setting> = guard
                .iter()
                .filter(|s| s.profile_id == profile_id)
                .filter(|s| match section {
                    Some(prefix) => s.key.starts_with(prefix),
                    None => true,
                })
                .cloned()
                .collect();
            Ok(matched)
        }
    }

    fn setting(key: &str, profile_id: &str) -> Setting {
        Setting {
            key: key.to_string(),
            value: "v1".to_string(),
            profile_id: profile_id.to_string(),
            updated_at: "2026-12-21T00:00:00Z".to_string(),
        }
    }

    fn upsert_input() -> UpsertSettingInput {
        UpsertSettingInput {
            key: "currency-display:canonical".to_string(),
            value: "RIAL".to_string(),
            profile_id: "user-1".to_string(),
        }
    }

    #[tokio::test]
    async fn upsert_setting_inserts_and_returns() {
        let repo = FakeSettingsRepo::default();
        let setting = upsert_setting(&repo, upsert_input()).await.expect("upsert");
        assert_eq!(setting.key, "currency-display:canonical");
        assert_eq!(setting.value, "RIAL");
        assert_eq!(setting.profile_id, "user-1");
        let all = get_section_settings(
            &repo,
            GetSectionSettingsInput {
                profile_id: "user-1".to_string(),
                section: None,
            },
        )
        .await
        .expect("list");
        assert_eq!(all.len(), 1);
    }

    #[tokio::test]
    async fn upsert_setting_rejects_empty_key() {
        let repo = FakeSettingsRepo::default();
        let mut bad = upsert_input();
        bad.key = "   ".to_string();
        assert!(upsert_setting(&repo, bad).await.is_err());
        assert!(get_section_settings(
            &repo,
            GetSectionSettingsInput {
                profile_id: "user-1".to_string(),
                section: None,
            }
        )
        .await
        .expect("list")
        .is_empty());
    }

    #[tokio::test]
    async fn get_setting_returns_none_when_missing() {
        let repo = FakeSettingsRepo::default();
        let got = get_setting(
            &repo,
            GetSettingInput {
                key: "nope".to_string(),
                profile_id: "user-1".to_string(),
            },
        )
        .await
        .expect("get");
        assert!(got.is_none());
    }

    #[tokio::test]
    async fn get_setting_returns_inserted() {
        let repo = FakeSettingsRepo::with(vec![setting("k1", "user-1")]);
        let got = get_setting(
            &repo,
            GetSettingInput {
                key: "k1".to_string(),
                profile_id: "user-1".to_string(),
            },
        )
        .await
        .expect("get")
        .expect("some");
        assert_eq!(got.key, "k1");
    }

    #[tokio::test]
    async fn upsert_setting_updates_existing() {
        let repo = FakeSettingsRepo::with(vec![setting("k1", "user-1")]);
        let input = UpsertSettingInput {
            key: "k1".to_string(),
            value: "v2".to_string(),
            profile_id: "user-1".to_string(),
        };
        let updated = upsert_setting(&repo, input).await.expect("upsert");
        assert_eq!(updated.value, "v2");
        let all = get_section_settings(
            &repo,
            GetSectionSettingsInput {
                profile_id: "user-1".to_string(),
                section: None,
            },
        )
        .await
        .expect("list");
        assert_eq!(all.len(), 1);
        assert_eq!(all[0].value, "v2");
    }

    #[tokio::test]
    async fn get_section_settings_filters_by_prefix() {
        let repo = FakeSettingsRepo::with(vec![
            setting("currency-display:canonical", "user-1"),
            setting("currency-display:symbol", "user-1"),
            setting("fiscal:year_start", "user-1"),
            setting("currency-display:canonical", "user-2"),
        ]);
        let got = get_section_settings(
            &repo,
            GetSectionSettingsInput {
                profile_id: "user-1".to_string(),
                section: Some("currency-display:".to_string()),
            },
        )
        .await
        .expect("list");
        assert_eq!(got.len(), 2);
        assert!(got.iter().all(|s| s.key.starts_with("currency-display:")));
    }

    #[tokio::test]
    async fn get_section_settings_rejects_empty_profile() {
        let repo = FakeSettingsRepo::default();
        assert!(get_section_settings(
            &repo,
            GetSectionSettingsInput {
                profile_id: "".to_string(),
                section: None,
            }
        )
        .await
        .is_err());
    }
}
