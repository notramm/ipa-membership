import { z } from 'zod';
import { SEX, BLOOD_GROUPS, LIMITS, REGEX, CURRENT_TERMS_VERSION, CURRENT_PRIVACY_VERSION } from './constants.js';
import { normalizeISODate } from './formatters.js';

/**
 * Returns today's date in Asia/Kolkata (IST) as { year, month, day }
 */
export function getIndiaTodayDate(date = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  const [yearStr, monthStr, dayStr] = formatter.format(date).split('-');
  return {
    year: parseInt(yearStr, 10),
    month: parseInt(monthStr, 10),
    day: parseInt(dayStr, 10)
  };
}

/**
 * Calculates whether applicant is at least 18 years old on today's India date.
 * dob is 'YYYY-MM-DD'
 */
export function isAgeAtLeast18(dob, referenceDate = new Date()) {
  if (!dob || typeof dob !== 'string') return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob);
  if (!match) return false;

  const birthYear = parseInt(match[1], 10);
  const birthMonth = parseInt(match[2], 10);
  const birthDay = parseInt(match[3], 10);

  // Validate actual calendar date
  const testDate = new Date(Date.UTC(birthYear, birthMonth - 1, birthDay));
  if (
    testDate.getUTCFullYear() !== birthYear ||
    testDate.getUTCMonth() !== birthMonth - 1 ||
    testDate.getUTCDate() !== birthDay
  ) {
    return false;
  }

  const { year: todayYear, month: todayMonth, day: todayDay } = getIndiaTodayDate(referenceDate);

  let age = todayYear - birthYear;
  if (todayMonth < birthMonth || (todayMonth === birthMonth && todayDay < birthDay)) {
    age--;
  }

  return age >= LIMITS.MIN_AGE;
}

const optionalString = (maxLen) =>
  z.string()
    .trim()
    .max(maxLen, { message: `Maximum ${maxLen} characters allowed` })
    .optional()
    .nullable()
    .transform(v => (v === '' ? null : v));

const optionalNumber = z.preprocess(
  v => (v === '' || v === null || v === undefined ? null : v),
  z.coerce
    .number()
    .min(0, { message: 'Must be between 0 and 100' })
    .max(100, { message: 'Must be between 0 and 100' })
    .optional()
    .nullable()
);

const optionalYear = z.preprocess(
  v => (v === '' || v === null || v === undefined ? null : v),
  z.coerce
    .number()
    .int()
    .min(LIMITS.MIN_YEAR, { message: `Year must be between ${LIMITS.MIN_YEAR} and current year` })
    .max(new Date().getFullYear(), { message: `Year cannot be in the future` })
    .optional()
    .nullable()
);

export const step1Schema = z.object({
  fullName: z
    .string({ required_error: 'Please enter your full name' })
    .trim()
    .min(LIMITS.MIN_NAME_LENGTH, `Please enter at least ${LIMITS.MIN_NAME_LENGTH} characters for your name`)
    .max(LIMITS.MAX_NAME_LENGTH, `Name must be ${LIMITS.MAX_NAME_LENGTH} characters or fewer`)
    .regex(REGEX.NAME, 'Please enter a valid name using letters and spaces only'),

  dateOfBirth: z
    .preprocess(v => typeof v === 'string' ? normalizeISODate(v) : v,
      z.string({ required_error: 'Please enter your date of birth' })
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Please enter a valid date of birth')
        .refine(dob => isAgeAtLeast18(dob), {
          message: 'You must be at least 18 years old to apply'
        })
    ),

  sex: z.enum(SEX, {
    errorMap: () => ({ message: 'Please select a gender option' })
  }),

  bloodGroup: z.preprocess(
    v => (v === '' || v === undefined ? null : v),
    z.enum(BLOOD_GROUPS, {
      errorMap: () => ({ message: 'Please select a valid blood group' })
    }).nullable().optional()
  ),

  aadharNumber: z
    .preprocess(
      v => typeof v === 'string' ? v.replace(/\s+/g, '') : v,
      z.string({ required_error: 'Please enter your 12-digit Aadhar number' })
        .regex(REGEX.AADHAR, 'Please enter a valid 12-digit Aadhar number')
    ),

  pan: z
    .string()
    .trim()
    .transform(v => v ? v.toUpperCase() : null)
    .optional()
    .nullable()
    .refine(v => !v || REGEX.PAN.test(v), {
      message: 'Please enter a valid 10-character PAN (e.g. ABCDE1234F)'
    }),

  contactNo: z
    .string({ required_error: 'Please enter your contact number' })
    .trim()
    .regex(REGEX.PHONE, 'Please enter your mobile number with country code (e.g. +919876543210)')
    .refine(v => {
      if (v.startsWith('+91')) {
        return REGEX.INDIA_PHONE.test(v);
      }
      return true;
    }, {
      message: 'For India (+91), please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9'
    }),

  email: z
    .string({ required_error: 'Please enter your email address' })
    .trim()
    .email('Please enter a valid email address')
    .max(LIMITS.MAX_EMAIL_LENGTH, `Email address must be under ${LIMITS.MAX_EMAIL_LENGTH} characters`),

  address: z
    .string({ required_error: 'Please enter your residential address' })
    .trim()
    .min(1, 'Please enter your residential address')
    .max(LIMITS.MAX_ADDRESS_LENGTH, `Address cannot exceed ${LIMITS.MAX_ADDRESS_LENGTH} characters`),

  country: z
    .string({ required_error: 'Please enter your country' })
    .trim()
    .min(1, 'Please enter your country')
    .default('India'),

  profession: z
    .string({ required_error: 'Please enter your profession' })
    .trim()
    .min(1, 'Please enter your profession')
    .max(LIMITS.MAX_PROFESSION_LENGTH, `Profession cannot exceed ${LIMITS.MAX_PROFESSION_LENGTH} characters`),

  nativePlace: optionalString(LIMITS.MAX_NATIVE_PLACE_LENGTH)
});

