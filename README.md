# Indian Press Association (IPA) — Membership Portal

Welcome! This is the website and admin portal for **Indian Press Association** membership applications.

With this project, applicants can fill out an online membership form (in **English or Hindi**), upload their photo, signature, Aadhar card, and optional PAN card, and receive a reference number (**S.R. No.**). Administrators can log into a private dashboard to review applications, view/zoom uploaded documents, print the A4 application form, and generate printable two-sided **Press ID Cards**.

---

## Before You Start: What Needs to Be Installed

Before running this project, you need **3 free programs** installed on your computer:

1. **Node.js (version 24 or newer)** — Runs both the website and the backend server.
   - Check if installed: open Terminal / PowerShell and run `node -v` (you should see `v24...` or higher).
   - Download from: https://nodejs.org (choose LTS / v24+).
2. **PostgreSQL (version 16 or newer)** — The database that safely saves application details and admin accounts.
   - During installation, it will ask you to create a main **`postgres`** password — **write this password down**, as you will need it once during setup.
   - Make sure PostgreSQL's `psql` command works in your terminal (on Windows, add PostgreSQL's `bin` folder such as `C:\Program Files\PostgreSQL\18\bin` to System `PATH` if `psql` is not recognized).
3. **SILO (or MinIO)** — A small local file-storage program that keeps uploaded photos, Aadhar cards, PAN cards, and signatures private on your computer.
   - Recommended: Download **SILO** from https://github.com/pgsty/silo/releases and put `silo.exe` (Windows) or `silo` (Mac/Linux) in a folder on your computer (for example `C:\silo\`).

> No Docker or Redis is needed.

---

## Part 1: One-Time Setup (Do This Only Once)

Open **PowerShell** (Windows) or **Terminal** (Mac/Linux) inside the `ipa-membership` project folder.

> **Tip for Windows users:** Open the `ipa-membership` folder in File Explorer, click the address bar at the top, type `powershell`, and press **Enter**.

### Step 1: Install Project Packages

Run this command and wait for it to finish (it may take 1–2 minutes):

```bash
npm install
```

### Step 2: Create Your Private Settings File (`.env`)

The `.env` file holds your database password, storage password, and security keys.

1. Make a copy of `.env.example` and name it `.env`:

   **Windows (PowerShell):**
   ```powershell
   Copy-Item .env.example .env
   ```

   **Mac / Linux:**
   ```bash
   cp .env.example .env
   ```

2. Generate **3 unique secret keys** by running this command once (it prints 3 random keys for you):

   ```bash
   node -e "const c=require('crypto'); console.log('SESSION_SECRET=' + c.randomBytes(32).toString('base64')); console.log('PAN_ENCRYPTION_KEY=' + c.randomBytes(32).toString('base64')); console.log('PAN_HASH_KEY=' + c.randomBytes(32).toString('base64'));"
   ```

3. Open `.env` in **Notepad** (or any text editor) and fill in the following:
   - `PGPASSWORD=` Choose any strong password for the app's database user (for example `MyAppDbPass2026`).
   - `S3_ACCESS_KEY=` Leave as `ipa_local` (or choose a username).
   - `S3_SECRET_KEY=` Choose a long password for file storage (at least 8 characters, e.g., `MyStoragePass2026`).
   - Paste the **3 generated lines** (`SESSION_SECRET=...`, `PAN_ENCRYPTION_KEY=...`, `PAN_HASH_KEY=...`) at the bottom of `.env` (replacing any empty `SESSION_SECRET=` / `PAN_ENCRYPTION_KEY=` lines).
   - Make sure `TERMS_VERSION=draft-2` and `PRIVACY_VERSION=draft-1`.

   Save and close `.env`. *(Never share `.env` or upload it online.)*

<details>
<summary>Click to view a complete example .env file</summary>

```dotenv
NODE_ENV=development
PORT=4000
APP_ORIGIN=http://localhost:5173

PGHOST=127.0.0.1
PGPORT=5432
PGDATABASE=ipa_membership
PGUSER=ipa_app
PGPASSWORD=your-database-password-here

S3_ENDPOINT=http://127.0.0.1:9000
S3_REGION=us-east-1
S3_BUCKET=ipa-membership-private
S3_FORCE_PATH_STYLE=true
S3_ACCESS_KEY=ipa_local
S3_SECRET_KEY=your-long-storage-password-here

SESSION_SECRET=paste-first-generated-key-here
PAN_ENCRYPTION_KEY=paste-second-generated-key-here
PAN_HASH_KEY=paste-third-generated-key-here

TERMS_VERSION=draft-2
PRIVACY_VERSION=draft-1
```

