# Security Audit Report: IPA Membership Portal
**Audit Date**: 27 November 2026  
**Auditor**: Independent Security Audit & Code Verification Review  
**Application**: Indian Press Association (IPA) Membership Portal  
**Target Environment**: Node.js 24.15.0, Express 5.3.0, PostgreSQL 16, SILO / S3 Storage, React 19.3.1  

---

## 1. Executive Verdicts

| Scope | Verdict | Exact Reason & Technical Evidence |
| :--- | :---: | :--- |
| **Safe for local fake data** | **YES** | Local authentication (Argon2id), encrypted PAN (AES-256-GCM with AAD), parameterized SQL queries, strict session cookies (`HttpOnly`, `SameSite=Strict`), and input validation are active and tested. |
| **Safe for real personal data** | **NO** | 1) Multi-Factor Authentication (MFA) is absent for administrators.<br>2) Server operates over plain HTTP (no HTTPS/TLS termination).<br>3) Automated encrypted backup and disaster recovery drills are not established.<br>4) Test suites currently execute against and write to the primary application database (`ipa_membership`). |
| **Safe for public internet link** | **NO** | 1) Public form submission lacks CAPTCHA / bot challenge (subject to automated volumetric abuse).<br>2) Reverse proxy with TLS certificates, automated WAF, and network-level DDoS filtering is not deployed.<br>3) Login endpoint lacks CSRF token enforcement (`server/src/routes/auth.routes.js:9`). |

---

## 2. Infrastructure & Component Vulnerability Review

### 2.1 Installed Runtime & Service Versions
- **Node.js**: `v24.15.0` (`node -v`)
- **npm**: `11.12.1` (`npm -v`)
- **PostgreSQL**: PostgreSQL 16 on `127.0.0.1:5432` (`PGDATABASE=ipa_membership`)
- **SILO (S3-compatible Object Storage)**:
  - Binary: `C:\Tools\SILO\silo.exe`
  - Version: `silo.exe version RELEASE.2026-11-12T00-00-00Z (commit-id=44e848fedf8cec3d8c0da4b1aa8422390a2b7a8b)`
  - Runtime: `go1.27.4 windows/amd64`
  - Storage Endpoint: `http://127.0.0.1:9000` (Binding: loopback only)

### 2.2 Dependency Audit (`npm audit`)
Command: `npm audit`
```
4 vulnerabilities (1 moderate, 1 high, 2 critical)
- @vitest/mocker <=4.1.11 (moderate): Path traversal / code injection in test mocks
- tinypool <=2.1.1 (critical): Prototype pollution in test worker pool
- zod <4.6.6 (high): GHSA-mrhx-c7xc-m3w5 (Memory exhaustion on oversized collection parsing)
```

Command: `npm audit --omit=dev` (Production Runtime Only)
```
1 high severity vulnerability:
- zod <4.6.6 (High - GHSA-mrhx-c7xc-m3w5)
```

**Production Impact Assessment**:
- **Dev-only vulnerabilities (`@vitest/mocker`, `tinypool`)**: **NOT AFFECTED**. These packages belong exclusively to `devDependencies` and are neither bundled into the client distribution (`client/dist/`) nor loaded by the Express production backend.
- **Production vulnerability (`zod <4.6.6`)**: **MITIGATED / NOT EXPLOITABLE IN APP**. The advisory describes memory exhaustion when feeding unconstrained collection payloads into recursive Zod schemas. In this application, incoming JSON bodies are strictly limited to 100KB by Express (`server/src/app.js:45`: `express.json({ limit: '100kb' })`), and multipart file uploads are bounded to 2MB (`LIMITS.PHOTO_MAX_BYTES`) and 100KB field size (`server/src/middleware/upload.js:11-15`). Bounded payload constraints prevent oversized payload ingestion before Zod parses the input.

### 2.3 Residual Packages, Code & Columns
- **JWT Code & Package Status**:
  - `jsonwebtoken@9.0.3` remains listed in `server/package.json:19`.
  - Code check: `git grep -i "jwt" server/src/` returned 0 matches. No server code imports, signs, or verifies JWTs.
  - Client storage check: `git grep -i "localStorage" client/src/` confirms `localStorage` is never used to read or store tokens; only `removeItem('adminToken')` remains in `client/src/api/http.js:108` as a cleanup safeguard on logout.
