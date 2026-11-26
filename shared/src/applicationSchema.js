import { z } from 'zod';
import { SEX, LIMITS, REGEX, CURRENT_TERMS_VERSION, CURRENT_PRIVACY_VERSION } from './constants.js';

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
    .string({ required_error: 'Full Name is required' })
    .trim()
    .min(LIMITS.MIN_NAME_LENGTH, `Name must be at least ${LIMITS.MIN_NAME_LENGTH} characters`)
    .max(LIMITS.MAX_NAME_LENGTH, `Name must be at most ${LIMITS.MAX_NAME_LENGTH} characters`)
    .regex(REGEX.NAME, 'Name contains invalid characters'),

  dateOfBirth: z
    .string({ required_error: 'Date of Birth is required' })
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .refine(dob => isAgeAtLeast18(dob), {
      message: 'Applicant must be at least 18 years of age'
    }),

  sex: z.enum(SEX, {
    errorMap: () => ({ message: 'Please select a valid gender option' })
  }),

  pan: z
    .string()
    .trim()
    .transform(v => v ? v.toUpperCase() : null)
    .optional()
    .nullable()
    .refine(v => !v || REGEX.PAN.test(v), {
      message: 'Invalid PAN format (e.g. ABCDE1234F)'
    }),

  contactNo: z
    .string({ required_error: 'Contact Number is required' })
    .trim()
    .regex(REGEX.PHONE, 'Contact number must be in international format (e.g. +919876543210)'),

  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .email('Invalid email address')
    .max(LIMITS.MAX_EMAIL_LENGTH, `Email must be under ${LIMITS.MAX_EMAIL_LENGTH} characters`),

  address: z
    .string({ required_error: 'Address is required' })
    .trim()
    .min(1, 'Address is required')
    .max(LIMITS.MAX_ADDRESS_LENGTH, `Address cannot exceed ${LIMITS.MAX_ADDRESS_LENGTH} characters`),

  country: z
    .string({ required_error: 'Country is required' })
    .trim()
    .min(1, 'Country is required')
    .default('India'),

  profession: z
    .string({ required_error: 'Profession is required' })
    .trim()
    .min(1, 'Profession is required')
    .max(LIMITS.MAX_PROFESSION_LENGTH, `Profession cannot exceed ${LIMITS.MAX_PROFESSION_LENGTH} characters`),

  nativePlace: optionalString(LIMITS.MAX_NATIVE_PLACE_LENGTH)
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
  hobbies: optionalString(LIMITS.MAX_GENERAL_TEXT_LENGTH),
  extracurricular: optionalString(LIMITS.MAX_GENERAL_TEXT_LENGTH),
  awardsCertificates: optionalString(LIMITS.MAX_GENERAL_TEXT_LENGTH),
  joinReason: z
    .string({ required_error: 'Reason for joining is required' })
    .trim()
    .min(LIMITS.MIN_JOIN_REASON_LENGTH, `Reason must be at least ${LIMITS.MIN_JOIN_REASON_LENGTH} characters`)
    .max(LIMITS.MAX_JOIN_REASON_LENGTH, `Reason cannot exceed ${LIMITS.MAX_JOIN_REASON_LENGTH} characters`),
  referencesText: optionalString(LIMITS.MAX_REFERENCES_LENGTH)
});

export const step3Schema = z.object({
  declarationName: z
    .string({ required_error: 'Declaration name is required' })
    .trim()
    .min(1, 'Declaration name is required'),

  place: z
    .string({ required_error: 'Place is required' })
    .trim()
    .min(1, 'Place is required')
    .max(LIMITS.MAX_GENERAL_TEXT_LENGTH),

  ageConfirmed: z.literal(true, {
    errorMap: () => ({ message: 'You must confirm that you are at least 18 years of age' })
  }),

  noCriminalBackgroundDeclared: z.literal(true, {
    errorMap: () => ({ message: 'You must declare that you have no criminal background' })
  }),

  termsAccepted: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the terms and conditions' })
  }),

  termsVersion: z.literal(CURRENT_TERMS_VERSION, {
    errorMap: () => ({ message: 'Terms version mismatch. Please reload and review the latest terms.' })
  }),

  privacyConsented: z.literal(true, {
    errorMap: () => ({ message: 'You must consent to the privacy notice' })
  }),

  privacyVersion: z.literal(CURRENT_PRIVACY_VERSION, {
    errorMap: () => ({ message: 'Privacy notice version mismatch. Please reload and review.' })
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
      message: 'Declaration name must match your full name',
      path: ['declarationName']
    });
  }
});
