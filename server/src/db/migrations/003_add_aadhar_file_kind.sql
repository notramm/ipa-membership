-- 003_add_aadhar_file_kind.sql : Add AADHAR to file_kind enum
ALTER TYPE file_kind ADD VALUE IF NOT EXISTS 'AADHAR';
