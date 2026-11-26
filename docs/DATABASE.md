# Database: ipa_membership

Source of truth: `server/src/db/migrations/001_init.sql`.

| Table | Purpose |
|---|---|
| admin_users | Admin logins |
| applications | One row per submitted form |
| application_files | Photo and signature metadata. Bytes live in storage |
| user_sessions | Login sessions (connect-pg-simple) |

## Migration runner (`server/scripts/migrate.js`)
- Create `schema_migrations(name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ)`.
- Take an advisory lock. Apply unapplied files in name order.
- 001 has its own BEGIN/COMMIT; strip those two lines. Wrap every file in a transaction together with its schema_migrations row.

## Notes
- Age >= 18 is checked in the service.
- Name search uses ILIKE. This is enough for a small list; add a trigram index only if it gets slow.
