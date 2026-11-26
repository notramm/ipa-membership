# IPA Membership — build pack

This is a spec pack for Claude Code. **The app code is not written yet.**
Included and ready: docs, prompts, skill, env template, database setup script, and the first SQL migration.

## You need
Node 24 LTS, PostgreSQL 16 or newer (installed on your machine), the SILO storage binary, Git, Claude Code.
No Docker. No Redis.
The SQL was tested on PostgreSQL 16 only.

## 1. Project
Unzip, open a terminal in the folder, run `git init`.
Copy `.env.example` to `.env`. Set passwords. Create each of the 3 keys with:
`node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`

## 2. Database (once)
`psql -U postgres -h 127.0.0.1 -f server/scripts/setup_db.sql`
If `psql` is not found, add the PostgreSQL `bin` folder to PATH.

## 3. Storage (keep this terminal open)
Download the build for your OS and CPU from https://github.com/pgsty/silo/releases
and check it against the release checksums. Put it outside this project.
Create an empty data folder, also outside the project.
Use the same user and password as S3_ACCESS_KEY and S3_SECRET_KEY in `.env`.

Windows PowerShell (run in the folder that has the program):
```powershell
$env:MINIO_ROOT_USER="ipa_local"
$env:MINIO_ROOT_PASSWORD="your-long-password"
.\silo.exe server C:\ipa-storage --address "127.0.0.1:9000" --console-address "127.0.0.1:9001"
```
macOS / Linux:
```bash
export MINIO_ROOT_USER=ipa_local
export MINIO_ROOT_PASSWORD='your-long-password'
./silo server ~/ipa-storage --address 127.0.0.1:9000 --console-address 127.0.0.1:9001
```
Console: http://localhost:9001

These run commands follow the project docs but were not run while making this pack.
If the file name or options differ, check `silo server --help`.

## 4. Build
Start Claude Code in the folder and use PROMPT.md.
(`npm run ...` commands work only after Phase 0.)

## About MinIO
The official minio/minio repository is archived and is no longer maintained.
This pack uses SILO (`pgsty/silo`), a community fork that keeps the S3 API.
- It is a third-party project. Review it before trusting it with real data.
- It was not downloaded or run while making this pack. Phase 0 must prove put/get/delete works.
- If you already have MinIO installed, it can work for local testing, but it gets no more fixes. Do not use it for real data.
- The app uses the standard S3 API, so you can switch storage later.

## Before real users
Close the open items in docs/OPEN_QUESTIONS.md and the production list in docs/SECURITY_PRIVACY.md.
