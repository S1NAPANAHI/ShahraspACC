# SETUP.md — Instantiating the Kit

> Read this once, top to bottom, before you copy the files anywhere. It is short.
>
> **Time budget:** ~45 min for a new empty project, ~90 min to retrofit an existing
> codebase. The retrofit is longer because the initialization session has to read more
> code to draft the initial map.
>
> **Do not skip:** § 4 (fill `PROJECT.md` first), § 6 (initialization session), § 7
> (your review of the drafts). These are the steps that make the workflow actually
> useful. Everything else can be tweaked later.

---

## 1. What you are setting up

This kit is 16 files in three layers.

```
<repo root>
├── WORKFLOW.md              master doc — the lifecycle, phases, gates
├── AGENTS.md                operating contract — what the agent MUST do each session
├── llms.txt                 router — "if you need X, read Y"
├── PROMPTS.md               verbatim kickoff prompts per phase
├── SETUP.md                 this file
│
├── docs/                    durable layer — slowly-changing project truth
│   ├── PROJECT.md           goals, non-goals, constraints
│   ├── MAP.md               codebase mind map (L0–L5)
│   ├── DECISIONS.md         append-only locked decisions
│   ├── LESSONS.md           append-only corrections log
│   ├── STATE.md             rolling current-state snapshot
│   ├── CONVENTIONS.md       how we write code here
│   ├── TESTING.md           test map, commands, verification
│   └── GLOSSARY.md          domain vocabulary + field mapping
│
└── sessions/                per-session layer — regenerated each session
    ├── SESSION.md           this session's packet
    ├── RECON.md             recon report
    └── HANDOFF.md           handoff to the next session
```

Every file has a template in it. Every template has an "Example (delete at setup)"
section, or a live sample entry, that you delete once you have filled in your real
values. **Do not leave example content in your repository** — it will confuse the
agent, and it will confuse you in three months.

---

## 2. Prerequisites

Before you start, make sure:

- [ ] **The repo is under git**, with a clean working tree. The workflow relies on
      commits at phase boundaries as rollback points.
- [ ] **You know the verify command.** The one command that proves the code is not
      broken. `npm test && npm run build`, `make verify`, whatever it is. If you don't
      know it yet, you cannot start — the workflow gates on it.
- [ ] **You know the entry point.** Where does the app start? `src/index.ts`,
      `src/app/layout.tsx`, `manage.py runserver`, whatever it is.
- [ ] **You know the non-goals.** Three to five things the project explicitly will not
      do. If you cannot name them, the agent will fill the gap by building them.
- [ ] **You have ~45–90 uninterrupted minutes.** Setup is not the place for a quick
      pass — the time you spend here saves multiple sessions later.

If any of these is missing, resolve it first. The workflow needs them.

---

## 3. Copy the files

```bash
# From the kit directory
cp WORKFLOW.md AGENTS.md llms.txt PROMPTS.md SETUP.md <repo>/
mkdir -p <repo>/docs <repo>/sessions
cp docs/*.md <repo>/docs/
cp sessions/*.md <repo>/sessions/
```

Then:

```bash
cd <repo>
git add .
git commit -m "chore: add agent workflow kit (initial scaffolding)"
```

The commit message is deliberately not session-ID prefixed — it is not part of a
session yet. From the first real session onward, every commit gets the session ID.

---

## 4. Fill in `docs/PROJECT.md` first (human, no agent)

**This step is not delegable.** `PROJECT.md` is where the agent learns what the project
is and what it is not. If you delegate this to the agent, it will infer from code and
get the _reasoning_ wrong — which is precisely the thing you want to encode.

Open `docs/PROJECT.md` and fill in:

| Section                   | What to do                                                                                                                          |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| § 1 One-line description  | Write it in your own words. One sentence.                                                                                           |
| § 2 Mission               | Problem, audience, value. Three bullets.                                                                                            |
| § 3 Non-goals             | **This is the most important section.** Three to five things the project will never do, or will not do in this phase, with reasons. |
| § 4 Users                 | One row per persona. If one persona, say so.                                                                                        |
| § 5 Stack                 | Fill the table. Locked rules stay as written unless you disagree.                                                                   |
| § 6 Entry points          | Real paths. If a path in the template does not exist, replace or delete it.                                                         |
| § 7 External integrations | Real services only. If none, write "None in v1" — do not leave it blank.                                                            |
| § 8 Environments          | Local + (staging/prod if you have them).                                                                                            |
| § 9 Constraints           | Technical, business, legal, team. Fill what applies.                                                                                |
| § 10 Success criteria     | Three to five measurable criteria for v1.                                                                                           |
| § 11 Current phase        | One word/phrase: `MVP build`, `beta hardening`, `v1 launch`, `post-launch iteration`.                                               |
| § 12 Repository layout    | Adjust to real paths.                                                                                                               |
| § 13 Change log           | Leave empty — it fills in over time.                                                                                                |

