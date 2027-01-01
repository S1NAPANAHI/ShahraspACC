//! Currency registry: ISO 4217 code → minor-unit exponent.
//!
//! Single source of truth so conversion never hardcodes an exponent (ISO 4217 exponents
//! vary: 0 for JPY/KRW, 2 for EUR/GBP/IRR, 3 for BHD/KWD, 4 for CLF/UYW). The database
//! `currencies` table (migration 003) mirrors this list; this module is the pure,
//! dependency-free lookup used by the domain and application layers.

/// Exponent used when a currency code is not recognised (the most common ISO 4217 scale).
pub const DEFAULT_EXPONENT: u32 = 2;

/// Return the minor-unit exponent for an ISO 4217 `code` (case-insensitive).
///
/// Falls back to [`DEFAULT_EXPONENT`] for unknown codes so callers always get a usable
/// scale; add new codes here (and to migration 003) rather than special-casing at call sites.
pub fn exponent_for(code: &str) -> u32 {
    match code.to_ascii_uppercase().as_str() {
        "JPY" | "KRW" | "VND" | "CLP" | "ISK" | "UGX" | "XOF" | "XAF" => 0,
        "BHD" | "IQD" | "JOD" | "KWD" | "LYD" | "OMR" | "TND" => 3,
        "CLF" | "UYW" => 4,
        _ => DEFAULT_EXPONENT,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn zero_exponent_currencies() {
        assert_eq!(exponent_for("JPY"), 0);
        assert_eq!(exponent_for("krw"), 0); // case-insensitive
        assert_eq!(exponent_for("VND"), 0);
    }

    #[test]
    fn three_exponent_currencies() {
        assert_eq!(exponent_for("BHD"), 3);
        assert_eq!(exponent_for("KWD"), 3);
        assert_eq!(exponent_for("OMR"), 3);
    }

    #[test]
    fn four_exponent_currencies() {
        assert_eq!(exponent_for("CLF"), 4);
        assert_eq!(exponent_for("UYW"), 4);
    }

    #[test]
    fn defaults_to_two_for_common_and_unknown() {
        assert_eq!(exponent_for("EUR"), 2);
        assert_eq!(exponent_for("IRR"), 2);
        assert_eq!(exponent_for("XYZ"), 2); // unknown → default
    }
}
