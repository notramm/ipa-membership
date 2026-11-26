-- Run once as the postgres superuser, from the project root:
--   psql -U postgres -h 127.0.0.1 -f server/scripts/setup_db.sql
\set ON_ERROR_STOP on
CREATE ROLE ipa_app LOGIN;
CREATE DATABASE ipa_membership OWNER ipa_app;
CREATE DATABASE ipa_membership_test OWNER ipa_app;
\echo Now set a password for ipa_app (use the same value as PGPASSWORD in .env)
\password ipa_app
