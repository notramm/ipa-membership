# Testing
Use a separate database `ipa_membership_test` and test bucket. Fake data only. Tests must refuse to run if the DB name does not end in `_test`.

## Unit
- Age: 18th birthday today passes, tomorrow fails, 29 Feb birthday, India date near midnight
- PAN format; encrypt/decrypt; wrong AAD or changed bytes fail
- Every allowed and blocked status move for every role

## API
- Valid submit; missing or false consents; bad file type renamed to .jpg; oversize file; huge pixel image
- Same key twice and in parallel: one row. Same key, new data: 409
- DB failure leaves no stored objects
- Duplicate PAN and payment reference rejected
- Staff routes: 401 without login, 403 wrong role, missing CSRF blocked
- Two approvals at once: one succeeds
- Approval blocked until payment is verified
- Rejection after verified payment sets refund date +7
- Late payment verification after rejection sets REFUND_DUE
- Logs contain no PAN

## E2E (Playwright, mobile and desktop)
submit -> admin starts review and verifies payment -> secretary approves -> chairman approves -> print
