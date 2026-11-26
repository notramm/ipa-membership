# UI

## Look
Match the paper form: white page, navy headings, thin rules, formal tone. Mobile first, readable at 360px. System fonts or fonts that cover Devanagari.

## Routes
| Path | Screen |
|---|---|
| /apply | 3 steps + review before submit |
| /apply/success | S.R. No. and "submitted, not yet a member" |
| /terms, /privacy | text with version |
| /admin/login | email + password |
| /admin/applications | search box "Applicant name", table, pages |
| /admin/applications/:id | all fields, images, show PAN, print, delete |
| /admin/applications/:id/print | A4, 3 sections like the paper |

## Behaviour
- Visible label on every field; errors under the field; focus the first error
- Keep values and files when moving between steps
- Show image preview, size and type errors before upload
- Disable submit while sending; keep the same Idempotency-Key on retry. Create a new key only if the user edits data after a failed try
- Delete needs a confirm dialog showing name and S.R. No.
- Print view shows masked PAN and blank Chairman and Secretary signature lines
- Success page says "Your form has been submitted". It must not say the person is a member
- Loading, empty and error states on every screen
