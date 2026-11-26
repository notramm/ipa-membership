# Build phases (one at a time)

- [ ] **0 Setup** — workspaces, env validation, migrate + storage:init scripts, /health, lint, test runner.
  Gate: native Postgres and storage reachable, migration runs on empty DB, a put/get/delete works on storage.
- [ ] **1 Shared rules** — Zod schema, constants, terms.js, orgConfig.js, unit tests.
  Gate: human compares terms.js with the photos.
- [ ] **2 Submission API** — upload checks, PAN crypto, idempotency, transaction.
  Gate: API tests for submit pass.
- [ ] **3 Public form** — 3 steps, review, success, terms, privacy placeholder.
  Gate: e2e submit passes at 360px.
- [ ] **4 Staff auth** — seed script, sessions, CSRF, roles, lockout.
  Gate: auth tests pass.
- [ ] **5 Staff panel** — list, detail, files, payment, workflow, refunds, PAN reveal, print.
  Gate: full e2e passes.
- [ ] **6 Hardening** — run the SKILL.md "done" list and write a gap report against "Before production" in SECURITY_PRIVACY.md.
  This phase does not make the app production ready by itself.
