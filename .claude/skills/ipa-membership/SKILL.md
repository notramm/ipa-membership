---
name: ipa-membership
description: Project procedures for the IPA membership app. Use when adding or changing a form field, API endpoint, file upload, application status, migration, or anything that touches PAN or other personal data.
---

# IPA membership procedures

CLAUDE.md holds the rules. This file holds the step-by-step recipes.

## A. Add or change a form field
1. Update the table in docs/FORM_FIELDS.md. Say if it is on the paper form or new.
2. New migration `NNN_description.sql`.
3. Zod schema in `shared/src/applicationSchema.js`.
4. Repository insert/select mapping (camelCase <-> snake_case).
5. Form step component, review step, staff detail view, print view.
6. Tests: one valid case, each invalid case.
7. If it is personal data: write why it is needed in SECURITY_PRIVACY.md and update the privacy notice version.

## B. Add an endpoint
1. Add it to docs/API.md first.
2. Route -> controller -> service -> repository.
3. Validate params, query and body with Zod.
4. Staff route: `requireAuth`, `requireRole`, and CSRF check on writes.
5. Test: success, 400, 401, 403, 404, and 409 where it applies.

## C. Handle an upload
1. multer memory storage, hard size limit, limited file count and field size.
2. Check real file type from bytes. Ignore the filename and client MIME type.
3. Re-encode with sharp (apply rotation, strip EXIF, cap pixels with `limitInputPixels`).
4. Object key: `applications/<applicationUuid>/<kind>-<randomUuid>.<ext>`. No names, PAN or sr_no.
5. Order: validate -> upload objects -> DB transaction. If the transaction fails, delete the objects.
6. On an idempotent replay, upload nothing.

## D. Change a status
Allowed moves only:

| From | To | Role |
|---|---|---|
| SUBMITTED | UNDER_REVIEW | ADMIN, SECRETARY |
| UNDER_REVIEW | SECRETARY_APPROVED | SECRETARY (payment must be VERIFIED) |
| SECRETARY_APPROVED | APPROVED | CHAIRMAN |
| SUBMITTED / UNDER_REVIEW / SECRETARY_APPROVED | REJECTED | SECRETARY, CHAIRMAN (reason required) |
| APPROVED | CANCELLED | CHAIRMAN (internal note required) |

Transaction: `SELECT ... FOR UPDATE` -> check status, role and `version` -> update and increment version -> insert audit_log -> commit.
On REJECTED: if payment is VERIFIED set REFUND_DUE with refund_due_on = India date + 7 days.
If payment is still PENDING_VERIFICATION, staff must mark it VERIFIED or FAILED. Verifying a payment on a rejected application sets REFUND_DUE, counted from the rejection date.

## E. Before saying "done"
- [ ] `npm run lint` and `npm test` pass (paste output)
- [ ] Migrations run on an empty database
- [ ] No PAN or personal data in logs (search the test output)
- [ ] Anonymous request to every staff route returns 401
- [ ] Checked at 360px width and keyboard only
- [ ] Docs updated
