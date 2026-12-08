-- 006_remove_other_details.sql : Remove hobbies, extracurricular, and awards_certificates columns
ALTER TABLE applications
  DROP COLUMN IF EXISTS hobbies,
  DROP COLUMN IF EXISTS extracurricular,
  DROP COLUMN IF EXISTS awards_certificates;
