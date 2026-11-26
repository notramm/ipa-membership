# Testing
Use database `ipa_membership_test` and a test bucket. Fake data only. Tests refuse to run if the DB name does not end in `_test`.

## Unit
- Age: 18th birthday today passes, tomorrow fails, 29 Feb birthday, India date near midnight
- PAN format; encrypt/decrypt; wrong AAD or changed bytes fail

## API
- Valid submit, with and without PAN; missing consents
- Bad file type renamed to .jpg; oversize file; huge pixel image
- Same key twice and in parallel: one row. Same key, new data: 409
- DB failure leaves no stored objects
- Every admin route: 401 without login; writes blocked without CSRF
- Name search: partial, any case, `%` is treated as text
- Delete removes row and files
- Logs contain no PAN

## E2E (Playwright, mobile and desktop)
submit -> admin logs in -> searches name -> opens -> prints -> deletes
