# security/AUDIT-001-dependency-scan.md — Dependency vulnerability audit (S-011)

> Security audit report. Additive artifact under `security/`; no source or config files edited.
> Dependency audits could not be executed in this session (command execution blocked); this
> file records the method, in-scope dependencies, and findings-to-be. Run the scans once the
> environment is unblocked and record results here.

---

## 1. Method

| Scope           | Command               | Tool                    | Notes                                                                |
| --------------- | --------------------- | ----------------------- | -------------------------------------------------------------------- |
| Frontend (Node) | `pnpm audit`          | pnpm (built-in)         | Audits `package.json` + `pnpm-lock.yaml` dependency tree             |
| Backend (Rust)  | `cargo audit`         | cargo-audit (crates.io) | Audits `Cargo.toml` + `Cargo.lock`; requires `cargo-audit` installed |
| License review  | manual + DECISIONS.md | —                       | D-008 open: no GPL dependency may be added until licensing resolved  |

Both commands are read-only scans and do not modify the project. They are captured by
`scripts/security-dependency-scan.mjs` (repeatable, Node built-ins only).

## 2. In-scope dependencies

Frontend (`package.json`):

Dependencies: `@tailwindcss/vite ^4.3.5`, `@tauri-apps/api ^2.0.0`, `lucide-react ^1.87.0`, `react ^18.2.0`, `react-dom ^18.2.0`, `react-router-dom ^7.18.7`, `tailwindcss ^4.3.5`, `zustand ^5.1.0`

DevDependencies: `@tauri-apps/cli ^2.0.0`, `@testing-library/jest-dom ^6`, `@testing-library/react ^16.3.3`, `@types/react ^18.2.0`, `@types/react-dom ^18.2.0`, `@vitejs/plugin-react ^4.2.0`, `eslint ^8.55.0`, `eslint-plugin-react-hooks ^4.6.0`, `eslint-plugin-react-refresh ^0.4.0`, `jsdom ^31.0.1`, `prettier ^3.1.0`, `typescript ^5.3.0`, `vite ^5.0.0`, `vitest ^2`

Backend (`src-tauri/Cargo.toml`):

`tauri 2.0`, `tauri-build 2.0`, `serde 1.0 (derive)`, `serde_json 1.0`, `thiserror 1.0`, `sqlx 0.8 (runtime-tokio-rustls, sqlite, chrono, uuid, migrate)`, `tokio 1.0 (full)`, `chrono 0.4 (serde)`, `uuid 1.0 (v4, serde)`

No accounting-engine crate is currently used (D-008 keeps `rustledger` GPL-3.0 blocked; `doubleentry` MIT/Apache is the vetted alternative per `docs/MAP.md`).

## 3. Findings

| #   | Dependency                | Finding                                                                         | Severity | Evidence / source                                  |
| --- | ------------------------- | ------------------------------------------------------------------------------- | -------- | -------------------------------------------------- |
| 1   | All (frontend)            | `pnpm audit` not executed — command execution blocked in this env               | medium   | `npm run verify:full` / `pnpm audit` could not run |
| 2   | All (backend)             | `cargo audit` not executed — command execution blocked in this env              | medium   | `cargo audit` / `cargo` could not run              |
| 3   | `rustledger` (candidate)  | Not added; GPL-3.0 conflicts with unresolved product license (`D-008` proposed) | info     | `docs/DECISIONS.md` D-008                          |
| 4   | `doubleentry` (candidate) | Vetted MIT/Apache; not yet added                                                | info     | `docs/MAP.md` Existing resources                   |

**Result:** No confirmed vulnerabilities (scans not runnable). No new vulnerabilities introduced this session (no dependencies added).

## 4. Recommendations

1. Run `pnpm audit` and `cargo audit` in an unblocked environment; record output here and fix any `high`/`critical` advisories before merge.
2. Pin all dependencies (Cargo.lock + pnpm-lock.yaml committed — already the case per CONVENTIONS §12).
3. Before adding any dependency: search crates.io/npm, record in `RECON.md` § Web Research Performed (R1), add `DECISIONS.md` entry (D-006).
4. Resolve `D-008` licensing before considering `rustledger` or any GPL crate.

## 5. How to re-run

```
pnpm audit
cd src-tauri && cargo audit && cd ..
```

Or via tooling: `node scripts/security-dependency-scan.mjs`.
