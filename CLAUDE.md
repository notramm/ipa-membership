# CLAUDE.md — IPA Membership

Web version of the Indian Press Association 3-page paper membership form. It works like a Google Form: people submit data; a logged-in admin searches by applicant name and views it. Nothing more. Do not add approval, status, payment or role features.

## Stack (do not change without asking)
- JavaScript only (ES modules). No TypeScript.
- client: React + Vite, React Router, React Hook Form, plain CSS Modules
- server: Node 24, Express 5, `pg` with parameterized SQL (no ORM)
- shared: Zod schemas used by BOTH client and server
- DB: PostgreSQL 16, database `ipa_membership`
- Files: S3 API via `@aws-sdk/client-s3`. Local server: SILO (MinIO fork)
- Tests: Vitest, Supertest, Playwright
- **No Docker. No Redis.** Postgres and storage run natively. Sessions live in Postgres; rate limits use in-memory store (one server instance only). Do not add Dockerfiles, compose files or Redis.

## Read before coding
| Task | File |
|---|---|
| Scope | docs/PRD.md |
| Any form field | docs/FORM_FIELDS.md |
| Layers, folders | docs/ARCHITECTURE.md |
| Tables | docs/DATABASE.md + server/src/db/migrations/ |
| Endpoints | docs/API.md |
| PII, auth, uploads | docs/SECURITY_PRIVACY.md |
| Screens | docs/UI.md |
| Tests | docs/TESTING.md |
| Order of work | docs/TASKS.md |
| Undecided items | docs/OPEN_QUESTIONS.md |

The paper form photos are in docs/reference/.

## Commands (create these in Phase 0)
- PostgreSQL service and SILO storage must already be running (see README.md)
- `npm run db:migrate` — apply new SQL migrations
- `npm run storage:init` — create the private bucket
- `npm run seed:admin` — create an admin user (prompts for password)
- `npm run dev` — client :5173, API :4000
- `npm test` / `npm run test:e2e` / `npm run lint`

## Hard rules
1. Server validates everything. Client validation is only for user comfort.
2. SQL uses `$1` parameters. Never build SQL from input strings.
3. PAN: optional. Encrypt before saving; never log it; show masked. Admin reveals it with a button; log admin id and application id only.
4. Bucket is private. No public or presigned URLs. Stream files through admin-only API routes.
5. All admin routes need email + password login. A name search is never a form of access control.
6. Never log request bodies, cookies, passwords, PAN, or file contents.
7. Fees, foreign fee, terms and refund rule are display text only. No payment fields or logic.
8. Never edit an applied migration. Add a new one.
9. No secrets in code or git. Never read or print `.env`.
10. Do not invent organisation details or change the printed legal text. Unknown header values show a visible placeholder.
11. No real personal data in tests, seeds, logs, or screenshots.

## Code style
- Layers: route -> controller -> service -> repository. SQL only in repositories.
- Small files, named exports, async/await, one central error handler.
- Timestamps in TIMESTAMPTZ; show in Asia/Kolkata.
- `date_of_birth` stays a `YYYY-MM-DD` string. Do not convert to JS Date for storage (set the pg DATE type parser).

## Working method
- One phase from docs/TASKS.md at a time. State a short plan first.
- Install the latest stable compatible versions with npm, commit the lockfile. Do not guess version numbers.
- A phase is done only when tests and lint pass. Show the real command output.
- If docs conflict or a decision is missing, stop and ask.
