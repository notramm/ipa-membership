import { describe, it, expect } from 'vitest';
import {
  isAgeAtLeast18,
  getIndiaTodayDate,
  applicationSchema,
  step1Schema,
  step2Schema,
  step3Schema
} from '../src/applicationSchema.js';
import { formatPhone, formatDate, formatSex, normalizeISODate, formatAadhar } from '../src/formatters.js';
import { CURRENT_TERMS_VERSION, CURRENT_PRIVACY_VERSION } from '../src/constants.js';

describe('Age calculation & boundary tests', () => {
  it('passes if 18th birthday is today', () => {
    // Reference date: 2026-11-26
    const refDate = new Date('2026-11-26T12:00:00+05:30');
    expect(isAgeAtLeast18('2008-11-26', refDate)).toBe(true);
  });

  it('fails if 18th birthday is tomorrow', () => {
    const refDate = new Date('2026-11-26T12:00:00+05:30');
    expect(isAgeAtLeast18('2008-11-27', refDate)).toBe(false);
  });

  it('handles leap year birthday on Feb 29', () => {
    // Born 2004-02-29, on 2022-02-28 is under 18, on 2022-03-01 is 18
    const before18 = new Date('2022-02-28T12:00:00+05:30');
    const on18 = new Date('2022-03-01T12:00:00+05:30');
    expect(isAgeAtLeast18('2004-02-29', before18)).toBe(false);
    expect(isAgeAtLeast18('2004-02-29', on18)).toBe(true);
  });

  it('correctly uses India timezone near UTC midnight', () => {
    // At UTC 2026-11-25T19:00:00Z, India time is already 2026-11-26 00:30 IST!
    const nearMidnight = new Date('2026-11-25T19:00:00.000Z');
    const indiaDate = getIndiaTodayDate(nearMidnight);
    expect(indiaDate.day).toBe(26);
    expect(indiaDate.month).toBe(11);
    expect(indiaDate.year).toBe(2026);

    expect(isAgeAtLeast18('2008-11-26', nearMidnight)).toBe(true);
  });

  it('rejects invalid or future dates', () => {
    const refDate = new Date('2026-11-26T12:00:00+05:30');
    expect(isAgeAtLeast18('not-a-date', refDate)).toBe(false);
    expect(isAgeAtLeast18('2030-01-01', refDate)).toBe(false);
    expect(isAgeAtLeast18('2008-02-31', refDate)).toBe(false); // Invalid Feb date
  });
});