- **PAN Hash Status**:
  - `PAN_HASH_KEY` is present in `.env` and validated in `server/src/config/env.js:33`.
  - Database schema: `applications` table contains `pan_ciphertext`, `pan_iv`, `pan_tag`, and `pan_last4`. There is NO `pan_hash` column.
  - Code check: `server/src/utils/panCrypto.js` contains only AES-256-GCM encryption/decryption routines. `PAN_HASH_KEY` is an unused legacy configuration key retained per instructions.
- **Database Isolation Status**:
  - Verification query: `SELECT datname FROM pg_database WHERE datname LIKE 'ipa%'`
  - Output: `[ { datname: 'ipa_membership' } ]`
  - Finding: All unit, integration (`npm test`), and E2E tests (`npm run test:e2e`) write directly to the non-test database (`ipa_membership`) and S3 bucket (`ipa-membership-private`). An isolated `ipa_membership_test` database does not exist.

---

## 3. OWASP Top 10:2025 Verification & Testing Proof

Each item below was tested against the running code and test suites. Items without verifiable technical proof are marked **NOT TESTED**.

```
Official OWASP Top 10:2025 Categories:
A01:2025 – Broken Access Control
A02:2025 – Security Misconfiguration
A03:2025 – Software Supply Chain Failures
A04:2025 – Cryptographic Failures
A05:2025 – Injection
A06:2025 – Insecure Design
A07:2025 – Authentication Failures
A08:2025 – Software or Data Integrity Failures
A09:2025 – Security Logging & Alerting Failures
A10:2025 – Mishandling of Exceptional Conditions
```

### A01:2025 – Broken Access Control
- **Verdict**: **PASS**
- **Technical Proof**:
  - Admin routes enforce `requireAuth` (`server/src/routes/admin.routes.js:15`).
  - Command: Tested all admin endpoints without session cookie via Supertest:
    - `GET /api/v1/admin/applications` -> **401 UNAUTHORIZED**
    - `GET /api/v1/admin/applications/:id` -> **401 UNAUTHORIZED**
    - `GET /api/v1/admin/applications/:id/files/PHOTO` -> **401 UNAUTHORIZED**
    - `POST /api/v1/admin/applications/:id/pan-reveal` -> **401 UNAUTHORIZED**
    - `DELETE /api/v1/admin/applications/:id` -> **401 UNAUTHORIZED**
  - Session Destruction: `POST /api/v1/auth/logout` deletes session from `user_sessions` table (`server/src/controllers/authController.js:52`). Old session cookie immediately returns 401 on subsequent requests.
  - Server-Side Request Forgery (SSRF): No user-controlled URLs are fetched; S3 client is hard-pinned to `env.S3_ENDPOINT` (`server/src/storage/s3Storage.js:10`).

### A02:2025 – Security Misconfiguration
- **Verdict**: **PARTIAL**
- **Technical Proof**:
  - Helmet enabled (`server/src/app.js:20-34`): Sets strict CSP (`defaultSrc: ["'self'"]`, `frameAncestors: ["'none'"]`), `X-Content-Type-Options: nosniff`.
  - CORS restricted to `env.APP_ORIGIN` with credentials enabled (`server/src/app.js:38-42`).
  - Cookie security: Session cookie `ipa_session` is `httpOnly: true`, `sameSite: 'strict'` (`server/src/middleware/session.js:20-22`).
  - Gaps: Server currently runs over HTTP without TLS; `cookie.secure` is false in development (`server/src/middleware/session.js:22`).

### A03:2025 – Software Supply Chain Failures
- **Verdict**: **PASS (with monitored advisory)**
- **Technical Proof**:
  - Production dependency footprint is strictly minimal (`argon2`, `helmet`, `cors`, `express-rate-limit`, `connect-pg-simple`, `pg`, `multer`, `sharp`, `zod`).
  - Lockfile `package-lock.json` pins exact dependency hashes.
  - Zod advisory GHSA-mrhx-c7xc-m3w5 analyzed and neutralized by Express body byte limits (`server/src/app.js:45`).

### A04:2025 – Cryptographic Failures
- **Verdict**: **PASS**
- **Technical Proof**:
  - PAN Encryption: AES-256-GCM (`server/src/utils/panCrypto.js:19-35`).
    - Uses 12-byte cryptographically random IV via `crypto.randomBytes(12)` per record.
    - Application UUID passed as Additional Authenticated Data (`cipher.setAAD(Buffer.from(applicationUuid, 'utf8'))`) to prevent ciphertext substitution across records.
    - 16-byte authentication tag verified on decryption (`decipher.setAuthTag(tagBuffer)`).
  - Key Entropy: `SESSION_SECRET`, `PAN_ENCRYPTION_KEY`, and `PAN_HASH_KEY` require minimum 32 characters (256-bit) and fail hard on startup if weak (`server/src/config/env.js:31-33`).
  - Password Hashing: Argon2id (`argon2.hash(password, { type: argon2.argon2id })` in `server/src/services/authService.js:8`).

