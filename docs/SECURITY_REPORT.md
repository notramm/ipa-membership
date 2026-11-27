# Security Audit Report: IPA Membership Portal
**Audit Date**: 27 November 2026  
**Auditor**: Application Security Review  
**Application**: Indian Police Association (IPA) Membership Portal  
**Stack**: React 19, Express 5.0, PostgreSQL 16, S3/SILO Storage, Node.js 24  

---

## 1. Executive Verdicts

| Scope | Verdict | Reason |
| :--- | :---: | :--- |
| **Safe for local fake data** | **YES** | Local authentication, Argon2id hashing, encrypted PAN (AES-256-GCM), private S3 bucket, and input validation with Zod are fully functional. |
| **Safe for real personal data** | **NO** | Multi-Factor Authentication (MFA) is absent for administrators; TLS/HTTPS is not yet configured at the server layer; automated encrypted backup/restore validation is not yet deployed. |
| **Safe for public internet link** | **NO** | Reverse proxy with TLS certificates, automated IP-level DDoS/WAF protection, automated database backups, and CAPTCHA/proof-of-work on public form submission must be active before binding to public interfaces. |

---

## 2. Findings by Severity

### Confirmed Findings

#### [SEC-01] High: Incomplete Token Revocation & Dual Auth Complexity (Resolved)
- **Status**: **RESOLVED**
- **Evidence**: `server/src/middleware/auth.js`, `server/src/services/authService.js`
- **Vulnerability**: The application previously operated dual authentication mechanisms (Bearer JWT and Session cookies) concurrently. JWTs were stored in client `localStorage` (vulnerable to XSS extraction) and could not be revoked on server logout.
- **Fix Applied**: Consolidated auth architecture to pure server-side, database-backed sessions with `HttpOnly`, `SameSite=Strict`, `Secure` (production) cookies named `ipa_session`. Removed all JWT tokens from `localStorage` and request headers. On `/api/v1/auth/logout`, the server actively deletes the session record from PostgreSQL and clears the cookie.
- **OWASP Reference**: OWASP ASVS V3 (Session Management), OWASP Session Management Cheat Sheet.