describe('PAN, Aadhar and Contact validation', () => {
  it('accepts valid uppercase PAN and converts lowercase', () => {
    const valid = step1Schema.safeParse({
      fullName: 'Rahul Sharma',
      dateOfBirth: '2000-01-01',
      sex: 'MALE',
      aadharNumber: '123456789012',
      pan: 'abcde1234f',
      contactNo: '+919876543210',
      email: 'rahul@example.com',
      address: '123 Main St, New Delhi',
      country: 'India',
      profession: 'Journalist'
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.pan).toBe('ABCDE1234F');
    }
  });

  it('allows optional PAN to be omitted or empty', () => {
    const valid = step1Schema.safeParse({
      fullName: 'Rahul Sharma',
      dateOfBirth: '2000-01-01',
      sex: 'MALE',
      aadharNumber: '123456789012',
      contactNo: '+919876543210',
      email: 'rahul@example.com',
      address: '123 Main St, New Delhi',
      country: 'India',
      profession: 'Journalist'
    });
    expect(valid.success).toBe(true);
  });

  it('requires a valid 12-digit Aadhar number and strips spaces', () => {
    const withSpaces = step1Schema.safeParse({
      fullName: 'Rahul Sharma',
      dateOfBirth: '2000-01-01',
      sex: 'MALE',
      aadharNumber: '1234 5678 9012',
      contactNo: '+919876543210',
      email: 'rahul@example.com',
      address: '123 Main St, New Delhi',
      country: 'India',
      profession: 'Journalist'
    });
    expect(withSpaces.success).toBe(true);
    if (withSpaces.success) {
      expect(withSpaces.data.aadharNumber).toBe('123456789012');
    }

    const invalidShort = step1Schema.safeParse({
      fullName: 'Rahul Sharma',
      dateOfBirth: '2000-01-01',
      sex: 'MALE',
      aadharNumber: '12345678901', // 11 digits
      contactNo: '+919876543210',
      email: 'rahul@example.com',
      address: '123 Main St, New Delhi',
      country: 'India',
      profession: 'Journalist'
    });
    expect(invalidShort.success).toBe(false);

    const missingAadhar = step1Schema.safeParse({
      fullName: 'Rahul Sharma',
      dateOfBirth: '2000-01-01',
      sex: 'MALE',
      contactNo: '+919876543210',
      email: 'rahul@example.com',
      address: '123 Main St, New Delhi',
      country: 'India',
      profession: 'Journalist'
    });
    expect(missingAadhar.success).toBe(false);
  });

  it('rejects invalid PAN formats', () => {
    const invalid = step1Schema.safeParse({
      fullName: 'Rahul Sharma',
      dateOfBirth: '2000-01-01',
      sex: 'MALE',
      aadharNumber: '123456789012',
      pan: 'INVALIDPAN',
      contactNo: '+919876543210',
      email: 'rahul@example.com',
      address: '123 Main St',
      country: 'India',
      profession: 'Journalist'
    });
    expect(invalid.success).toBe(false);
  });

  it('requires phone in E.164 format with plus sign', () => {
    const invalidNoPlus = step1Schema.safeParse({
      fullName: 'Rahul Sharma',
      dateOfBirth: '2000-01-01',
      sex: 'MALE',
      aadharNumber: '123456789012',
      contactNo: '9876543210',
      email: 'rahul@example.com',
      address: '123 Main St',
      country: 'India',
      profession: 'Journalist'
    });
    expect(invalidNoPlus.success).toBe(false);
  });

  it('rejects +91 numbers with fewer than 10 digits (e.g. +91876545673)', () => {
    const res = step1Schema.safeParse({
      fullName: 'Rahul Sharma',
      dateOfBirth: '2000-01-01',
      sex: 'MALE',
      aadharNumber: '123456789012',
      contactNo: '+91876545673', // 9 digits
      email: 'rahul@example.com',
      address: '123 Main St',
      country: 'India',
      profession: 'Journalist'
    });
    expect(res.success).toBe(false);
    expect(res.error.issues[0].message).toContain('For India (+91), please enter a valid 10-digit mobile number');
  });

  it('rejects +91 numbers not starting with 6, 7, 8, or 9', () => {
    const res = step1Schema.safeParse({
      fullName: 'Rahul Sharma',
      dateOfBirth: '2000-01-01',
      sex: 'MALE',
      aadharNumber: '123456789012',
      contactNo: '+915555555555',
      email: 'rahul@example.com',
      address: '123 Main St',
      country: 'India',
      profession: 'Journalist'
    });
    expect(res.success).toBe(false);
  });

  it('accepts valid 10-digit +91 mobile numbers starting with 6, 7, 8, or 9', () => {
    for (const validPhone of ['+919876543210', '+918876543210', '+917876543210', '+916876543210']) {
      const res = step1Schema.safeParse({
        fullName: 'Rahul Sharma',
        dateOfBirth: '2000-01-01',
        sex: 'MALE',
        aadharNumber: '123456789012',
        contactNo: validPhone,
        email: 'rahul@example.com',
        address: '123 Main St',
        country: 'India',
        profession: 'Journalist'
      });
      expect(res.success).toBe(true);
    }
  });

  it('accepts valid international non-+91 numbers', () => {
    const res = step1Schema.safeParse({
      fullName: 'John Smith',
      dateOfBirth: '2000-01-01',
      sex: 'MALE',
      aadharNumber: '123456789012',
      contactNo: '+14155552671',
      email: 'john@example.com',
      address: '123 Market St, San Francisco',
      country: 'USA',
      profession: 'Editor'
    });
    expect(res.success).toBe(true);
  });
});

