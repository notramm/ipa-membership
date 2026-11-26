# Build phases (one at a time)

- [x] **0 Setup** — workspaces, env validation, migrate + storage:init scripts, /health, lint, test runner.
  Gate: native Postgres and storage reachable, migration runs on empty DB, a put/get/delete works on storage.
- [x] **1 Shared rules** — Zod schema, constants, terms.js, orgConfig.js, unit tests.
  Gate: human compares terms.js with the photos.
- [x] **2 Submission API** — upload checks, PAN encryption, idempotency, transaction.
  Gate: API tests for submit pass.
- [x] **3 Public form** — 3 steps, review, success, terms, privacy placeholder.
  Gate: e2e submit passes at 360px.
- [ ] **4 Admin** — seed script, login, sessions, CSRF, lockout, name search, detail, images, PAN reveal, print, delete.
  Gate: full e2e passes.
- [ ] **5 Final check** — run the SKILL.md "done" list; report gaps against "Before production".
