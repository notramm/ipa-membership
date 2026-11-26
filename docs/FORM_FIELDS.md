# Form fields (source: docs/reference/)

R = required, O = optional. "Required" choices are proposed; the paper form does not mark them.

## Header (from `shared/src/orgConfig.js`)
- Title: INDIAN PRESS ASSOCIATION
- "MEMBERSHIP REGISTRATION FORM (Form only to be filled by serious candidates)"
- Intro: "A chance to do something for society and awaken your soul and feel great. The joy and satisfaction of bringing smile to the others through our organization."
- Registration number, "Regd.: By Govt. Of India", address, phones, email, logo: **UNCONFIRMED**. The photo is too small to read the numbers safely. Get them as text, with the registration certificate and an original logo file. Until then show clear placeholders.

## Step 1 — Personal (paper page 1)
| Key | Label | R/O | Rule |
|---|---|---|---|
| (sr_no) | S.R. No. | system | Set by database. Applicant cannot type it |
| fullName | Name | R | 2–120 chars; allow Indian-language letters, spaces, . ' - |
| dateOfBirth | Date of Birth | R | Valid date, age >= 18 on today's India date |
| sex | Sex | R | MALE / FEMALE / OTHER |
| pan | PAN No. | O | Uppercase, `^[A-Z]{5}[0-9]{4}[A-Z]$` |
| contactNo | Contact No | R | Stored as +<country><number>; default +91 |
| email | Email | R | max 254 |
| address | Address | R | textarea, max 500 |
| country | Country | R | default India |
| profession | Profession | R | max 100 |
| nativePlace | Native Place | O | textarea, max 500 |
| photo | Recent colour photograph | R | JPEG/PNG, max 2 MB, min 300x300 |
| signature | Signature | R | JPEG/PNG image, max 1 MB. Replaces "sign across photo" |

## Step 2 — Background (paper page 2)
Text fields max 150 unless stated. All O except joinReason.
| Key | Label |
|---|---|
| officeAddressContact | Office Address & Contact No (max 500) |
| educationalQualification | Educational Qualification |
| sscBoard / sscPercent / sscYear | 10th Board / % / Year |
| hscBoard / hscPercent / hscYear | 12th Board / % / Year |
| gradUniversity / gradPercent | Graduation University / % |
| gradDegree / gradYear | Degree / Year |
| collegeName | College Name |
| hobbies | Hobbies |
| extracurricular | Extracurricular Activities |
| awardsCertificates | Awards & Certificate (text only, as on paper) |
| joinReason | Why do you want to join our NGO? (R, 10–1000) |
| referencesText | Reference Name & Contact No. (max 500) |

Percent: 0–100, two decimals. CGPA is not supported. Year: 1940 to current year.
The reference is another person's data. Show: "Add only with that person's permission."

## Step 3 — Terms, payment, declaration (paper pages 2–3)
- Show the full terms (below). Applicant must scroll or open them, then tick.
| Key | Rule |
|---|---|
| ageConfirmed | must be true |
| noCriminalBackgroundDeclared | must be true. Store only this yes/no |
| termsAccepted | must be true |
| privacyConsented | separate box, not pre-ticked, link to privacy notice |
| paymentMethod (new) | UPI / BANK_TRANSFER / CASH |
| paymentReference (new) | required unless CASH, 6–40 letters/digits |
| paymentReceipt (new) | O, JPEG/PNG, max 2 MB |
| declarationName | R, must match fullName (ignore case and extra spaces) |
| place | R |
| date | server sets today's India date |
| Signature of Chairman / Secretary | not applicant fields. Filled by approval actions: name + date from audit log |

## Terms text
`shared/src/terms.js` holds the 11 rules, the fee clause and the declaration.
Transcribe from docs/reference/. A human must compare it line by line.
Keep the wording as printed until the client approves a corrected version (see OPEN_QUESTIONS.md). Change TERMS_VERSION on every text change.
Keep the foreign fee line in the text only if the client confirms it; the app never collects it.

## Fee clause as printed
Executive Member: At the time of admission Rs 500; Annual Subscription Rs 500; Foreign Member 100$.
