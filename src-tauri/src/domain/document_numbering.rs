//! Document numbering domain model and validation.
//!
//! Pure domain logic — no I/O, no DB, no Tauri. Defines the numbering
//! sequence entity, pattern tokens (`{YYYY}`, `{YY}`, `{MM}`, `{DD}`,
//! `{seq}`, `{seq:N}`), reset policies (`never`/`yearly`/`monthly`),
//! period-key derivation from document date, and manual-override format
//! validation. Uniqueness against persisted numbers is enforced at the
//! application layer (requires a repository).

use chrono::NaiveDate;
use serde::{Deserialize, Serialize};

use crate::error::AppError;

/// Allowed reset policies.
pub const RESET_POLICIES: &[&str] = &["never", "yearly", "monthly"];

/// Default zero-padding width for the counter token.
pub const DEFAULT_DIGITS: usize = 5;

/// Default prefix when none is configured.
pub const DEFAULT_PREFIX: &str = "";

/// Period key used when reset policy is `never` (single never-resetting series).
pub const PERIOD_NEVER: &str = "never";

/// A document-numbering sequence, keyed by (document_type, period_key).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DocumentNumberingSequence {
    pub id: String,
    pub document_type: String,
    pub period_key: String,
    pub pattern: String,
    pub last_value: i64,
    pub prefix: String,
    pub digits: usize,
    pub reset_policy: String,
    pub is_active: bool,
    pub manual_override_allowed: bool,
    pub created_at: String,
    pub updated_at: String,
}

/// Configurable number pattern: prefix + template + padding + reset policy.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DocumentNumberPattern {
    pub prefix: String,
    pub pattern_template: Option<String>,
    pub digits: usize,
    pub reset_policy: String,
}

/// Parsed and validated pieces of a pattern template.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct PatternParts {
    pub prefix: String,
    pub pattern_template: Option<String>,
    pub digits: usize,
}

/// Validate that `policy` is one of the allowed reset policies.
pub fn validate_reset_policy(policy: &str) -> Result<(), AppError> {
    if RESET_POLICIES.contains(&policy) {
        Ok(())
    } else {
        Err(AppError::InvalidInput(format!(
            "invalid reset policy {policy:?} (expected one of {RESET_POLICIES:?})"
        )))
    }
}

/// Derive the period key from a document date and reset policy.
///
/// - `never` → `"never"` (single never-resetting series)
/// - `yearly` → `"YYYY"`
/// - `monthly` → `"YYYY-MM"`
///
/// The period is derived from the **document date**, not the save date.
pub fn compute_period_key(date: &str, reset_policy: &str) -> Result<String, AppError> {
    validate_reset_policy(reset_policy)?;
    let d = NaiveDate::parse_from_str(date, "%Y-%m-%d")
        .map_err(|_| AppError::InvalidInput(format!("date must be YYYY-MM-DD, got {date}")))?;
    match reset_policy {
        "never" => Ok(PERIOD_NEVER.to_string()),
        "yearly" => Ok(d.format("%Y").to_string()),
        "monthly" => Ok(d.format("%Y-%m").to_string()),
        _ => unreachable!("reset policy validated above"),
    }
}

/// Split `pattern` into a literal prefix (text before the first `{`) and the
/// template (from the first `{` onward). Returns `None` template when there is
/// no token at all.
fn split_prefix_template(pattern: &str) -> (String, Option<String>) {
    if let Some(pos) = pattern.find('{') {
        let prefix = pattern[..pos].to_string();
        let template = pattern[pos..].to_string();
        (
            prefix,
            if template.is_empty() {
                None
            } else {
                Some(template)
            },
        )
    } else {
        (pattern.to_string(), None)
    }
}

/// Extract the zero-padding width from a `{seq:N}` token, if present.
fn extract_digits(template: Option<&str>) -> Option<usize> {
    let t = template?;
    let start = t.find("{seq:")?;
    let after = &t[start + 5..];
    let end = after.find('}')?;
    after[..end].parse::<usize>().ok()
}

/// Count `{seq}` / `{seq:N}` tokens in a template.
pub(crate) fn count_seq_tokens(template: &str) -> usize {
    let mut count = 0;
    let mut remaining = template;
    while let Some(start) = remaining.find("{seq") {
        let after = &remaining[start + 4..];
        if let Some(rest) = after.strip_prefix('}') {
            count += 1;
            remaining = rest;
        } else if let Some(rest) = after.strip_prefix(':') {
            if let Some(end) = rest.find('}') {
                count += 1;
                remaining = &rest[end + 1..];
            } else {
                break;
            }
        } else {
            break;
        }
    }
    count
}

