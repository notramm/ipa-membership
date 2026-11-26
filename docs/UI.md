# UI

## Look
Match the paper form: white page, navy headings, thin rules, formal tone. Mobile first, readable at 360px. System fonts or fonts that cover Devanagari.

## Routes
| Path | Screen |
|---|---|
| /apply | 3 steps + review before submit |
| /apply/success | S.R. No. and "submitted, not yet a member" |
| /terms, /privacy | text with version |
| /staff/login | login |
| /staff/applications | table, filters, search, refunds due/overdue badge |
| /staff/applications/:id | all fields, images, payment, history, allowed actions only |
| /staff/applications/:id/print | A4, 3 sections like the paper |

## Behaviour
- Visible label on every field; errors under the field; focus the first error
- Keep values and files when moving between steps
- Show image preview, size and type errors before upload
- Disable submit while sending; keep the same Idempotency-Key on retry. Create a new key only if the user edits data after a failed try
- Staff actions that reject or cancel need a confirm dialog and a note
- Print view shows masked PAN, and Chairman/Secretary name + approval date as text
- Loading, empty and error states on every screen
