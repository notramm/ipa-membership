# Security and privacy

Not legal advice. A lawyer and a CA must review before launch.

## Data and reason
| Data | Reason | Handling |
|---|---|---|
| PAN | NOT clear. Client must justify or remove (Q3) | AES-256-GCM, random 12-byte IV, application UUID as AAD; HMAC-SHA256 (separate key) for duplicates; last 4 for display |
| DOB, sex | Age rule; identity | staff only |
| Phone, email, address | Contact | staff only |
| Photo, signature | Identity | private bucket |
| Criminal background | Rule 1 | self-declared yes only. No documents, no details |
| Reference person | Vetting | free text, consent warning |
Aadhaar is not on the form. Do not add it. Warn users not to upload ID documents as receipts.
Generate the application UUID in Node before encryption, so it can be used as AAD.

## Auth
- argon2id password hashes, min 12 chars
- express-session + Postgres store; cookie HttpOnly, SameSite=Strict, Secure in production
- New session ID at login; 30 min idle and 8 h absolute limit
- Lock for 15 min after 5 failed logins; also rate limit by IP; same error for any bad login
- Check user is_active and role from DB on each request
- CSRF token on every staff write and on login

## Web
- helmet with a strict CSP; same origin
- Rate limit counters are in memory: they reset on restart and are not shared between instances
- Rate limit public submit (example: 5 per hour per IP; tune it, because mobile users share IPs). Add CAPTCHA before public launch
- JSON and multipart size limits
- Escape output (React default). No dangerouslySetInnerHTML
- Logs: request id, route, status, time. No bodies, cookies or query strings (search text is personal data)
- Do not save form data in localStorage. Warn before leaving the page

## Keys
Losing PAN_ENCRYPTION_KEY means stored PANs cannot be read. Back it up apart from the database. Key rotation needs a key-version column (add in a new migration before production).

## DPDP Act 2023 / Rules 2025
Reported main duties start 13 May 2027 (checked 26 Nov 2026; confirm in the official Gazette, as a shorter timeline was proposed). Other laws apply now. Build for it:
- clear notice: data, purpose, contact person, how to withdraw, complain, correct or erase
- consent record with version and time (in schema)
- retention period and deletion process
- breach response plan and security logs
- no applicants under 18

## Before production
- [ ] HTTPS, trusted proxy setting correct
- [ ] Encrypted, tested backups for database AND bucket
- [ ] Separate non-owner DB role; bucket-only storage key
- [ ] Storage choice reviewed (managed S3 in an Indian region, or a patched self-hosted server with a named owner)
- [ ] MFA for staff
- [ ] Orphan file cleanup, retention job, key-version column
- [ ] CAPTCHA, dependency audit
- [ ] Privacy notice and terms approved in writing
