-- 005_remove_signature_file_kind.sql : Remove SIGNATURE from application_files and file_kind enum
DELETE FROM application_files WHERE kind = 'SIGNATURE';

CREATE TYPE file_kind_new AS ENUM ('PHOTO', 'AADHAR', 'PAN');
ALTER TABLE application_files
  ALTER COLUMN kind TYPE file_kind_new USING (kind::text::file_kind_new);
DROP TYPE file_kind;
ALTER TYPE file_kind_new RENAME TO file_kind;
