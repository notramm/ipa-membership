# Architecture

Browser (React) -> /api (Express) -> PostgreSQL
                                  -> private S3 bucket (SILO locally)

The browser never talks to storage. In development Vite proxies `/api` to :4000, so there is one origin and no CORS setup.

## Folder structure
```
ipa-membership/
├── CLAUDE.md  PROMPT.md  README.md
├── .claude/
│   ├── settings.json
│   └── skills/ipa-membership/SKILL.md
├── docs/                     specs + reference/ photos
├── .env.example  .gitignore  .nvmrc  package.json
├── shared/
│   ├── package.json
│   └── src/  applicationSchema.js  constants.js  orgConfig.js  terms.js
├── server/
│   ├── package.json
│   ├── scripts/  setup_db.sql  migrate.js  initStorage.js  seedStaff.js
│   ├── src/
│   │   ├── index.js  app.js
│   │   ├── config/env.js            validates env; exit on bad value
│   │   ├── db/  pool.js  tx.js  migrations/001_init.sql
│   │   ├── storage/s3Storage.js     put, getStream, delete (only S3 code)
│   │   ├── routes/  public.routes.js  auth.routes.js  staff.routes.js
│   │   ├── controllers/
│   │   ├── services/  applicationService.js  applicationWorkflow.js
│   │   │              paymentService.js  fileService.js  authService.js
│   │   ├── repositories/
│   │   ├── middleware/  auth.js  csrf.js  rateLimit.js  upload.js  errorHandler.js
│   │   └── utils/  panCrypto.js  logger.js  indiaDate.js
│   └── tests/
├── client/
│   ├── package.json  vite.config.js  index.html
│   └── src/
│       ├── main.jsx  App.jsx
│       ├── api/http.js
│       ├── features/apply/    ApplyPage, steps/, SuccessPage
│       ├── features/staff/    Login, ApplicationList, ApplicationDetail, PrintView
│       ├── features/legal/    Terms, Privacy
│       ├── components/
│       └── styles/
└── e2e/
```

## Submission flow
1. Browser creates one UUID `Idempotency-Key` per form session.
2. Sends one multipart request: `data` (JSON) + files.
3. Server validates data, files, age.
4. request_hash = SHA-256 of canonical data + file hashes. Same key + same hash: return the original sr_no. Same key + different hash: 409.
5. Process and upload images.
6. One DB transaction: application, files, payment, audit_log.
7. If it fails, delete the uploaded objects. A unique violation on idempotency_key (parallel retry) is then handled as step 4.

If the server crashes between steps 5 and 6, orphan objects remain. Before production, add a cleanup script for objects older than 24h with no DB row.

## Why these choices
- `@aws-sdk/client-s3` instead of MinIO-only code: you can move to another S3 service by changing config. Test it again after any move.
- Server upload instead of presigned upload: simpler, and every byte is checked.
- Plain SQL: the schema is small and constraints stay visible.
- S.R. numbers can have gaps (failed inserts use sequence values) and do not restart each year. If the client needs gapless numbers, that is a different design.