</details>

### Step 3: Set Up the Database

1. Create the databases and user account by running:

   ```bash
   psql -U postgres -h 127.0.0.1 -f server/scripts/setup_db.sql
   ```

   - First it may ask for your main **`postgres`** password (from when you installed PostgreSQL).
   - Then it will say **`Enter password for new role:`** (twice). Type the **exact same `PGPASSWORD`** you put inside `.env`.

2. Create all database tables automatically:

   ```bash
   npm run db:migrate
   ```

   **What you should see:** `Successfully applied ... migration(s).`

3. *(Optional — only needed if you want to run automated tests later)* Also set up the separate test database tables:

   **Windows (PowerShell):**
   ```powershell
   $env:PGDATABASE="ipa_membership_test"; npm run db:migrate; Remove-Item Env:PGDATABASE
   ```

   **Mac / Linux:**
   ```bash
   PGDATABASE=ipa_membership_test npm run db:migrate
   ```

### Step 4: Set Up Photo & Document Storage

1. Create an empty folder outside the project to store uploaded images (for example `C:\ipa-storage` on Windows, or `~/ipa-storage` on Mac/Linux).
2. Start SILO (or MinIO) in its **own terminal window** using the **exact same** `S3_ACCESS_KEY` and `S3_SECRET_KEY` you set in `.env`:

   **Windows (PowerShell):**
   ```powershell
   New-Item -ItemType Directory -Force -Path C:\ipa-storage | Out-Null
   $env:MINIO_ROOT_USER="ipa_local"
   $env:MINIO_ROOT_PASSWORD="your-long-storage-password-here"
   .\silo.exe server C:\ipa-storage --address "127.0.0.1:9000" --console-address "127.0.0.1:9001"
   ```
   *(If you are using `minio.exe` locally for testing instead of `silo.exe`, run `minio.exe` in place of `.\silo.exe`.)*

   **Mac / Linux:**
   ```bash
   mkdir -p ~/ipa-storage
   export MINIO_ROOT_USER=ipa_local
   export MINIO_ROOT_PASSWORD='your-long-storage-password-here'
   ./silo server ~/ipa-storage --address 127.0.0.1:9000 --console-address 127.0.0.1:9001
   ```

   Keep that storage window open!

3. Back in your **project folder terminal**, create the private storage bucket:

   ```bash
   npm run storage:init
   ```

   **What you should see:** `[initStorage] S3 storage initialised successfully.`

### Step 5: Create Your First Admin Login Account

Run this command and follow the prompts to type an email address, full name, and a password (**at least 12 characters long**):

```bash
npm run seed:admin
```

**What you should see:** `[seedAdmin] Admin user successfully created/updated...`

You are done with one-time setup!

---

## Part 2: How to Start the Website (Every Time You Use It)

Whenever you restart your computer and want to run the portal, just do these **2 steps**:

1. **Terminal 1 — Start Photo Storage** (leave this window open):
   - **Windows PowerShell:**
     ```powershell
     $env:MINIO_ROOT_USER="ipa_local"
     $env:MINIO_ROOT_PASSWORD="your-long-storage-password-here"
     .\silo.exe server C:\ipa-storage --address "127.0.0.1:9000" --console-address "127.0.0.1:9001"
     ```
   - **Mac / Linux:**
     ```bash
     export MINIO_ROOT_USER=ipa_local
     export MINIO_ROOT_PASSWORD='your-long-storage-password-here'
     ./silo server ~/ipa-storage --address 127.0.0.1:9000 --console-address 127.0.0.1:9001
     ```

2. **Terminal 2 — Start the Website & Server** (inside the `ipa-membership` folder):
   ```bash
   npm run dev
   ```

3. **Open Chrome or Edge** and visit: **http://localhost:5173**

*(To stop the website later, click in the terminal and press `Ctrl + C`.)*

---

## How to Use the Website