Then delete any example content still in the file (the sample project is fictional).
Commit.

**Sanity check:** if you cannot name three non-goals, you do not know the project well
enough to start a session. Go back and clarify the project's scope before proceeding.
This sounds harsh. It is the single most reliable predictor of whether the workflow
will help you or haunt you.

---

## 5. Fill in `AGENTS.md` placeholders (human, quick)

Open `AGENTS.md` and replace every `<PLACEHOLDER>`:

| Placeholder      | Value                  |
| ---------------- | ---------------------- |
| `<PROJECT_NAME>` | From `PROJECT.md` § 1  |
| `<STACK>`        | From `PROJECT.md` § 5  |
| `<ENTRY>`        | From `PROJECT.md` § 6  |
| `<VERIFY_CMD>`   | The exact command      |
| `<DEV_CMD>`      | The dev-server command |

Then check every section. Do not delete sections — even ones that feel redundant.
`AGENTS.md` is short on purpose; every line is load-bearing.

Commit.

---

## 6. Run the initialization session (agent, one time)

This is the **one exception** to "no code before Phase 3." The initialization session
produces **docs only**, and ends with a review list — not an implementation.

Use the bootstrap prompt in `PROMPTS.md` § 0. The agent will:

1. Read `AGENTS.md` § 1 read order (which will fail because most of `docs/` is
   placeholder — that is expected and fine).
2. Read `docs/PROJECT.md` (now filled).
3. Explore the repository enough to draft:
   - `docs/MAP.md` L0 and L1
   - `docs/CONVENTIONS.md` (inferred from configs, marked `[inferred]`)
   - `docs/TESTING.md` § 1, 2, 4 (from `package.json` / test files)
   - `docs/GLOSSARY.md` § 3 (domain nouns visible in code)
4. Stop and produce a numbered list of every claim it needs you to confirm.

The agent **must not** write application code, edit source files, or add dependencies.
If it does, revert and use the corrective prompt in `PROMPTS.md` § 9.1.

### The initialization-session checkpoint

When the agent finishes, it will hand you a numbered list of claims. **Review every
one.** This is where you catch the errors that would otherwise propagate silently for
weeks.

- If a claim is correct, confirm it.
- If a claim is wrong, correct it in chat — but also correct the file directly. The
  point of this step is to make the _file_ right, not just to confirm in chat.
- If a claim is uncertain, say so. The agent will mark it `TODO: verify` in the file
  and it becomes an open question for the first real session.

Then commit:

```bash
git add docs/
git commit -m "docs: initialize project docs (post-init review)"
```

Again, no session ID — this is still setup, not a session.

---

## 7. Fill in the remaining `docs/` files (human + agent)

Some sections cannot be drafted from code — they encode _you_. Fill these yourself,
then have the agent review.

### 7.1 `docs/DECISIONS.md`

- Delete the sample entries (D-001 through D-007) **unless** they match decisions you
  have actually made.
- Add the **three to five decisions you have already made** that the agent must not
  relitigate. Typical first entries:
  - Auth model (cookie sessions vs JWT vs OAuth)
  - Database + data layer
  - Framework / routing convention
  - Deployment target
  - **Any decision you made after a long argument you do not want to have again**

These do not have to be perfect. They have to be honest. Every entry is a place you
are pre-emptively ending a future negotiation with the agent.

### 7.2 `docs/LESSONS.md`

- Delete the sample entries (L-001 through L-010) unless they match mistakes you have
  actually seen in this project or in your previous projects.
- Add **two or three** lessons from your past experience. Every developer has a
  "never again" list. This is where you write it down.
- If you are starting a brand-new project with no history, this file starts empty.
  That is fine. It fills in as the workflow catches mistakes.

### 7.3 `docs/CONVENTIONS.md`

- Review the `[inferred]` entries the agent made in step 6.
- Confirm, correct, or delete each one. A convention is only a convention if you
  actually enforce it.
