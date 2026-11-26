# Database: ipa_membership

Source of truth: `server/src/db/migrations/001_init.sql`.

| Table | Purpose |
|---|---|
| staff_users | ADMIN, SECRETARY, CHAIRMAN logins |
| applications | One row per submitted form |
| application_files | Photo, signature, receipt metadata. Bytes live in storage |
| payments | One fee record per application, INR only |
| audit_log | Append-only history |
| user_sessions | Login sessions (connect-pg-simple) |

## Migration runner (`server/scripts/migrate.js`)
- Create `schema_migrations(name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ)`.
- Take an advisory lock. Apply unapplied files in name order.
- 001 has its own BEGIN/COMMIT. Write later files without them; the runner wraps each in a transaction together with its schema_migrations row. For 001, strip the two lines before running so it is wrapped the same way.

## Notes
- Age >= 18 is checked in the service (it depends on today's date).
- A live PAN can be used once. Applications without PAN need a manual duplicate check; show staff a warning when email or phone matches.
- The audit trigger blocks UPDATE and DELETE, but the table owner can disable it. In production, run the app as a non-owner role without those rights.
- Erasure requests: because of foreign keys, anonymise the application row and delete its files. Keep payment and audit rows. Do not put personal data in audit notes. Retention period: OPEN_QUESTIONS.md.
