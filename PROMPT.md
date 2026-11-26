# Prompts for Claude Code
Open Claude Code in this folder. Paste one prompt at a time. Review and commit after each phase.

## 1. Kickoff (use plan mode)
```
Build the IPA membership web app described in this repo.

First read CLAUDE.md, every file in docs/, the three photos in docs/reference/,
server/src/db/migrations/001_init.sql and .claude/skills/ipa-membership/SKILL.md.

Do not write code yet. Reply with:
1. A short summary of what you will build.
2. Any conflict, gap or risk in the docs, including differences from the photos.
3. Your plan for Phase 0 in docs/TASKS.md, with the files you will create.
Then wait for my approval.
```

## 2. Run a phase (repeat, change N)
```
Do Phase N from docs/TASKS.md only. Follow CLAUDE.md and use the ipa-membership skill.
Write tests with the code. Run lint and tests and show the real output.
Do not start the next phase. End with: files changed, how I test it by hand,
what is not done, and any decision you made that the docs did not cover.
Tick the phase only if its gate passed. If a gate needs me, leave it open and say so.
```

## 3. Review (new session after Phases 2, 5 and 6)
```
Act as a strict reviewer. Do not edit code.
Check the code against CLAUDE.md, docs/SECURITY_PRIVACY.md and docs/API.md.
Try to break: uploads, idempotency, role checks, CSRF, status races, refunds, PAN leaks in logs.
List findings by severity with file, line and a way to reproduce. Say what you could not verify.
```

## 4. Bug fix
```
Bug: <what happened> / Expected: <what should happen> / Steps: <steps> / Error: <paste, no real personal data>
Find the root cause first and explain it. Add a failing test, then fix it. Do not change unrelated code.
```