/// Validate a pattern string: non-empty and exactly one `{seq}` / `{seq:N}`
/// token. Returns the parsed prefix, optional template, and digit width.
pub fn parse_pattern(pattern: &str) -> Result<PatternParts, AppError> {
    if pattern.trim().is_empty() {
        return Err(AppError::InvalidInput("pattern is required".to_string()));
    }
    let trimmed = pattern.trim();
    let (prefix, template) = split_prefix_template(trimmed);
    let digits = extract_digits(template.as_deref()).unwrap_or(DEFAULT_DIGITS);
    let seq_count = count_seq_tokens(template.as_deref().unwrap_or(""));
    if seq_count != 1 {
        return Err(AppError::InvalidInput(format!(
            "pattern must contain exactly one {{seq}} or {{seq:N}} token, found {seq_count}"
        )));
    }
    Ok(PatternParts {
        prefix,
        pattern_template: template,
        digits,
    })
}

/// Extract year/month/day/yy string components from a period key.
///
/// Period keys: `"never"` | `"YYYY"` | `"YYYY-MM"` | `"YYYY-MM-DD"`.
/// Missing components render as zeros.
fn period_parts(period_key: &str) -> (String, String, String, String) {
    let parts: Vec<&str> = period_key.split('-').collect();
    let last_two = |y: &str| -> String {
        if y.len() >= 2 {
            y[y.len() - 2..].to_string()
        } else {
            y.to_string()
        }
    };
    let pad2 = |s: &str| -> String {
        if s.len() == 1 {
            format!("0{s}")
        } else {
            s.to_string()
        }
    };
    match parts.len() {
        1 => {
            if period_key == PERIOD_NEVER {
                (
                    "0000".to_string(),
                    "00".to_string(),
                    "00".to_string(),
                    "00".to_string(),
                )
            } else {
                let y = parts[0];
                (
                    y.to_string(),
                    "00".to_string(),
                    "00".to_string(),
                    last_two(y),
                )
            }
        }
        2 => {
            let y = parts[0];
            let m = pad2(parts[1]);
            (y.to_string(), m, "00".to_string(), last_two(y))
        }
        3 => {
            let y = parts[0];
            let m = pad2(parts[1]);
            let d = pad2(parts[2]);
            (y.to_string(), m, d, last_two(y))
        }
        _ => (
            "0000".to_string(),
            "00".to_string(),
            "00".to_string(),
            "00".to_string(),
        ),
    }
}

/// Substitute a single token (`{token}`) into its rendered value.
fn substitute_token(
    token: &str,
    seq: i64,
    digits: usize,
    year: &str,
    month: &str,
    day: &str,
    yy: &str,
) -> String {
    match token {
        "YYYY" => year.to_string(),
        "YY" => yy.to_string(),
        "MM" => month.to_string(),
        "DD" => day.to_string(),
        "seq" => format!("{:0width$}", seq, width = digits),
        t if t.starts_with("seq:") => {
            let width = t[4..].parse::<usize>().unwrap_or(digits);
            format!("{:0width$}", seq, width = width)
        }
        _ => format!("{{{token}}}"),
    }
}

/// Render a document number from prefix, sequence value, digits, period key,
/// and optional pattern template.
///
/// Tokens `{YYYY}`, `{YY}`, `{MM}`, `{DD}`, `{seq}` and `{seq:N}` are
/// substituted; all other text (including the prefix) is literal.
pub fn render_number(
    prefix: &str,
    seq: i64,
    digits: usize,
    period_key: &str,
    pattern_template: Option<&str>,
) -> String {
    let (year, month, day, yy) = period_parts(period_key);
    let template = pattern_template.unwrap_or("{seq}");
    let mut out = String::with_capacity(prefix.len() + template.len() + 16);
    out.push_str(prefix);
    let mut remaining: &str = template;
    while let Some(start) = remaining.find('{') {
        out.push_str(&remaining[..start]);
        let after = &remaining[start + 1..];
        if let Some(end) = after.find('}') {
            let token = &after[..end];
            out.push_str(&substitute_token(
                token, seq, digits, &year, &month, &day, &yy,
            ));
            remaining = &after[end + 1..];
        } else {
            // no closing brace: literal '{'
            out.push('{');
            remaining = after;
        }
    }
    out.push_str(remaining);
    out
}

