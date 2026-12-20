-- 008_simplify_education.sql : Keep only educational_qualification; remove SSC, HSC, graduation, and college columns
ALTER TABLE applications
  DROP COLUMN IF EXISTS ssc_board,
  DROP COLUMN IF EXISTS ssc_percent,
  DROP COLUMN IF EXISTS ssc_year,
  DROP COLUMN IF EXISTS hsc_board,
  DROP COLUMN IF EXISTS hsc_percent,
  DROP COLUMN IF EXISTS hsc_year,
  DROP COLUMN IF EXISTS grad_university,
  DROP COLUMN IF EXISTS grad_percent,
  DROP COLUMN IF EXISTS grad_degree,
  DROP COLUMN IF EXISTS grad_year,
  DROP COLUMN IF EXISTS college_name;