describe('Full Application cross-field validation', () => {
  const baseValid = {
    fullName: 'Pooja Verma',
    dateOfBirth: '1995-05-15',
    sex: 'FEMALE',
    aadharNumber: '123456789012',
    pan: 'ABCDE1234F',
    contactNo: '+919876543210',
    email: 'pooja@example.com',
    address: '45 Park Street, Kolkata',
    country: 'India',
    profession: 'Reporter',
    joinReason: 'I want to contribute my reporting skills to public welfare initiatives.',
    declarationName: 'pooja   verma', // Testing case-insensitive & collapsed whitespace
    place: 'Kolkata',
    ageConfirmed: true,
    noCriminalBackgroundDeclared: true,
    termsAccepted: true,
    termsVersion: CURRENT_TERMS_VERSION,
    privacyConsented: true,
    privacyVersion: CURRENT_PRIVACY_VERSION
  };

  it('validates a complete application and accepts matching declarationName with extra spaces', () => {
    const result = applicationSchema.safeParse(baseValid);
    expect(result.success).toBe(true);
  });

  it('rejects if declarationName does not match fullName', () => {
    const result = applicationSchema.safeParse({
      ...baseValid,
      declarationName: 'Different Name'
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toContain('declarationName');
    }
  });

  it('rejects if terms or privacy versions are mismatched', () => {
    const badTerms = step3Schema.safeParse({
      declarationName: 'Pooja Verma',
      place: 'Kolkata',
      ageConfirmed: true,
      noCriminalBackgroundDeclared: true,
      termsAccepted: true,
      termsVersion: 'old-version',
      privacyConsented: true,
      privacyVersion: CURRENT_PRIVACY_VERSION
    });
    expect(badTerms.success).toBe(false);
  });

  it('rejects if consents are false', () => {
    const badConsent = step3Schema.safeParse({
      declarationName: 'Pooja Verma',
      place: 'Kolkata',
      ageConfirmed: false,
      noCriminalBackgroundDeclared: true,
      termsAccepted: true,
      termsVersion: CURRENT_TERMS_VERSION,
      privacyConsented: true,
      privacyVersion: CURRENT_PRIVACY_VERSION
    });
    expect(badConsent.success).toBe(false);
  });
});

describe('formatPhone helper', () => {
  it('formats valid 10-digit Indian numbers with space grouping', () => {
    expect(formatPhone('+919876543210')).toBe('+91 98765 43210');
    expect(formatPhone('+918765432109')).toBe('+91 87654 32109');
    expect(formatPhone('+916123456789')).toBe('+91 61234 56789');
  });

  it('preserves existing non-matching or invalid records as-is', () => {
    expect(formatPhone('+91876545673')).toBe('+91876545673');
    expect(formatPhone('+14155552671')).toBe('+14155552671');
  });

  it('handles empty or missing phone gracefully', () => {
    expect(formatPhone('')).toBe('—');
    expect(formatPhone(null)).toBe('—');
    expect(formatPhone(undefined)).toBe('—');
  });
});

describe('formatDate and formatSex helpers', () => {
  it('formats YYYY-MM-DD to DD/MM/YYYY', () => {
    expect(formatDate('2000-01-15')).toBe('15/01/2000');
    expect(formatDate('1995-12-31')).toBe('31/12/1995');
    expect(formatDate('2026-11-27T10:30:00.000Z')).toBe('27/11/2026');
  });

  it('handles invalid or empty date gracefully', () => {
    expect(formatDate('')).toBe('—');
    expect(formatDate(null)).toBe('—');
    expect(formatDate('15/01/2000')).toBe('15/01/2000');
  });

  it('formats sex codes to human-readable labels', () => {
    expect(formatSex('FEMALE')).toBe('Female');
    expect(formatSex('F')).toBe('Female');
    expect(formatSex('MALE')).toBe('Male');
    expect(formatSex('M')).toBe('Male');
    expect(formatSex('OTHER')).toBe('Other');
    expect(formatSex('O')).toBe('Other');
    expect(formatSex('')).toBe('Not provided');
    expect(formatSex(null)).toBe('Not provided');
  });

  it('normalizes DD/MM/YYYY dates to ISO YYYY-MM-DD', () => {
    expect(normalizeISODate('15/08/1996')).toBe('1996-08-15');
    expect(normalizeISODate('01-01-2000')).toBe('2000-01-01');
    expect(normalizeISODate('1996-08-15')).toBe('1996-08-15');
    expect(normalizeISODate('')).toBe('');
  });

  it('accepts both DD/MM/YYYY and YYYY-MM-DD in step1Schema and outputs ISO date', () => {
    const fromDmy = step1Schema.safeParse({
      fullName: 'Rahul Sharma',
      dateOfBirth: '15/08/1996',
      sex: 'MALE',
      aadharNumber: '123456789012',
      contactNo: '+919876543210',
      email: 'rahul@example.com',
      address: '123 Main St',
      country: 'India',
      profession: 'Journalist'
    });
    expect(fromDmy.success).toBe(true);
    if (fromDmy.success) {
      expect(fromDmy.data.dateOfBirth).toBe('1996-08-15');
    }

    const fromIso = step1Schema.safeParse({
      fullName: 'Rahul Sharma',
      dateOfBirth: '1996-08-15',
      sex: 'MALE',
      aadharNumber: '123456789012',
      contactNo: '+919876543210',
      email: 'rahul@example.com',
      address: '123 Main St',
      country: 'India',
      profession: 'Journalist'
    });
    expect(fromIso.success).toBe(true);
    if (fromIso.success) {
      expect(fromIso.data.dateOfBirth).toBe('1996-08-15');
    }
  });
});

describe('formatAadhar helper', () => {
  it('formats 12-digit Aadhar number into 3 blocks of 4 digits', () => {
    expect(formatAadhar('123456789012')).toBe('1234 5678 9012');
    expect(formatAadhar('1234 5678 9012')).toBe('1234 5678 9012');
  });

  it('handles invalid or empty aadhar number gracefully', () => {
    expect(formatAadhar('')).toBe('—');
    expect(formatAadhar(null)).toBe('—');
    expect(formatAadhar(undefined)).toBe('—');
  });
});

describe('Step 2 References validation', () => {
  it('accepts omitted, empty, or blank references (references are optional)', () => {
    expect(step2Schema.safeParse({
      joinReason: 'Passionate about journalism and public interest causes.'
    }).success).toBe(true);

    expect(step2Schema.safeParse({
      joinReason: 'Passionate about journalism and public interest causes.',
      references: []
    }).success).toBe(true);

    const blankRes = step2Schema.safeParse({
      joinReason: 'Passionate about journalism and public interest causes.',
      references: [{ name: '', contact: '' }]
    });
    expect(blankRes.success).toBe(true);
    if (blankRes.success) {
      expect(blankRes.data.references).toEqual([]);
    }
  });

  it('accepts 1 or more valid references', () => {
    expect(step2Schema.safeParse({
      joinReason: 'Passionate about journalism and public interest causes.',
      references: [
        { name: 'Dr. S. K. Gupta', contact: '+919811122233' }
      ]
    }).success).toBe(true);

    expect(step2Schema.safeParse({
      joinReason: 'Passionate about journalism and public interest causes.',
      references: [
        { name: 'Dr. S. K. Gupta', contact: '+919811122233' },
        { name: 'Meena Joshi', contact: '+919822233344' }
      ]
    }).success).toBe(true);
  });

  it('rejects a partially filled reference (name without contact)', () => {
    const invalid = step2Schema.safeParse({
      joinReason: 'Passionate about journalism and public interest causes.',
      references: [
        { name: 'Dr. S. K. Gupta', contact: '' }
      ]
    });
    expect(invalid.success).toBe(false);
  });
});

describe('Blood group validation', () => {
  const base = {
    fullName: 'Rahul Sharma',
    dateOfBirth: '2000-01-01',
    sex: 'MALE',
    aadharNumber: '123456789012',
    contactNo: '+919876543210',
    email: 'rahul@example.com',
    address: '123 Main St',
    country: 'India',
    profession: 'Journalist'
  };

  it('accepts valid blood groups and allows blank/omitted', () => {
    expect(step1Schema.safeParse(base).success).toBe(true);
    const blank = step1Schema.safeParse({ ...base, bloodGroup: '' });
    expect(blank.success).toBe(true);
    if (blank.success) expect(blank.data.bloodGroup).toBeNull();

    for (const bg of ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']) {
      const res = step1Schema.safeParse({ ...base, bloodGroup: bg });
      expect(res.success).toBe(true);
      if (res.success) expect(res.data.bloodGroup).toBe(bg);
    }
  });

  it('rejects invalid blood group values', () => {
    expect(step1Schema.safeParse({ ...base, bloodGroup: 'Z+' }).success).toBe(false);
  });
});
