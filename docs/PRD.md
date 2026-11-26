# Product Requirements (V1)

## Goal
Replace the paper membership form with an online form and a staff review process.

## Users
| User | Can do |
|---|---|
| Applicant (no login) | Fill form, upload photo and signature, enter payment reference, submit, get S.R. No. |
| ADMIN | List, search, view, start review, verify payments, record refunds, print |
| SECRETARY | All ADMIN actions, plus first approval or rejection |
| CHAIRMAN | View, print, final approval, rejection, cancellation, reveal PAN |

Staff accounts are created by the seed script only. No public staff sign-up.

## In scope
- All fields on the 3 paper pages
- Offline payment (UPI / bank / cash) with manual verification
- Refund tracking: due 7 days after rejection (paper rule 11)
- Secretary -> Chairman approval, recorded in an audit log
- Printable view of an application (browser print to PDF)

## Out of scope (V1)
- Online payment gateway
- Foreign (USD) membership
- Annual renewal and reminders
- Meetings, attendance, absence applications
- Applicant login or status check
- Email / SMS / OTP
- Press cards, ID cards, certificates

## Known limits
- Email and phone are not verified (no OTP in V1). Anyone can submit with someone else's details. Staff must verify identity before approval.
- Applicants cannot check status online. Staff contact them.

## Done means
1. A phone user can submit the full form at 360px width.
2. A double click or retry creates only one application.
3. Photos cannot be opened without a staff login.
4. Only the allowed role can make each status change.
5. Every staff action has an audit row.