- Fill the "Definition of Done (per change)" section (§ 15) with real values.

### 7.4 `docs/TESTING.md`

- Fill § 1 with your exact verify command, in a runnable code block.
- Fill § 4 with your exact local-setup commands. If setup is more than three commands,
  write a `scripts/setup.sh` and reference it.
- Fill § 5 (fixtures) only if your test suite has fixtures. If it doesn't, write "N/A —
  tests create their own data" and move on.

### 7.5 `docs/GLOSSARY.md`

- Review § 3 (canonical words). The agent inferred them from code; confirm or correct.
- Fill § 4 (field mapping) for the 3–5 most-used concepts. Leave the rest as
  placeholders — they fill in as sessions touch those areas.
- Fill § 6 (deprecated terms) if you have renamed anything. If not, leave the sample
  rows as a reminder of the format, or delete them.

### 7.6 `docs/STATE.md`

- Fill § 1 (where we are), § 2 (health), § 3 (last known good). Be honest about
  Yellow and Red — that is the whole point.
- Delete the sample content.

### 7.7 `docs/MAP.md`

- Review the agent's L0 and L1. Correct paths, delete non-existent rows.
- Fill L5 (blast radius) with the **three to five files you would tell a new hire not
  to touch on their first day**. That is your blast-radius list.
- L2 (flows), L3 (data model), L4 (test map) can stay as templates until a session
  touches them. Add a `TODO: fill when first touched` note if you want.

Commit:

```bash
git add docs/
git commit -m "docs: fill remaining durable docs (post-init manual pass)"
```

---

## 8. Write the first `sessions/SESSION.md` (human)

Now write the first real session. It should be **small on purpose** — the point of the
first session is not to build the feature, it is to test the workflow on a real task
and learn where your templates need adjusting.

Recommended first session: **something you already know how to do**, so you can judge
whether the agent's recon and plan match your expectations.

Open `sessions/SESSION.md` and fill every section:

- **Header:** session ID `S-001`, date, your name, baseline commit = current `HEAD`.
- **§ 1 Objective:** one sentence, observable.
- **§ 2 Scope:** the smallest thing that achieves the objective. Three in-scope bullets
  maximum. Two or three out-of-scope bullets.
- **§ 3 Context files:** 3–5 files, ordered by importance.
- **§ 4 Acceptance criteria:** 2–4 testable criteria.
- **§ 5 Risks:** from `MAP.md` § L5 and `TESTING.md` § 8.
- **§ 7 Open questions:** anything you are unsure about yourself.
- **§ 8 Definition of Done:** leave the standard checklist.
- **§ 9 Phase checklist:** leave all unticked.
- **§ 10 Rollback plan:** baseline = `HEAD`; rollback = `git reset --hard <hash>`; no
  data changes.

Commit:

```bash
git add sessions/SESSION.md
git commit -m "S-001: session packet"
```

Note: **this is the first session-ID-prefixed commit.** Everything before this was
setup. Everything after this is inside the workflow.

---

## 9. Run the first session

Use the prompts in `PROMPTS.md`, in order:

1. **Phase 1 kickoff** → wait for `RECON.md` + self-check
2. **Phase 2** → wait for a plan
3. **Phase 3** → after you say "go"
4. **Phase 4** → wait for the criteria table
5. **Phase 5** → wait for the diff summary
6. **Phase 6** → wait for `HANDOFF.md` + `STATE.md` + § 8
7. **Phase 7** → decide the next session, then close

The first session **will** feel slow. That is expected. It is slower than a cold prompt
because it is doing the work the cold prompt skipped. The second session will be
faster. The fifth will be faster still.

**Do not shorten the first session** to compensate. Shortening it now means re-learning
the same lesson in session four with higher stakes.

---

## 10. After the first session — the tuning pass

The first session is a test of the workflow itself. After you close it, spend 15 minutes
on a deliberate review:

- [ ] **Which section of `RECON.md` did the agent do badly?** If it kept guessing,
      tighten § 6 (open questions). If its blast radius was vague, tighten `MAP.md` L5.
- [ ] **Which section of `HANDOFF.md` was thin?** If the deferred list was empty but
      the session had loose ends, the agent is hiding them. Add an example to the
      template.
- [ ] **Which prompt did the agent push back on?** If it tried to skip recon, the
      prompt is fine — use the corrective prompt next time. If it followed the prompt
      but did the wrong thing, the prompt needs a tweak. Edit `PROMPTS.md`.
