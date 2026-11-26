# API (base: /api/v1)

Success: `{ "data": ... }`. Error: `{ "error": { "code", "message", "fields"? } }`.
No stack traces or SQL errors in responses.

## Public
| Method | Path | Notes |
|---|---|---|
| GET | /health | liveness |
| GET | /config | fee, terms version, privacy version |
| POST | /applications | multipart: data, photo, signature, paymentReceipt?; header Idempotency-Key. 201 {srNo, status}; replay 200 |

If data.termsVersion or data.privacyVersion is old: 409 VERSION_CHANGED.
Duplicate PAN or payment reference: 409 CANNOT_ACCEPT with one generic message. Do not reveal which one matched. (This lowers, but does not remove, the chance of probing; rate limit it.)
Fee amount always comes from server config, never from the client.

## Auth
| Method | Path |
|---|---|
| GET | /auth/csrf |
| POST | /auth/login |
| POST | /auth/logout |
| GET | /auth/me |

## Staff (session required)
| Method | Path | Roles |
|---|---|---|
| GET | /staff/applications?status=&paymentStatus=&q=&page=&limit= (max 50) | all |
| GET | /staff/applications/:id | all |
| GET | /staff/applications/:id/files/:kind | all |
| POST | /staff/applications/:id/pan-reveal | CHAIRMAN |
| POST | /staff/applications/:id/transitions {to, note, version} | per SKILL.md table |
| POST | /staff/applications/:id/payment {action: VERIFY or FAIL, note} | ADMIN, SECRETARY |
| POST | /staff/applications/:id/refund {refundReference} | ADMIN, SECRETARY |

Search `q` matches sr_no, name, email, phone.
CHAIRMAN approval needs a VERIFIED payment too.
rejection_reason and notes are internal.
Stale version or illegal move: 409.
File responses: `Cache-Control: private, no-store`, `X-Content-Type-Options: nosniff`.
