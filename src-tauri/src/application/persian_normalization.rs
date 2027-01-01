//! Persian normalization use cases — thin wrappers over the pure domain module.
//!
//! No orchestration beyond delegating to the domain functions, so the domain
//! stays dependency-free and I/O-free.

use crate::domain::persian_normalizer;

/// Full Persian normalization pipeline.
pub fn normalize(text: &str) -> String {
    persian_normalizer::normalize(text)
}

/// Letter unification only (Arabic→Persian).
pub fn normalize_letters(text: &str) -> String {
    persian_normalizer::normalize_letters(text)
}

/// Convert all digit scripts to Persian digits.
pub fn normalize_digits_to_persian(text: &str) -> String {
    persian_normalizer::normalize_digits_to_persian(text)
}

/// Convert all digit scripts to Latin digits.
pub fn normalize_digits_to_latin(text: &str) -> String {
    persian_normalizer::normalize_digits_to_latin(text)
}

/// Strip format characters, preserving ZWNJ.
pub fn strip_format_chars(text: &str) -> String {
    persian_normalizer::strip_format_chars(text)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn normalize_unifies_kaf() {
        assert_eq!(normalize("كتاب"), "کتاب");
    }

    #[test]
    fn normalize_unifies_yeh() {
        assert_eq!(normalize("يک"), "یک");
    }

    #[test]
    fn normalize_digits_to_persian_from_latin() {
        assert_eq!(normalize_digits_to_persian("123"), "۱۲۳");
    }

    #[test]
    fn normalize_digits_to_persian_from_arabic_indic() {
        assert_eq!(normalize_digits_to_persian("١٢٣"), "۱۲۳");
    }

    #[test]
    fn normalize_digits_to_latin_from_persian() {
        assert_eq!(normalize_digits_to_latin("۱۲۳"), "123");
    }

    #[test]
    fn normalize_digits_to_latin_from_arabic_indic() {
        assert_eq!(normalize_digits_to_latin("١٢٣"), "123");
    }

    #[test]
    fn strip_format_chars_removes_zwsp_and_bom_keeps_zwnj() {
        let input = format!("a{}b{}c{}d", '\u{200b}', '\u{feff}', '\u{200c}');
        let out = strip_format_chars(&input);
        assert_eq!(out, format!("abc{}d", '\u{200c}'));
        assert!(!out.contains('\u{200b}'));
        assert!(!out.contains('\u{feff}'));
        assert!(out.contains('\u{200c}'));
    }

    #[test]
    fn empty_string_is_noop() {
        assert_eq!(normalize(""), "");
        assert_eq!(normalize_letters(""), "");
        assert_eq!(normalize_digits_to_persian(""), "");
        assert_eq!(normalize_digits_to_latin(""), "");
        assert_eq!(strip_format_chars(""), "");
    }

    #[test]
    fn already_normalized_text_is_noop() {
        let already = "کتاب ۱۲۳";
        assert_eq!(normalize(already), already);
        assert_eq!(normalize_letters(already), already);
        assert_eq!(normalize_digits_to_persian(already), already);
        assert_eq!(strip_format_chars(already), already);
    }

    #[test]
    fn mixed_arabic_persian_digits_normalizes_completely() {
        assert_eq!(normalize("كتاب١٢٣يک"), "کتاب۱۲۳یک");
    }
}