- [ ] **Which template field was never filled?** Delete it. Every field that stays
      empty across three sessions is dead weight.
- [ ] **Which rule was never enforced?** Either enforce it (add a mechanical check) or
      delete it from `AGENTS.md`. Unenforced rules train the agent that rules are
      optional.

Commit the tuning pass:

```bash
git add .
git commit -m "S-001: workflow tuning after first session"
```

Then move to `S-002`. Each session should be faster and more useful than the last. If
they are not, the tuning pass was not honest.

---

## 11. Retrofitting an existing codebase

The workflow above is designed for "the kit is new and the codebase may or may not be
new." If your codebase already has 20k lines and six months of history, adjust § 6–7:

- **The initialization session is longer.** The agent has more to read. Consider
  splitting it into two: first `MAP.md` L0/L1, then `CONVENTIONS.md` + `TESTING.md` +
  `GLOSSARY.md` § 3.
- **`MAP.md` L2–L5 may take multiple sessions to fill.** That is fine. Add
  `TODO: fill when first touched` to sections you haven't filled. The agent fills them
  in during audit as it touches each area.
- **`DECISIONS.md` will be dominated by decisions you already made six months ago.**
  Do not try to reconstruct the full history. Add the decisions that are still
  load-bearing today — the ones the agent must not relitigate. The others can wait
  until they come up.
- **`LESSONS.md` starts full.** This is the one place retrofit is faster than greenfield:
  your team already has a "never again" list. Write it down.
- **The first real session should be a small bug fix**, not a feature. You are testing
  the workflow's ability to orient in a codebase the agent has never seen, with the
  documentation you have just written. A bug fix is the cheapest test.

---

## 12. Common setup mistakes

Each of these is a mistake I have seen (or made) while setting this up. They all look
small. They all cost days.

| Mistake                                      | Why it's a problem                                                               | Fix                                                                    |
| -------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Skipping § 4 (`PROJECT.md` non-goals)        | Agent builds things you don't want. You spend sessions removing them.            | Write three non-goals before the first session.                        |
| Leaving example content in templates         | The agent treats the example as a real rule. Confusion compounds.                | Delete every "Example (delete at setup)" block.                        |
| Filling `CONVENTIONS.md` with preferences    | Unenforceable rules are ignored, and the agent generalizes "rules are optional." | Only add rules you can check mechanically or in 10 seconds of review.  |
| Writing `AGENTS.md` in a friendly tone       | Friendliness reads as optional. "Please try to" is not a rule.                   | Use MUST / MUST NOT / NEVER. See how the kit's `AGENTS.md` is written. |
| Skipping the initialization session          | `MAP.md` is empty, recon has nothing to read, the agent guesses.                 | Run it. Even on an existing codebase.                                  |
| Delegating `PROJECT.md` to the agent         | The agent infers the _why_ wrong.                                                | Write it yourself.                                                     |
| Adding a new rule without a mechanical check | The agent follows it once, then drifts.                                          | Every rule has a check. See `LESSONS.md` § 11.                         |
| Not committing at phase boundaries           | You cannot roll back a bad audit without losing a good implementation.           | Three commits per session minimum. `LESSONS.md` L-008.                 |
| Letting the first session be a feature       | The workflow is untested and the stakes are high.                                | First session = a small bug fix.                                       |
| Tuning the workflow after every session      | You thrash. The agent has no stable rules to follow.                             | Tune once after session 1, once after session 5, then quarterly.       |

---

## 13. If something goes wrong

### "The agent doesn't follow the workflow"

Use the corrective prompts in `PROMPTS.md` § 9. Do not retype the kickoff in a softer
tone — that trains the agent that persistence works.

### "The docs are getting stale"

That is what the audit phase is for. If they are still stale after several sessions,
the audit step is not being enforced. Add a mechanical check: `git diff --stat docs/`
must be non-empty when `git diff --stat src/` is non-empty. See `AGENTS.md` § 7.

### "The agent's recon keeps guessing"

The `SESSION.md` § 3 context files are probably too sparse or too broad. If sparse:
list more files. If broad: narrow the session. Recon reflects the packet you wrote; a
guessing recon is a guessing packet.

### "The agent's plan is fine but the implementation is wrong"

That means the plan is too high-level. Add: `Plan must include the function signature
of every function you will add or change.` See `PROMPTS.md` § 3. The specific plan is
much harder to get wrong than the vague plan.

### "The workflow feels like too much overhead"