/// Validate a manually-supplied document number against a sequence.
///
/// Checks that manual override is enabled, the number starts with the
/// sequence prefix, and it contains a `digits`-wide numeric sequence.
/// Uniqueness against persisted numbers is enforced at the application layer.
pub fn validate_manual_override(
    number: &str,
    sequence: &DocumentNumberingSequence,
) -> Result<(), AppError> {
    if number.trim().is_empty() {
        return Err(AppError::InvalidInput(
            "manual number is required".to_string(),
        ));
    }
    if !sequence.manual_override_allowed {
        return Err(AppError::InvalidInput(
            "manual override is not allowed for this sequence".to_string(),
        ));
    }
    if !number.starts_with(&sequence.prefix) {
        return Err(AppError::InvalidInput(format!(
            "manual number must start with prefix '{}'",
            sequence.prefix
        )));
    }
    let rest = &number[sequence.prefix.len()..];
    let has_valid_seq = rest
        .split(|c: char| !c.is_ascii_digit())
        .any(|run| run.len() == sequence.digits && run.parse::<i64>().is_ok());
    if !has_valid_seq {
        return Err(AppError::InvalidInput(format!(
            "manual number must contain a {}-digit sequence after the prefix",
            sequence.digits
        )));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn seq() -> DocumentNumberingSequence {
        DocumentNumberingSequence {
            id: "s-1".to_string(),
            document_type: "invoice".to_string(),
            period_key: "2026-12".to_string(),
            pattern: "INV-{YYYY}-{seq:06}".to_string(),
            last_value: 7,
            prefix: "INV-".to_string(),
            digits: 6,
            reset_policy: "monthly".to_string(),
            is_active: true,
            manual_override_allowed: true,
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        }
    }

    #[test]
    fn compute_period_key_never() {
        assert_eq!(compute_period_key("2026-12-25", "never").unwrap(), "never");
    }

    #[test]
    fn compute_period_key_yearly() {
        assert_eq!(compute_period_key("2026-12-25", "yearly").unwrap(), "2026");
    }

    #[test]
    fn compute_period_key_monthly() {
        assert_eq!(
            compute_period_key("2026-12-25", "monthly").unwrap(),
            "2026-12"
        );
    }

    #[test]
    fn compute_period_key_year_boundary() {
        assert_eq!(compute_period_key("2026-12-31", "yearly").unwrap(), "2026");
        assert_eq!(compute_period_key("2027-01-01", "yearly").unwrap(), "2027");
    }

    #[test]
    fn compute_period_key_rejects_bad_policy() {
        assert!(compute_period_key("2026-12-25", "daily").is_err());
    }

    #[test]
    fn compute_period_key_rejects_bad_date() {
        assert!(compute_period_key("not-a-date", "yearly").is_err());
        assert!(compute_period_key("2026-13-01", "monthly").is_err());
    }

    #[test]
    fn parse_pattern_accepts_seq_token() {
        let parts = parse_pattern("INV-{YYYY}-{seq:06}").unwrap();
        assert_eq!(parts.prefix, "INV-");
        assert_eq!(parts.pattern_template, Some("{YYYY}-{seq:06}".to_string()));
        assert_eq!(parts.digits, 6);
    }

    #[test]
    fn parse_pattern_accepts_plain_seq() {
        let parts = parse_pattern("{seq}").unwrap();
        assert_eq!(parts.prefix, "");
        assert_eq!(parts.pattern_template, Some("{seq}".to_string()));
        assert_eq!(parts.digits, DEFAULT_DIGITS);
    }

    #[test]
    fn parse_pattern_rejects_empty() {
        assert!(parse_pattern("").is_err());
        assert!(parse_pattern("   ").is_err());
    }

    #[test]
    fn parse_pattern_rejects_no_seq_token() {
        assert!(parse_pattern("INV-2026").is_err());
    }

    #[test]
    fn parse_pattern_rejects_multiple_seq_tokens() {
        assert!(parse_pattern("{seq}-{seq}").is_err());
    }

    #[test]
    fn render_number_monthly_seq() {
        let n = render_number("INV-", 8, 6, "2026-12", Some("{YYYY}-{seq:06}"));
        assert_eq!(n, "INV-2026-000008");
    }

    #[test]
    fn render_number_yearly_two_digit_year() {
        let n = render_number("", 1, 4, "2026", Some("INV/{YY}/{seq}"));
        assert_eq!(n, "INV/26/0001");
    }

    #[test]
    fn render_number_never_uses_zeros() {
        let n = render_number("DOC-", 3, 5, "never", Some("{seq:05}"));
        assert_eq!(n, "DOC-00003");
    }

    #[test]
    fn render_number_literal_text_preserved() {
        let n = render_number("PRE/", 99, 3, "2026-05", Some("{DD}-literal-{MM}"));
        assert_eq!(n, "PRE/00-literal-05");
    }

    #[test]
    fn render_number_default_template() {
        let n = render_number("", 5, 4, "2026-12", None);
        assert_eq!(n, "0005");
    }

    #[test]
    fn validate_manual_override_accepts_valid() {
        let s = seq();
        assert!(validate_manual_override("INV-000042", &s).is_ok());
    }

    #[test]
    fn validate_manual_override_rejects_when_not_allowed() {
        let mut s = seq();
        s.manual_override_allowed = false;
        assert!(validate_manual_override("INV-000042", &s).is_err());
    }

    #[test]
    fn validate_manual_override_rejects_wrong_prefix() {
        let s = seq();
        assert!(validate_manual_override("XYZ-000042", &s).is_err());
    }

    #[test]
    fn validate_manual_override_rejects_wrong_digit_count() {
        let s = seq();
        assert!(validate_manual_override("INV-42", &s).is_err());
    }

    #[test]
    fn validate_manual_override_rejects_empty() {
        let s = seq();
        assert!(validate_manual_override("", &s).is_err());
    }

    #[test]
    fn validate_reset_policy_round_trip() {
        for p in RESET_POLICIES {
            assert!(validate_reset_policy(p).is_ok());
        }
        assert!(validate_reset_policy("daily").is_err());
    }
}
