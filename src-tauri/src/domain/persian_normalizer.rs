//! Persian text normalization — pure, dependency-free domain logic.
//!
//! Canonical Persian code points: U+06A9 (ک keheh), U+06CC (ی farsi yeh),
//! U+0647 (ه he). Arabic ك (U+0643), ي (U+064A) and ة (U+0629) are unified to
//! their Persian counterparts. Three digit sets are unified: Persian
//! (U+06F0–U+06F9), Arabic-Indic (U+0660–U+0669), Latin (0–9).
//!
//! ZWNJ (U+200C) is semantically meaningful in Persian and is preserved.
//! ZWSP (U+200B), BOM (U+FEFF) and other zero-width/format controls are stripped.
//!
//! Note on NFKC: the Rust standard library does not expose Unicode normalization.
//! Every code point handled in this domain (Persian/Arabic letters, the three
//! digit sets, ZWSP/ZWNJ/BOM) is NFKC-stable, so NFKC is a no-op here. If full
//! Unicode NFKC is ever required, add the `unicode-normalization` crate.

/// Arabic keheh ك U+0643.
const ARABIC_KAF: char = '\u{0643}';
/// Persian keheh ک U+06A9.
const PERSIAN_KAF: char = '\u{06a9}';
/// Arabic yeh ي U+064A.
const ARABIC_YEH: char = '\u{064a}';
/// Persian/farsi yeh ی U+06CC.
const PERSIAN_YEH: char = '\u{06cc}';
/// Arabic ta marbuta ة U+0629.
const ARABIC_TE_MARBUTA: char = '\u{0629}';
/// Persian he ه U+0647.
const PERSIAN_HE: char = '\u{0647}';

/// Zero-width space U+200B — stripped.
const ZWSP: char = '\u{200b}';
/// Zero-width non-joiner U+200C — preserved (semantically meaningful in Persian).
const ZWNJ: char = '\u{200c}';
/// Byte-order mark U+FEFF — stripped.
const BOM: char = '\u{feff}';

/// First Persian digit U+06F0 (۰).
const PERSIAN_DIGIT_ZERO: u32 = 0x06f0;
/// First Arabic-Indic digit U+0660 (٠).
const ARABIC_INDIC_DIGIT_ZERO: u32 = 0x0660;
/// First Latin digit '0'.
const LATIN_DIGIT_ZERO: u32 = '0' as u32;

/// Return `true` if `ch` is a canonical Persian letter handled by unification
/// (ک U+06A9, ی U+06CC, ه U+0647).
pub fn is_persian_letter(ch: char) -> bool {
    matches!(ch, PERSIAN_KAF | PERSIAN_YEH | PERSIAN_HE)
}

/// Unify Arabic letters to their canonical Persian equivalents.
///
/// Maps ك(U+0643)→ک(U+06A9), ي(U+064A)→ی(U+06CC), ة(U+0629)→ه(U+0647).
/// All other characters are passed through unchanged.
pub fn normalize_letters(text: &str) -> String {
    text.chars().map(unify_letter).collect()
}

fn unify_letter(ch: char) -> char {
    match ch {
        ARABIC_KAF => PERSIAN_KAF,
        ARABIC_YEH => PERSIAN_YEH,
        ARABIC_TE_MARBUTA => PERSIAN_HE,
        _ => ch,
    }
}

/// Unify all three digit scripts to Persian digits U+06F0–U+06F9.
///
/// Persian digits pass through. Arabic-Indic (U+0660–U+0669) and Latin
/// (0–9) digits map to their Persian equivalents.
pub fn normalize_digits_to_persian(text: &str) -> String {
    text.chars().map(digit_to_persian).collect()
}

fn digit_to_persian(ch: char) -> char {
    match ch {
        '\u{0660}'..='\u{0669}' => {
            char::from_u32(ch as u32 + (PERSIAN_DIGIT_ZERO - ARABIC_INDIC_DIGIT_ZERO)).unwrap_or(ch)
        }
        '0'..='9' => {
            char::from_u32(ch as u32 + (PERSIAN_DIGIT_ZERO - LATIN_DIGIT_ZERO)).unwrap_or(ch)
        }
        _ => ch,
    }
}

/// Unify all three digit scripts to Latin digits 0–9.
///
/// Latin digits pass through. Arabic-Indic (U+0660–U+0669) and Persian
/// (U+06F0–U+06F9) digits map to their Latin equivalents.
pub fn normalize_digits_to_latin(text: &str) -> String {
    text.chars().map(digit_to_latin).collect()
}

