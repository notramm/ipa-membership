-- 004_add_pan_file_kind.sql : Add PAN to file_kind enum
ALTER TYPE file_kind ADD VALUE IF NOT EXISTS 'PAN';