### For Applicants (Public Pages)
- **Home / Landing Page:** `http://localhost:5173/`
  - Switch between **English** and **Hindi** anytime using the `EN | हिन्दी` button at the top right.
  - Click the `≡` menu on the top left or click **Apply for Membership →** to open the form.
- **Membership Form:** `http://localhost:5173/apply`
  - **Step 1:** Personal details, Aadhar Card Number, optional PAN Number, Contact No., Photo, Aadhar Card image, optional PAN Card image, and Signature image.
  - **Step 2:** Office & Education details, reason for joining, and at least 2 References.
  - **Step 3:** Terms & Conditions, Privacy Notice, and Declaration.
  - **Review & Submit:** Double-check all details and images, submit, and save the **S.R. Number** shown on the confirmation page.

### For Administrators (Private Dashboard)
- **Admin Login:** Open `http://localhost:5173/admin/login` directly in your browser *(kept off public menus for better security)*.
- **Inside the Admin Portal:**
  - Search submitted applications by applicant name.
  - Click **View** on any row to see all form answers, inspect/zoom uploaded photos & ID cards, or click **Reveal PAN**.
  - Click **Printable A4 View** to print or save the filled registration form as PDF.
  - Click **Print ID** to customize (`Id No.`, `Post`, `Validity`, `Authorised Signature`) and print a two-sided **Press ID Card**.

---

## Troubleshooting (Common Issues)

| Problem | How to Fix It |
|---|---|
| **`PAN_HASH_KEY: Required` error when starting** | Open `.env` and make sure `SESSION_SECRET`, `PAN_ENCRYPTION_KEY`, and `PAN_HASH_KEY` are all filled in (each at least 32 characters). |
| **Photo upload fails or `ECONNREFUSED 127.0.0.1:9000`** | Storage is not running. Start SILO/MinIO in Terminal 1 (see Part 2, Step 1). If it is a brand-new storage folder, also run `npm run storage:init`. |
| **Database connection error (`password authentication failed`)** | Make sure `PGPASSWORD` in `.env` matches the password you typed for `ipa_app` during `setup_db.sql`. |
| **Cannot log in as Admin (`Account Temporarily Locked`)** | After 5 wrong password tries, the account locks for 15 minutes for safety. Wait 15 minutes or reset it by running `npm run seed:admin`. |
| **`psql` command not found** | Install PostgreSQL or add its `bin` folder to your system `PATH`, then reopen your terminal. |

---

## Developer Reference (Architecture, Build & Tests)

<details>
<summary>Click to expand technical workspace details, build scripts, and test commands</summary>

### Workspaces
- `shared/` (`@ipa/shared`) — Zod validation (`applicationSchema.js`), `ORG_CONFIG`, formatters, and Terms constants
- `server/` (`@ipa/server`) — Express 5 API on port `4000`, PostgreSQL (`pg`), S3 (`@aws-sdk/client-s3`), Argon2id auth, AES-256-GCM PAN encryption, Sharp image sanitization
- `client/` (`@ipa/client`) — React 19 + Vite SPA on port `5173` (proxies `/api` requests to `http://localhost:4000`)
- `e2e/` — Playwright tests and screenshots

### Useful Scripts

| Command | Description |
|---|---|
| `npm run dev` | Run backend (`4000`) and Vite frontend (`5173`) concurrently |
| `npm run dev:server` | Run backend server only |
| `npm run dev:client` | Run Vite frontend only |
| `npm run build --prefix client` | Build production frontend bundle to `client/dist/` |
| `npm run lint` | Run ESLint across server, shared, and E2E files |
| `npm test` | Run Vitest unit & integration tests (requires PostgreSQL & storage running on port `9000`) |
| `npx playwright install chromium` | Install Chromium browser for Playwright (first time only) |
| `npm run test:e2e` | Run Playwright end-to-end tests (on Windows, use `npx playwright test --workers=1` if file locks occur) |
| `GET /health` or `GET /api/v1/health` | API and database health check endpoint |

### Before Deploying Live to the Public
Review and close all items in [docs/OPEN_QUESTIONS.md](docs/OPEN_QUESTIONS.md) and [docs/SECURITY_PRIVACY.md](docs/SECURITY_PRIVACY.md) before hosting on a public server or collecting real user data.

</details>