If sessions are under 30 minutes, the workflow is indeed too much. It is designed for
sessions of 45 minutes to a few hours on non-trivial tasks. For a 5-minute typo fix, you
can skip the workflow — but say so explicitly, and do not let "this one is small" become
the default. The workflow earns its keep on the sessions where you would otherwise lose
3 hours.

### "The agent keeps relitigating decisions"

`DECISIONS.md` is either not being read at session start, or the decision is not
`locked`, or the entry does not have a concrete "do not revisit unless" trigger. Check
all three.

---

## 14. What to do when you want to change the workflow

The kit is not sacred. It is a starting point. But change it **deliberately**, not in
the middle of a session.

- **Change after a session, never during one.** Mid-session changes are usually
  reactions to a specific agent mistake and often over-correct.
- **Change one file at a time.** Change `AGENTS.md` in one commit, `PROMPTS.md` in the
  next. If you change both and the workflow gets worse, you cannot tell which caused
  it.
- **Document the change.** Add a line to the top of the changed file: `> Changed in
S-NNN: <what> — <why>`. If the change is substantive, add a `DECISIONS.md` entry.
- **Test the change.** Use the new version for two sessions before deciding it was an
  improvement. One session is not enough.
- **Re-read `WORKFLOW.md`.** It is the "why" document. If you are changing a rule in
  `AGENTS.md` that contradicts `WORKFLOW.md`, you are either updating the workflow or
  drifting from it. Decide which.

---

## 15. Versioning the kit

If you use this kit across multiple projects (which is the intent), version it.

- **Keep a canonical copy** in a git repo (or a gist, or a private monorepo directory).
- **Tag releases:** `v1.0`, `v1.1`, etc. A project should be able to say "we are on
  kit v1.2."
- **Do not fork per project.** If a project needs a change, propose it upstream. If it
  is truly project-specific, add it to that project's `docs/` — not to `AGENTS.md` or
  `WORKFLOW.md`.
- **When you upgrade a project's kit**, re-read the release notes and check each
  project-specific override. An upgrade that silently overwrites a project's
  `CONVENTIONS.md` will lose real rules.

Version line at the top of `WORKFLOW.md`:

```markdown
> Kit version: v1.0 · see SETUP.md § 15 for upgrade notes
```

Bump it when you change a rule, a template, or a phase. Do not bump it for typo fixes.

---

## 16. The first-session checklist

Print this. Tape it to your monitor. Use it for `S-001` and `S-002`, then you will not
need it.

- [ ] All 16 files are in the repo
- [ ] `docs/PROJECT.md` is filled, including three non-goals
- [ ] `AGENTS.md` has no `<PLACEHOLDER>` left
- [ ] `docs/DECISIONS.md` has three to five real decisions
- [ ] `docs/LESSONS.md` has zero to three real lessons
- [ ] `docs/CONVENTIONS.md` § 15 (DoD) is filled
- [ ] `docs/TESTING.md` § 1 (verify command) is a runnable code block
- [ ] `docs/MAP.md` § L5 has the "do not touch" list
- [ ] `docs/STATE.md` § 2 (health) is honest about Yellow and Red
- [ ] Every "Example (delete at setup)" block is deleted
- [ ] The initialization session has been reviewed and its claims confirmed/corrected
- [ ] `sessions/SESSION.md` is written for `S-001`
- [ ] There is a commit `S-001: session packet`
- [ ] You have ~90 minutes free to run the first session
- [ ] You have read `WORKFLOW.md` § 3 (the eight phases) at least once
- [ ] You have the `PROMPTS.md` tab open

When all boxes are checked, start `S-001` with the Phase 1 prompt.

---

## 17. You're done with setup

If you have followed § 1–§ 9, you are no longer in setup. You are in `S-001` (or later).
From here, `SETUP.md` is a reference, not a guide.

The workflow is now load-bearing. Every file in the kit has a role, every role is
checked by a rule in `AGENTS.md`, and every rule is enforced either mechanically or by
the prompts in `PROMPTS.md`. The system works because none of it is optional.

If you find yourself thinking "I'll skip this one, it's small", that is the signal that
the workflow is working — the friction you are feeling is the friction that prevents the
big failures. Trust it.

If you find yourself thinking "this is genuinely not working, the overhead is not
buying anything", that is the signal to _tune_ — see § 14. Tuning is legitimate.
Skipping is not.

Good luck. See you on the other side of S-001.
