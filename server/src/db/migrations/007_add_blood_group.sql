-- 007_add_blood_group.sql : Add optional blood_group column to applications
ALTER TABLE applications
  ADD COLUMN IF NOT EXISTS blood_group TEXT
  CHECK (blood_group IS NULL OR blood_group IN ('A+','A-','B+','B-','AB+','AB-','O+','O-'));