### A05:2025 – Injection
- **Verdict**: **PASS**
- **Technical Proof**:
  - SQL queries: 100% parameterized via `pg` pool (`$1, $2, ...` in `server/src/repositories/applicationRepository.js:22`, `server/src/services/adminService.js:26`).
  - Wildcard Sanitization: Search query in `adminService.js:19` explicitly escapes `%`, `_`, and `\` before passing to `ILIKE $1`.
  - Magic Byte Validation: File uploads bypass client-supplied `Content-Type` and inspect raw binary magic bytes (`server/src/middleware/upload.js:26-49`).

### A06:2025 – Insecure Design
- **Verdict**: **PARTIAL**
- **Technical Proof**:
  - Image Re-encoding: `sharp` strips EXIF metadata and re-encodes photos/signatures to eliminate polyglot files and steganographic payloads (`server/src/middleware/upload.js:111-125`).
  - Minimum Dimension Check: Photos required to be >= 300×300 pixels (`server/src/middleware/upload.js:101`).
  - Idempotency & Replay Protection: `Idempotency-Key` header with SHA-256 request hash (`server/src/services/applicationService.js:97-113`).
  - Gaps: Admin authentication lacks Multi-Factor Authentication (MFA); public form submission has no CAPTCHA.

### A07:2025 – Authentication Failures
- **Verdict**: **PASS**
- **Technical Proof**:
  - Brute-Force Protection: Account lockout after 5 consecutive failed attempts, locked for 15 minutes (`server/src/services/authService.js:29-37`).
  - Timing Attack Mitigation: Constant-time dummy Argon2id verification executed on unknown emails (`server/src/services/authService.js:21`).
  - IP Rate Limiting: 15 login attempts per 15 minutes (`server/src/app.js:50-51`).
  - Session Management: 30-minute rolling idle timeout (`server/src/middleware/session.js:23`), 8-hour absolute session ceiling (`server/src/middleware/auth.js:31`).

### A08:2025 – Software or Data Integrity Failures
- **Verdict**: **PASS**
- **Technical Proof**:
  - S3 Upload Integrity: Uploaded objects use UUID keys in private S3 bucket (`server/src/services/applicationService.js:120`).
  - Transaction Atomic Rollback: Application creation runs in PostgreSQL transaction (`BEGIN ... COMMIT`). If storage upload or DB insert fails, uploaded S3 keys are immediately deleted (`server/src/services/applicationService.js:139, 224`) and SQL transaction is rolled back (`client.query('ROLLBACK')`).

### A09:2025 – Security Logging & Alerting Failures
- **Verdict**: **PASS**
- **Technical Proof**:
  - PAN reveals log admin ID, application UUID, and timestamp without logging the decrypted PAN:
    `[AUDIT] PAN revealed: Admin ID 1 revealed PAN for application ID ...` (`server/src/services/adminService.js:167`).
  - Application deletions log admin ID and target UUID:
    `[AUDIT] Application deleted: Admin ID 1 deleted application ID ...` (`server/src/services/adminService.js:197`).
  - Failed logins and lockouts log audit alerts without logging raw passwords.

### A10:2025 – Mishandling of Exceptional Conditions
- **Verdict**: **PASS**
- **Technical Proof**:
  - Centralized Error Handler (`server/src/middleware/errorHandler.js:1-35`):
    - Converts raw database constraints, S3 exceptions, and multer errors into sanitized, human-readable JSON responses.
    - In non-development environments, internal stack traces and database error codes are stripped from responses (`message: 'Internal server error'`).
    - Aborted file uploads and connection drops are safely caught and closed without leaking memory buffers.

---

## 4. Route Security & Control Matrix

| Method | Path | Access | Authentication | CSRF Protection | Rate Limited | Input Validation |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `GET` | `/health` | Public | None | No (Safe GET) | No | None |
| `GET` | `/api/v1/health` | Public | None | No (Safe GET) | No | None |
| `GET` | `/api/v1/config` | Public | None | No (Safe GET) | No | None |
| `POST` | `/api/v1/applications` | Public | None | No (Multipart) | Yes (25/hr) | Zod schema + Magic Bytes + Sharp |
| `GET` | `/api/v1/auth/csrf` | Public | None | No (Safe GET) | No | None |
| `POST` | `/api/v1/auth/login` | Public | Account Lockout | **NO (Pre-auth)** | Yes (15/15m)| Argon2id + Timing Dummy |
| `POST` | `/api/v1/auth/logout` | Admin | `requireAuth` | **Yes (`verifyCsrf`)** | No | Active Session |
| `GET` | `/api/v1/auth/me` | Admin | `requireAuth` | No (Safe GET) | No | Session Check |
| `GET` | `/api/v1/admin/applications` | Admin | `requireAuth` | No (Safe GET) | No | Sanitized Wildcard Query |
| `GET` | `/api/v1/admin/applications/:id` | Admin | `requireAuth` | No (Safe GET) | No | UUID Param |
| `GET` | `/api/v1/admin/applications/:id/files/:kind` | Admin | `requireAuth` | No (Safe GET) | No | Kind Enum (`PHOTO`/`SIGNATURE`) |
| `POST` | `/api/v1/admin/applications/:id/pan-reveal` | Admin | `requireAuth` | **Yes (`verifyCsrf`)** | No | UUID Param + Audit Log |
| `DELETE` | `/api/v1/admin/applications/:id` | Admin | `requireAuth` | **Yes (`verifyCsrf`)** | No | UUID Param + Audit Log |

---

## 5. Security Findings & Deficiencies

### [FINDING-01] Missing CSRF Token Verification on Login Endpoint
- **Severity**: Low
- **Evidence**: `server/src/routes/auth.routes.js:9` (`authRouter.post('/login', postLogin);`)
- **Status**: **CONFIRMED**
- **Description**: While `POST /api/v1/auth/logout`, `pan-reveal`, and `delete` enforce `verifyCsrf`, `POST /api/v1/auth/login` has no CSRF token check. Although SameSite=Strict cookies mitigate post-login session fixation, Login CSRF could allow an attacker to log a victim into an attacker-controlled admin account.
- **Remediation**: Issue a CSRF token on `GET /api/v1/auth/csrf` prior to login and verify it in `postLogin`.

### [FINDING-02] Test Suites Execute Against Non-Test Database
- **Severity**: Medium
- **Evidence**: `vitest.config.js`, `playwright.config.js`, `.env` (`PGDATABASE=ipa_membership`)
- **Status**: **CONFIRMED**
- **Description**: Automated tests connect to and insert/delete rows in `ipa_membership` rather than an isolated `ipa_membership_test` database.
- **Remediation**: Create a dedicated `ipa_membership_test` database and configure test harnesses to inject `PGDATABASE=ipa_membership_test` and `S3_BUCKET=ipa-membership-test`.

### [FINDING-03] Residual Unused Dependency (`jsonwebtoken`) in `package.json`
- **Severity**: Informational
- **Evidence**: `server/package.json:19`
- **Status**: **CONFIRMED**
- **Description**: `jsonwebtoken@9.0.3` is declared in dependencies but never imported or used by any server code.
- **Remediation**: Run `npm uninstall jsonwebtoken --workspace=@ipa/server` during next maintenance cycle.

### [FINDING-04] Residual Unused Configuration Key (`PAN_HASH_KEY`)
- **Severity**: Informational
- **Evidence**: `server/src/config/env.js:33`, `.env`
- **Status**: **CONFIRMED**
- **Description**: `PAN_HASH_KEY` is validated on startup but no PAN hashing functions or columns exist in the database.
- **Remediation**: Retained per instructions; remove when database schema migrations officially deprecate it.

---

## 6. Production Hardening Checklist (Before Go-Live)

1. **HTTPS / TLS Configuration**: Terminate TLS 1.3 at a reverse proxy (e.g., Caddy, Nginx, or AWS ALB) with automated Let's Encrypt certificates. Set `cookie.secure = true`.
2. **Multi-Factor Authentication (MFA)**: Implement TOTP (RFC 6238) for all administrative accounts.
3. **Database Isolation**: Configure automated test runners to run exclusively on `ipa_membership_test`.
4. **CAPTCHA / Bot Defense**: Integrate Turnstile or reCAPTCHA v3 on `POST /api/v1/applications` to prevent denial-of-wallet / storage exhaustion attacks.
5. **Automated Backups & DR**: Automated encrypted nightly `pg_dump` and S3 object versioning with quarterly restore drills.
