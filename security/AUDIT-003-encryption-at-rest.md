# security/AUDIT-003-encryption-at-rest.md — Encryption at rest (open gap, S-011)

> Security audit report. Encryption at rest is an **open gap** per `docs/STATE.md` §6 and
> `docs/GAPS.md` §2.4. This file records research (trigger R4), options, and a
> recommendation. Nothing is implemented; no dependency added.

---

## 1. Current state

- Data store: single-file SQLite (`src-tauri/migrations/`, `sqlx`).
- Encryption at rest: **none**. The SQLite file is plaintext on disk; protection relies only on OS file permissions and (optionally) OS full-disk encryption such as Windows BitLocker.
- Threat model (per D-005 / PROJECT.md): single-user, local-only Windows machine. No auth, no network, no cloud sync.
- `docs/STATE.md` §6 open question: "Encryption at rest? — open gap."
- `docs/GAPS.md` §2.4: "Encryption at rest (open gap unless decided)."

## 2. Research (trigger R4 — Security/auth implementation)

| Source                                   | Date accessed | Key findings                                                                                                                                                |
| ---------------------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Zetetic SQLCipher license (official)     | 2026-12-05    | Community Edition = BSD-style (attribution required, OK for closed-source commercial); Commercial = $999/app/yr; Enterprise FIPS 140-3                      |
| Zetetic SQLCipher (official)             | 2026-12-05    | 256-bit AES full-database encryption fork of SQLite; on-the-fly encryption, tamper detection, memory sanitization                                           |
| SQLite SEE (official, sqlite.org)        | 2026-12-05    | $2000 perpetual source license; AES-256 OFB/CCM/128-CCM; source-only, must compile; drop-in SQLite replacement                                              |
| codenote.net encrypted-SQLite comparison | 2026-08-27    | SQLite has no built-in encryption; compares SQLCipher, SQLite3 Multiple Ciphers (MIT), SEE, @signalapp/sqlcipher (AGPL-3.0); flags Windows support concerns |
| OWASP Desktop App Security Top 10 (DA3)  | 2026-12-05    | Sensitive data exposure: drive-level + application-layer encryption; Windows DPAPI for key protection                                                       |
| OWASP Cryptographic Storage Cheat Sheet  | 2026-12-05    | Key management: no hardcoded keys, DEK/KEK separation, OS secure storage, KDF from user passphrase                                                          |

## 3. Options

| Option                                | Mechanism                             | License                      | Protects against              | Key management                         | Notes                                                                        |
| ------------------------------------- | ------------------------------------- | ---------------------------- | ----------------------------- | -------------------------------------- | ---------------------------------------------------------------------------- |
| A. OS full-disk (BitLocker)           | Volume encryption                     | built-in (Windows)           | Stolen laptop / physical disk | OS (TPM-bound)                         | Simple; does NOT protect against logged-in attacker or a copied DB file      |
| B. SQLCipher (app-layer)              | SQLite page-level AES-256             | BSD (Community) / commercial | File copy, offline analysis   | App must store key (DPAPI recommended) | Adds a Rust dependency (new dep + DECISIONS.md); D-008 license review needed |
| C. SQLite SEE                         | SQLite page-level AES                 | Commercial $2000 perpetual   | File copy, offline analysis   | App must store key                     | Commercial cost; source-only build                                           |
| D. Application-layer field encryption | Encrypt sensitive fields before write | —                            | Field-level exposure          | Key storage problem remains            | Does not encrypt metadata / schema                                           |

## 4. Recommendation

**Record as an open gap; do not implement in this session.**

Rationale:

- No product license is chosen (`D-008` proposed/open) → GPL crates blocked; SQLCipher Community (BSD) is permissible but still a new dependency requiring approval + `DECISIONS.md` (D-006).
- Key management is the hard problem (OWASP): the DB encryption key cannot be stored in the binary or repo; Windows DPAPI is the OS answer but adds design work.
- This agent is barred from `src-tauri/` and may not add dependencies without approval.

**Next step:** Human decides between Option A (accept BitLocker/OS-level, document as accepted risk) and Option B/C (app-layer, then approve dependency + resolve D-008 + design key storage). Record the decision in `DECISIONS.md`.

## 5. Related

- `docs/DECISIONS.md` D-005 (no auth), D-006 (prefer existing crates), D-008 (licensing unresolved).
- `docs/GAPS.md` §2.4 Security; `docs/STATE.md` §6 Open questions.
