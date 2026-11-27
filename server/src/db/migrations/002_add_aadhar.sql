-- 002_add_aadhar.sql : Add aadhar_number column to applications table
BEGIN;

ALTER TABLE applications
  ADD COLUMN IF NOT EXISTS aadhar_number TEXT CHECK (aadhar_number IS NULL OR char_length(aadhar_number) <= 20);

COMMIT;
