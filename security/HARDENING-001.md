# security/HARDENING-001.md — Hardening recommendations (S-011)

> Consolidated hardening recommendations from this session's security audit. Additive;
> no source/config edits. Items marked `[src-tauri]` require a backend/PM edit (this agent
> is barred from `src-tauri/`).

---

## 1. Content Security Policy [src-tauri]

**Issue:** `tauri.conf.json` `app.security.csp` is `null` → no explicit CSP; WebView relies on Tauri's default.

**Fix:** Set an explicit strict CSP under `app.security.csp`, then test every view via `tauri dev` DevTools console for CSP violations. Start permissive and tighten.

Suggested starting point (adjust to the frontend stack):

```json
"csp": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; font-src 'self'; base-uri 'self';"
```

Tailor after observing blocked resources. Tauri appends nonces/hashes at compile time (`dangerousDisableAssetCspModification` stays `false`).

**References:** https://v2.tauri.app/security/csp/

## 2. Prototype-pollution hardening [src-tauri]

**Issue:** `freezePrototype` not set (default `false`).

**Fix:** Consider `"freezePrototype": true` in `app.security`. Test that no framework/polyfill extends built-in prototypes before shipping.

## 3. Security headers [src-tauri]

**Fix:** Add `app.security.headers` for defense in depth:

```json
"headers": {
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Embedder-Policy": "require-corp",
  "X-Content-Type-Options": "nosniff"
}
```

**References:** https://v2.tauri.app/security/http-headers/

## 4. Encryption at rest [decision needed]

**Issue:** SQLite file plaintext on disk (open gap, `docs/STATE.md` §6).

**Fix:** Human decision between OS-level (BitLocker, accept documented risk) and app-layer (SQLCipher/SEE; new dependency + `DECISIONS.md` + `D-008` license resolution + key storage via Windows DPAPI). See `security/AUDIT-003-encryption-at-rest.md`.

## 5. Dependency audit cadence [process]

**Fix:** Run `pnpm audit` (frontend) and `cargo audit` (backend) on every change to dependency manifests; record results in `security/AUDIT-001-dependency-scan.md`. No new dependency without approval + `DECISIONS.md` entry (D-006).

## 6. Capability gating [process]

**Fix:** When adding Tauri commands, add matching permissions to `capabilities/ledger.json` (or a new capability file). Never broaden to `fs:`/`shell:` without a `DECISIONS.md` entry. Keep `tauri.conf.json` `app.security.capabilities` explicit as the set grows.

## 7. No secrets [process]

**Fix:** Never commit secrets, `.env`, or generated artifacts (CONVENTIONS §11). No secrets exist in v1 (D-005); revisit if integrations are added (PROJECT §7: none in v1).