#### [SEC-02] Medium: Missing Security HTTP Headers & Content Security Policy (Resolved)
- **Status**: **RESOLVED**
- **Evidence**: `server/src/app.js`
- **Vulnerability**: HTTP responses lacked `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options`, and `Referrer-Policy`.
- **Fix Applied**: Installed and integrated `helmet` with a strict Content Security Policy restricting scripts and connects to `'self'`, fonts to Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`), images to `'self'`, `data:`, and `blob:`, and denying `frameAncestors` (`'none'`).
- **OWASP Reference**: OWASP Top 10:2025 A05 (Security Misconfiguration).

#### [SEC-03] Medium: Unrestricted Request Payload and Rate Limiting Gaps (Resolved)
- **Status**: **RESOLVED**
- **Evidence**: `server/src/app.js`
- **Vulnerability**: Express JSON body parser had no explicit limit; public submission endpoint (`POST /api/v1/applications`) and admin login (`POST /api/v1/auth/login`) had no IP-level rate limiting, posing denial-of-service and credential stuffing risks.
- **Fix Applied**: Installed `express-rate-limit`. Configured 15 attempts per 15 minutes on `/api/v1/auth/login` and 25 submissions per hour on `/api/v1/applications`. Constrained `express.json({ limit: '100kb' })`.
- **OWASP Reference**: OWASP Top 10:2025 A04 (Insecure Design) & A07 (Identification and Authentication Failures).

#### [SEC-04] Low: CSRF Coverage on Admin State Changes (Resolved)
- **Status**: **RESOLVED**
- **Evidence**: `server/src/routes/auth.routes.js`, `server/src/routes/admin.routes.js`, `server/src/middleware/csrf.js`
- **Vulnerability**: `POST /api/v1/auth/logout` did not enforce CSRF verification, allowing cross-site logout forgery.
- **Fix Applied**: Enforced `verifyCsrf` on `POST /api/v1/auth/logout`, `POST /api/v1/admin/applications/:id/pan-reveal`, and `DELETE /api/v1/admin/applications/:id`.
- **OWASP Reference**: OWASP Cross-Site Request Forgery (CSRF) Prevention Cheat Sheet.

---

## 3. Route Security & Control Matrix

| Method | Path | Access | Auth Check | CSRF Protected | Rate Limited | Validation |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `GET` | `/health` | Public | None | No (Safe GET) | No | None |
| `GET` | `/api/v1/health` | Public | None | No (Safe GET) | No | None |
| `GET` | `/api/v1/config` | Public | None | No (Safe GET) | No | None |
| `POST` | `/api/v1/applications` | Public | None | No (Multipart) | Yes (25/hr) | Zod schema + Magic Bytes + Sharp |
| `GET` | `/api/v1/auth/csrf` | Public | None | No (Safe GET) | No | None |
| `POST` | `/api/v1/auth/login` | Public | DB Lockout | No (Pre-auth) | Yes (15/15m)| Argon2id + Timing Dummy |
| `POST` | `/api/v1/auth/logout` | Admin | `requireAuth` | **Yes (`verifyCsrf`)** | No | Session exists |
| `GET` | `/api/v1/auth/me` | Admin | `requireAuth` | No (Safe GET) | No | Session check |
| `GET` | `/api/v1/admin/applications` | Admin | `requireAuth` | No (Safe GET) | No | Query sanitization |
| `GET` | `/api/v1/admin/applications/:id` | Admin | `requireAuth` | No (Safe GET) | No | UUID param |
| `GET` | `/api/v1/admin/applications/:id/files/:kind` | Admin | `requireAuth` | No (Safe GET) | No | Kind enum (`PHOTO`/`SIGNATURE`) |
| `POST` | `/api/v1/admin/applications/:id/pan-reveal` | Admin | `requireAuth` | **Yes (`verifyCsrf`)** | No | UUID param + Audit Log |
| `DELETE` | `/api/v1/admin/applications/:id` | Admin | `requireAuth` | **Yes (`verifyCsrf`)** | No | UUID param + Audit Log |

---

## 4. OWASP Top 10:2025 Coverage

- **A01: Broken Access Control**: PASS. Admin endpoints enforce `requireAuth` middleware verifying database user state on each request. React route guards are purely UX; backend rejects unauthorized API calls with 401/403.
- **A02: Cryptographic Failures**: PASS. PAN is encrypted with AES-256-GCM using unique 12-byte IVs, application UUID as AAD, and authentication tags. PAN hash is HMAC-SHA-256. Passwords hashed with Argon2id.
- **A03: Injection**: PASS. All database queries use parameterized SQL (`$1, $2`). Search queries escape wildcard characters (`%`, `_`, `\`).
- **A04: Insecure Design**: PASS. File uploads inspect magic bytes, re-encode images via `sharp`, strip EXIF metadata, and limit dimensions.
- **A05: Security Misconfiguration**: PASS. Helmet enabled with strict CSP, `nosniff`, `SAMEORIGIN`, and explicit CORS origin checks.
- **A06: Vulnerable and Outdated Components**: PARTIAL. Dev-dependencies (`vitest`, `zod` collection parsing) flagged in `npm audit`; production dependencies are minimal and pinned.
- **A07: Identification and Authentication Failures**: PASS. Brute-force protection via account lockout (5 attempts, 15 min lock), constant-time dummy verify on nonexistent users, idle (30m) and absolute (8h) session ceilings.
- **A08: Software and Data Integrity Failures**: PASS. Idempotency keys prevent replay and double submission. Object keys use UUIDs in private S3 buckets.
- **A09: Security Logging and Monitoring Failures**: PASS. PAN reveals and application deletions log admin ID and target UUID without leaking personal data.
- **A10: Server-Side Request Forgery (SSRF)**: PASS. No user-supplied URLs are fetched by the server; S3 client points to strictly configured endpoint.

---

## 5. Items Not Tested in This Audit & Why

1. **Physical & Network DDoS / Flood Testing**: Forbidden by audit rules.
2. **Hardware / OS Host Security**: Host environment operating system hardening and local port access outside the application sandbox were not tested.
3. **Third-Party Email / SMS Delivery**: External transactional messaging providers are not yet integrated into the workflow.

---

## 6. Production Gaps to Address Before Go-Live

1. **HTTPS / TLS Configuration**: Terminate TLS at a reverse proxy (e.g., Nginx, Caddy, or Cloudflare) with automated Let's Encrypt certificates.
2. **Multi-Factor Authentication (MFA)**: Add TOTP (RFC 6238) for admin accounts.
3. **Automated Backups & Disaster Recovery**: Nightly encrypted `pg_dump` and S3 replication with verified automated restore drills.
4. **Bot Protection / Proof-of-Work**: Add CAPTCHA or cryptographic proof-of-work (e.g. Altcha or Turnstile) on the public membership submission form.
5. **Data Retention & Auto-Archival Policy**: Formalize automated purging of unapproved draft records and retention schedules for membership applications.
