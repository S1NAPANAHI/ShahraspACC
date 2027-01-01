# AGENTS-ORCHESTRATION.md — Multi-Agent Orchestration Protocol

> Last updated: 2026-12-04 · session S-009 · commit d7fe61d
> Purpose: Define how the Ledger project runs Mode A (parallel worktrees via Agent Manager) and Mode B (sequential subagent delegation), and how the project-manager coordinates them.

---

## 1. Orchestration Modes

### Mode A — Agent Manager (Parallel Worktrees)

**Best for:** Independent features, zero interference, true parallelism.

Topology:

```
Main Tab (Project Manager — main branch)
├─ Agent: project-manager (mode: primary, no worktree)
├─ Owns: docs/ (DECISIONS, LESSONS, MAP, STATE, CONVENTIONS, PROJECT, GAPS, TESTING)
├─ Spawns: one Agent Manager session per feature worktree
├─ Routes: each worktree's Phase 2 plan to human for explicit "go"
├─ Reviews: each worktree's HANDOFF.md
├─ Merges: git merge --no-ff feature/<name> when green
└─ Folds: durable state into docs/STATE.md after each merge

Worktree Tab N (feature/<name>)
├─ Agent: <primary-agent> (mode: primary, one per worktree)
├─ Branch: feat/<name> (branched from master)
├─ Owns: src/ or src-tauri/ (never both), sessions/ (own worktree only)
├─ Delegates: shared subagents (recon, planner, verifier, auditor, handoff) via task tool
├─ Runs: Phases 1-6 independently, gated by PM human "go" at Phase 2
└─ Writes: sessions/HANDOFF.md, then awaits PM merge
```

### Mode B — Subagent Delegation (Sequential Phases, within one worktree)

**Best for:** Single feature, phase gates, single context.

```
Project Manager (main tab)
├─ Phase 1: task → recon-agent → RECON.md
├─ Phase 2: task → planner-agent → Plan (wait for human "go")
├─ Phase 3: task → implementer-agent → Code
├─ Phase 4: task → verifier-agent → Criteria table
├─ Phase 5: task → auditor-agent → Docs updates
├─ Phase 6: task → handoff-agent → HANDOFF.md + STATE.md
└─ Phase 7: Commit + close
```

---

## 2. Agent Types

| Agent             | Mode     | Worktree?              | Can delegate (task)                              | Owns                      |
| ----------------- | -------- | ---------------------- | ------------------------------------------------ | ------------------------- |
| project-manager   | primary  | No (main)              | Yes (all 6 subagents)                            | docs/, main branch, merge |
| backend-engineer  | primary  | Yes (feature/backend)  | Yes (recon, planner, verifier, auditor, handoff) | src-tauri/, sessions/     |
| frontend-engineer | primary  | Yes (feature/frontend) | Yes (recon, planner, verifier, auditor, handoff) | src/, sessions/           |
| recon-agent       | subagent | No                     | No                                               | Phase 1 only              |
| planner-agent     | subagent | No                     | No                                               | Phase 2 only              |
| implementer-agent | subagent | No                     | No                                               | Phase 3 only              |
| verifier-agent    | subagent | No                     | No                                               | Phase 4 only              |
| auditor-agent     | subagent | No                     | No                                               | Phase 5 (docs/ only)      |
| handoff-agent     | subagent | No                     | No                                               | Phase 6 only              |

---

## 3. Cross-Worktree Rules

### 3.1 One file = one worktree

No two agents may edit the same file. Frontend owns `src/`; backend owns `src-tauri/`; PM owns `docs/`. Overlap requires explicit PM arbitration.

### 3.2 Human "go" at every Phase 2 gate

`AGENTS.md` §4 is non-negotiable. The PM posts each worktree's Phase 2 plan to the human. No worktree enters Phase 3 without an explicit "go". The PM cannot waive this.

### 3.3 Durable-doc ownership

The PM is the sole writer to `docs/` (`DECISIONS.md`, `LESSONS.md`, `MAP.md`, `STATE.md`, `CONVENTIONS.md`, `PROJECT.md`, `GAPS.md`, `TESTING.md`, `AGENTS-ORCHESTRATION.md`). Worktree agents write only to `sessions/` and their own code directory (`src/` or `src-tauri/`). Worktree agents may read all docs but never edit them.

### 3.4 Branch strategy

- PM: `master` (no feature branch)
- Frontend: `feat/frontend`
- Backend: `feat/backend`
- Future features: `feat/<short-name>` per `CONVENTIONS.md` §11.

### 3.5 Merge protocol

1. Worktree completes Phases 1-6 → writes `sessions/HANDOFF.md`.
2. PM reviews HANDOFF.md; verifies `npm run verify:full` green (or waived per STATE.md).
3. `git merge --no-ff feature/<name>` into master (preserves history).
4. PM updates `docs/STATE.md`.
5. Worktree deleted via `agent_manager stop`.

### 3.6 Shared subagent delegation

Primary agents delegate recon/planner/verifier/auditor/handoff via the `task` tool within their own worktree session. Subagents are `mode: subagent`, `task: deny` — they cannot spawn further agents.

---

## 4. Communication

### Shared durable state (all agents read)

| File                | Purpose                                    | Writer    |
| ------------------- | ------------------------------------------ | --------- |
| docs/DECISIONS.md   | Append-only locked decisions               | PM        |
| docs/LESSONS.md     | Append-only corrections                    | PM        |
| docs/MAP.md         | Codebase map (targeted sections)           | PM        |
| docs/STATE.md       | Current project state (overwrite at close) | PM        |
| docs/CONVENTIONS.md | Coding standards                           | PM (rare) |
| docs/PROJECT.md     | Goals, non-goals, constraints              | PM (rare) |
| docs/GAPS.md        | Gap analysis protocol                      | PM (rare) |
| docs/TESTING.md     | Test map, commands                         | PM        |

### Per-worktree state (isolated)

| File                | Purpose                                  |
| ------------------- | ---------------------------------------- |
| sessions/SESSION.md | Worktree objective + acceptance criteria |
| sessions/RECON.md   | Worktree findings + gap analysis         |
| sessions/HANDOFF.md | Worktree closure                         |

### Cross-agent notes

Leave in HANDOFF.md under "For [Agent Name]" with API contracts, type definitions, and handoff data.

---

## 5. Anti-Patterns to Avoid

| Anti-Pattern                 | Problem         | Fix                       |
| ---------------------------- | --------------- | ------------------------- |
| Two agents editing same file | Merge conflicts | One file = one worktree   |
| Agent skips phase gate       | Broken workflow | PM enforces human "go"    |
| No HANDOFF.md                | Lost context    | Mandatory at phase end    |
| Decisions only in chat       | Lost on handoff | Append to DECISIONS.md    |
| Worktree agent edits docs/   | Doc conflicts   | PM owns docs/ exclusively |
| Context > 60%                | Quality drops   | Handoff → new session     |

---

## 6. Change Log

| Date       | Session | Change                                           |
| ---------- | ------- | ------------------------------------------------ |
| 2026-12-04 | S-009   | Initial orchestration protocol (Mode A + Mode B) |
