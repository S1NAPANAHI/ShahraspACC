# security/AUDIT-002-capability-gating.md — Tauri v2 capability gating review (S-011)

> Security audit report. Read-only review of `src-tauri/capabilities/ledger.json` and
> `src-tauri/tauri.conf.json`; no `src-tauri/` files edited. Findings are recommendations
> for the backend/PM side (this agent is barred from `src-tauri/`).

---

## 1. Capability file: `src-tauri/capabilities/ledger.json`

```json
{
  "$schema": "https://schema.tauri.app/capability/2",
  "identifier": "ledger-capabilities",
  "description": "Core capabilities for Ledger app",
  "windows": ["main"],
  "permissions": ["core:default", "core:window:default", "core:webview:default"]
}
```

### Assessment

| Check                | Result | Detail                                                                                                                                                                                |
| -------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Least privilege      | PASS   | Only `core:default`, `core:window:default`, `core:webview:default`. No `fs:`, `shell:`, `dialog:`, or `security:` permissions.                                                        |
| Frontend DB access   | PASS   | No `tauri-plugin-sql` / filesystem permission → webview cannot reach SQLite directly (consistent with D-010).                                                                         |
| Window scope         | OK     | Applies to `main` window only; single window exists in `tauri.conf.json`.                                                                                                             |
| Capability auto-load | INFO   | `tauri.conf.json` `app.security.capabilities` is not set, so Tauri loads all files in `capabilities/`. One file today; consider an explicit allowlist as more capabilities are added. |

### Findings

None blocking. The capability surface is minimal and consistent with the layered architecture (Presentation ⇄ Backend via Tauri commands only; no DB or shell access from the webview).

### Recommendation

When adding commands, add matching permissions to `ledger.json` (or a new capability file) and never broaden to `fs:`/`shell:` without a DECISIONS.md entry. Keep the capability list explicit in `tauri.conf.json` `app.security.capabilities` for auditability.

## 2. App security config: `src-tauri/tauri.conf.json`

Relevant block:

```json
"app": {
  "security": {
    "csp": null
  }
}
```

### Assessment

| Check                                  | Result | Detail                                                                                                                                                                                                    |
| -------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Content Security Policy                | FAIL   | `"csp": null` → no explicit CSP. Tauri falls back to its default, which "may change between versions and may not fit your application's needs" (official Tauri docs). XSS surface not explicitly bounded. |
| `dangerousDisableAssetCspModification` | PASS   | Not set (default `false`) → Tauri injects nonce/hash sources into the CSP.                                                                                                                                |
| `freezePrototype`                      | WARN   | Not set (default `false`) → prototype-pollution hardening not enabled.                                                                                                                                    |
| `assetProtocol`                        | PASS   | Disabled (default) → no filesystem exposure via `asset:` protocol (not needed by this app).                                                                                                               |
| IPC pattern                            | OK     | `brownfield` default; acceptable for single-user trusted frontend. Isolation layer available if third-party scripts are ever loaded.                                                                      |

### Findings (require `src-tauri/` edit — hand to PM/backend-engineer)

1. **CSP unset (`null`)**: Set an explicit strict CSP under `app.security.csp` (e.g. `default-src 'self'`, `script-src 'self'`, `style-src 'self' 'unsafe-inline'`, `connect-src 'self'`, `img-src 'self' data:`, `font-src 'self'`). Tailor after testing every view; Tauri appends nonces/hashes at compile time.
2. **`freezePrototype: false`**: Consider `true` for prototype-pollution hardening; test that no framework/polyfill extends built-in prototypes first.

## 3. Decision references

- D-002 (Tauri 2 locked), D-005 (single-user, no auth), D-010 (sqlx in infra; plugin removed), D-006 (prefer existing crates).
- Official Tauri docs: https://v2.tauri.app/security/csp/, https://v2.tauri.app/reference/config/, https://v2.tauri.app/security/http-headers/
