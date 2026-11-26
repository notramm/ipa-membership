# API (base: /api/v1)

Success: `{ "data": ... }`. Error: `{ "error": { "code", "message", "fields"? } }`.
No stack traces or SQL errors in responses.

## Public
| Method | Path | Notes |
|---|---|---|
| GET | /health | liveness |
| GET | /config | terms version, privacy version |
| POST | /applications | multipart: data, photo, signature; header Idempotency-Key. 201 {srNo}; replay 200 |

Old data.termsVersion or data.privacyVersion: 409 VERSION_CHANGED.

## Auth
| Method | Path |
|---|---|
| GET | /auth/csrf |
| POST | /auth/login |
| POST | /auth/logout |
| GET | /auth/me |

## Admin (login required)
| Method | Path | Notes |
|---|---|---|
| GET | /admin/applications?name=&page=&limit= (max 50) | partial, case-insensitive name match; newest first; escape % and _ |
| GET | /admin/applications/:id | PAN masked |
| GET | /admin/applications/:id/files/:kind | PHOTO or SIGNATURE |
| POST | /admin/applications/:id/pan-reveal | CSRF; logged |
| DELETE | /admin/applications/:id | CSRF; removes row and files |

List returns only sr_no, name, phone, date. If two people share a name, show both.
File responses: `Cache-Control: private, no-store`, `X-Content-Type-Options: nosniff`.
Delete: remove the DB row first (file rows cascade), then the stored objects. Log any object that failed to delete.
