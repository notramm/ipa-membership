# Product Requirements (V1)

## Goal
The paper form, online. Like a Google Form with a private admin screen.

## Users
| User | Can do |
|---|---|
| Applicant (no login) | Fill form, upload photo and signature, submit, get S.R. No. |
| Admin (email + password) | List, search by applicant name, view all data and images, print, delete |

Admin accounts are created by the seed script only. All admins have the same access.
Delete exists to remove spam, duplicates, test entries and on a person's request.

## In scope
All fields on the 3 paper pages. Terms, fees and refund rule shown as text.

## Out of scope
Payments, payment proof, refunds, approval or status flow, roles, applicant login, email/SMS/OTP, ID or press cards, export.

## Known limits
- Email and phone are not verified. Anyone can submit using another person's details.
- Duplicate submissions by the same person are possible. Admin deletes extras.

## Done means
1. A phone user can submit the full form at 360px width.
2. A double click or retry creates only one entry.
3. Data and images cannot be opened without admin login.
4. Admin can find a person by typing part of their name, in any letter case.