fn digit_to_latin(ch: char) -> char {
    match ch {
        '\u{0660}'..='\u{0669}' => {
            char::from_u32(ch as u32 - ARABIC_INDIC_DIGIT_ZERO + LATIN_DIGIT_ZERO).unwrap_or(ch)
        }
        '\u{06f0}'..='\u{06f9}' => {
            char::from_u32(ch as u32 - PERSIAN_DIGIT_ZERO + LATIN_DIGIT_ZERO).unwrap_or(ch)
        }
        '0'..='9' => ch,
        _ => ch,
    }
}

/// Strip zero-width format characters while preserving ZWNJ.
///
/// Removes ZWSP (U+200B), BOM (U+FEFF), and other zero-width/format controls.
/// Keeps ZWNJ (U+200C), which is semantically meaningful in Persian.
pub fn strip_format_chars(text: &str) -> String {
    text.chars()
        .filter(|ch| !is_strippable_format(*ch))
        .collect()
}

fn is_strippable_format(ch: char) -> bool {
    // ZWNJ is preserved — it is semantically meaningful in Persian.
    if ch == ZWNJ {
        return false;
    }
    matches!(
        ch,
        ZWSP | BOM | '\u{200d}' | '\u{200e}' | '\u{200f}'
            | '\u{202a}'..='\u{202e}'
            | '\u{206a}'..='\u{206f}'
    )
}

/// Full normalization pipeline.
///
/// Order: NFKC (no-op for this domain's code points — see module docs) →
/// letter unification → digit unification (→ Persian) → strip format chars
/// (ZWSP/BOM/controls; ZWNJ preserved).
pub fn normalize(text: &str) -> String {
    let lettered = normalize_letters(text);
    let digitized = normalize_digits_to_persian(&lettered);
    strip_format_chars(&digitized)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn unifies_arabic_kaf_to_persian() {
        assert_eq!(normalize_letters("كتاب"), "کتاب");
    }

    #[test]
    fn unifies_arabic_yeh_to_persian() {
        assert_eq!(normalize_letters("يک"), "یک");
    }

    #[test]
    fn unifies_te_marbuta_to_he() {
        assert_eq!(normalize_letters("مدرسة"), "مدرسه");
    }

    #[test]
    fn latin_digits_to_persian() {
        assert_eq!(normalize_digits_to_persian("123"), "۱۲۳");
    }

    #[test]
    fn arabic_indic_digits_to_persian() {
        assert_eq!(normalize_digits_to_persian("١٢٣"), "۱۲۳");
    }

    #[test]
    fn persian_digits_pass_through_to_persian() {
        assert_eq!(normalize_digits_to_persian("۱۲۳"), "۱۲۳");
    }

    #[test]
    fn all_digits_to_latin() {
        assert_eq!(normalize_digits_to_latin("۱۲۳"), "123");
        assert_eq!(normalize_digits_to_latin("١٢٣"), "123");
        assert_eq!(normalize_digits_to_latin("123"), "123");
    }

    #[test]
    fn strips_zwsp_and_bom_keeps_zwnj() {
        let input = format!("{}abc{}def{}ghi", ZWSP, BOM, ZWNJ);
        let out = strip_format_chars(&input);
        assert_eq!(out, format!("abcdef{}ghi", ZWNJ));
        assert!(out.contains(ZWNJ));
        assert!(!out.contains(ZWSP));
        assert!(!out.contains(BOM));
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
    fn is_persian_letter_detection() {
        assert!(is_persian_letter(PERSIAN_KAF));
        assert!(is_persian_letter(PERSIAN_YEH));
        assert!(is_persian_letter(PERSIAN_HE));
        assert!(!is_persian_letter(ARABIC_KAF));
        assert!(!is_persian_letter(ARABIC_YEH));
        assert!(!is_persian_letter('a'));
    }

    #[test]
    fn mixed_arabic_persian_digits_normalizes_completely() {
        assert_eq!(normalize("كتاب١٢٣يک"), "کتاب۱۲۳یک");
    }

    #[test]
    fn zwnj_preserved_through_full_pipeline() {
        let with_zwnj = format!("نمی{}نویسید", ZWNJ);
        assert_eq!(normalize(&with_zwnj), with_zwnj);
    }
}