export const referenceItemSchema = z.object({
  name: z
    .string({ required_error: 'Please enter reference name' })
    .trim()
    .min(2, 'Please enter at least 2 characters for reference name')
    .max(LIMITS.MAX_NAME_LENGTH, `Name must be ${LIMITS.MAX_NAME_LENGTH} characters or fewer`),
  contact: z
    .string({ required_error: 'Please enter reference contact number' })
    .trim()
    .min(5, 'Please enter a valid contact number')
    .max(50, 'Contact number is too long')
});

export const step2Schema = z.object({
  officeAddressContact: optionalString(LIMITS.MAX_OFFICE_ADDRESS_LENGTH),
  educationalQualification: optionalString(LIMITS.MAX_GENERAL_TEXT_LENGTH),
  sscBoard: optionalString(LIMITS.MAX_GENERAL_TEXT_LENGTH),
  sscPercent: optionalNumber,
  sscYear: optionalYear,
  hscBoard: optionalString(LIMITS.MAX_GENERAL_TEXT_LENGTH),
  hscPercent: optionalNumber,
  hscYear: optionalYear,
  gradUniversity: optionalString(LIMITS.MAX_GENERAL_TEXT_LENGTH),
  gradPercent: optionalNumber,
  gradDegree: optionalString(LIMITS.MAX_GENERAL_TEXT_LENGTH),
  gradYear: optionalYear,
  collegeName: optionalString(LIMITS.MAX_GENERAL_TEXT_LENGTH),
  joinReason: z
    .string({ required_error: 'Please tell us your reason for joining' })
    .trim()
    .min(LIMITS.MIN_JOIN_REASON_LENGTH, `Please provide at least ${LIMITS.MIN_JOIN_REASON_LENGTH} characters explaining your reason for joining`)
    .max(LIMITS.MAX_JOIN_REASON_LENGTH, `Reason cannot exceed ${LIMITS.MAX_JOIN_REASON_LENGTH} characters`),
  references: z.preprocess(
    v => {
      if (!Array.isArray(v)) return v;
      return v.filter(r => r && (
        (typeof r.name === 'string' && r.name.trim() !== '') ||
        (typeof r.contact === 'string' && r.contact.trim() !== '')
      ));
    },
    z.array(referenceItemSchema).optional()
  ),
  referencesText: optionalString(LIMITS.MAX_REFERENCES_LENGTH)
});

export const step3Schema = z.object({
  declarationName: z
    .string({ required_error: 'Please enter your name in the declaration' })
    .trim()
    .min(1, 'Please enter your name in the declaration'),

  place: z
    .string({ required_error: 'Please enter your current place/city' })
    .trim()
    .min(1, 'Please enter your current place/city')
    .max(LIMITS.MAX_GENERAL_TEXT_LENGTH),

  ageConfirmed: z.literal(true, {
    errorMap: () => ({ message: 'Please confirm that you are at least 18 years of age' })
  }),

  noCriminalBackgroundDeclared: z.literal(true, {
    errorMap: () => ({ message: 'Please complete the criminal background declaration' })
  }),

  termsAccepted: z.literal(true, {
    errorMap: () => ({ message: 'Please accept the terms and conditions to proceed' })
  }),

  termsVersion: z.literal(CURRENT_TERMS_VERSION, {
    errorMap: () => ({ message: 'The membership terms have been updated. Please refresh the page to view and accept the latest version.' })
  }),

  privacyConsented: z.literal(true, {
    errorMap: () => ({ message: 'Please accept the privacy policy consent to proceed' })
  }),

  privacyVersion: z.literal(CURRENT_PRIVACY_VERSION, {
    errorMap: () => ({ message: 'The privacy policy has been updated. Please refresh the page to review and accept the latest version.' })
  })
});

/**
 * Full application schema combining all 3 steps with cross-field validations
 */
export const applicationSchema = z.object({
  ...step1Schema.shape,
  ...step2Schema.shape,
  ...step3Schema.shape
}).superRefine((data, ctx) => {
  // Normalize both names by lowercasing and collapsing whitespace
  const normFullName = data.fullName.toLowerCase().replace(/\s+/g, ' ').trim();
  const normDeclName = data.declarationName.toLowerCase().replace(/\s+/g, ' ').trim();

  if (normFullName !== normDeclName) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'The name in your declaration must match your full name above',
      path: ['declarationName']
    });
  }
});
