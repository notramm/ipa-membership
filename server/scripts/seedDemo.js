import sharp from 'sharp';
import { CURRENT_TERMS_VERSION, CURRENT_PRIVACY_VERSION } from '@ipa/shared';
import { pool } from '../src/db/pool.js';
import { ensureBucket } from '../src/storage/s3Storage.js';
import { submitApplication } from '../src/services/applicationService.js';

const DEMO_APPLICATIONS = [
  {
    idempotencyKey: '11111111-1111-4111-8111-000000000001',
    accent: '#1e3a5f',
    initials: 'AK',
    data: {
      fullName: 'Aarav Kulkarni',
      dateOfBirth: '1991-06-14',
      sex: 'MALE',
      bloodGroup: 'B+',
      aadharNumber: '900000000001',
      pan: 'DEMOQ1001A',
      contactNo: '+919800000001',
      email: 'aarav.kulkarni@example.com',
      address: 'Flat 304, Shanti Residency, Shanti Park, Mira Road East, Thane - 401107',
      country: 'India',
      profession: 'Senior Reporter',
      nativePlace: 'Satara, Maharashtra',
      officeAddressContact: 'Office 12, Navjyoti Press Bureau, Mira Road East, +919800000101',
      educationalQualification: 'M.A. (Journalism & Mass Communication)',
      joinReason: 'I want to collaborate with fellow journalists in Mira-Bhayandar to strengthen ethical local reporting and community awareness.',
      references: [
        { name: 'Vikram Sawant', contact: '+919800000201' },
        { name: 'Neha Joshi', contact: '+919800000202' }
      ],
      declarationName: 'Aarav Kulkarni',
      place: 'Mira Road',
      ageConfirmed: true,
      noCriminalBackgroundDeclared: true,
      termsAccepted: true,
      termsVersion: CURRENT_TERMS_VERSION,
      privacyConsented: true,
      privacyVersion: CURRENT_PRIVACY_VERSION
    }
  },
  {
    idempotencyKey: '11111111-1111-4111-8111-000000000002',
    accent: '#7c2d12',
    initials: 'SD',
    data: {
      fullName: 'Sneha Deshmukh',
      dateOfBirth: '1994-11-22',
      sex: 'FEMALE',
      bloodGroup: 'O+',
      aadharNumber: '900000000002',
      pan: 'DEMOQ2002B',
      contactNo: '+919800000002',
      email: 'sneha.deshmukh@example.com',
      address: '202, Sai Krupa CHS, Maxus Mall Road, Bhayandar West, Thane - 401101',
      country: 'India',
      profession: 'Digital Media Journalist',
      nativePlace: '',
      officeAddressContact: 'Metro Pulse Digital Desk, Bhayandar West, +919800000102',
      educationalQualification: 'B.Com',
      joinReason: 'Joining to connect with experienced media professionals and contribute responsible digital journalism for civic issues.',
      references: [
        { name: 'Anjali Gokhale', contact: '+919800000203' }
      ],
      declarationName: 'Sneha Deshmukh',
      place: 'Bhayandar',
      ageConfirmed: true,
      noCriminalBackgroundDeclared: true,
      termsAccepted: true,
      termsVersion: CURRENT_TERMS_VERSION,
      privacyConsented: true,
      privacyVersion: CURRENT_PRIVACY_VERSION
    }
  },
  {
    idempotencyKey: '11111111-1111-4111-8111-000000000003',
    accent: '#14532d',
    initials: 'IS',
    data: {
      fullName: 'Imran Shaikh',
      dateOfBirth: '1989-03-08',
      sex: 'MALE',
      bloodGroup: 'A+',
      aadharNumber: '900000000003',
      pan: null,
      contactNo: '+919800000003',
      email: 'imran.shaikh@example.com',
      address: 'Room 14, Crescent Building, Naya Nagar, Mira Road East, Thane - 401107',
      country: 'India',
      profession: 'Photojournalist',
      nativePlace: 'Nashik, Maharashtra',
      officeAddressContact: 'Freelance Press Desk, Mira Road East',
      educationalQualification: 'B.A. (Political Science)',
      joinReason: 'As a local photojournalist, I want to be part of a united association that supports press safety, training, and mutual cooperation.',
      references: [],
      declarationName: 'Imran Shaikh',
      place: 'Mira Road',
      ageConfirmed: true,
      noCriminalBackgroundDeclared: true,
      termsAccepted: true,
      termsVersion: CURRENT_TERMS_VERSION,
      privacyConsented: true,
      privacyVersion: CURRENT_PRIVACY_VERSION
    }
  },
  {
    idempotencyKey: '11111111-1111-4111-8111-000000000004',
    accent: '#4c1d95',
    initials: 'PN',
    data: {
      fullName: 'Priya Nair',
      dateOfBirth: '1997-08-30',
      sex: 'FEMALE',
      bloodGroup: 'AB+',
      aadharNumber: '900000000004',
      pan: 'DEMOQ4004D',
      contactNo: '+919800000004',
      email: 'priya.nair@example.com',
      address: 'B-501, Evershine Garden, Navghar Road, Bhayandar East, Thane - 401105',
      country: 'India',
      profession: 'Content Editor',
      nativePlace: 'Thrissur, Kerala',
      officeAddressContact: 'Coastal Times Editorial, Bhayandar East, +919800000104',
      educationalQualification: 'B.Sc. (IT)',
      joinReason: 'I would like to participate in journalism workshops, uphold editorial standards, and work on public-interest stories with IPA members.',
      references: [
        { name: 'Suresh Menon', contact: '+919800000204' },
        { name: 'Kavita Rao', contact: '+919800000205' }
      ],
      declarationName: 'Priya Nair',
      place: 'Bhayandar',
      ageConfirmed: true,
      noCriminalBackgroundDeclared: true,
      termsAccepted: true,
      termsVersion: CURRENT_TERMS_VERSION,
      privacyConsented: true,
      privacyVersion: CURRENT_PRIVACY_VERSION
    }
  },
  {
    idempotencyKey: '11111111-1111-4111-8111-000000000005',
    accent: '#0f766e',
    initials: 'RP',
    data: {
      fullName: 'Rohan Patil',
      dateOfBirth: '1999-01-19',
      sex: 'MALE',
      bloodGroup: 'O-',
      aadharNumber: '900000000005',
      pan: null,
      contactNo: '+919800000005',
      email: 'rohan.patil@example.com',
      address: '108, Laxmi Chambers, Kashimira, Mira-Bhayandar, Thane - 401104',
      country: 'India',
      profession: 'Field Correspondent',
      nativePlace: 'Kolhapur, Maharashtra',
      officeAddressContact: '',
      educationalQualification: '12th (HSC)',
      joinReason: 'Starting my career in ground reporting and looking forward to mentorship from senior journalists and contributing to local news coverage.',
      references: [],
      declarationName: 'Rohan Patil',
      place: 'Mira-Bhayandar',
      ageConfirmed: true,
      noCriminalBackgroundDeclared: true,
      termsAccepted: true,
      termsVersion: CURRENT_TERMS_VERSION,
      privacyConsented: true,
      privacyVersion: CURRENT_PRIVACY_VERSION
    }
  }
];

function escapeXml(str) {
  return String(str).replace(/[<>&'"]/g, c => ({
    '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;'
  }[c]));
}

async function makePhotoBuffer(name, initials, accent) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="480" height="560" viewBox="0 0 480 560">
      <rect width="480" height="560" fill="#eef2f6"/>
      <rect x="0" y="0" width="480" height="16" fill="${accent}"/>
      <circle cx="240" cy="195" r="90" fill="${accent}" opacity="0.18"/>
      <circle cx="240" cy="195" r="78" fill="${accent}"/>
      <text x="240" y="218" text-anchor="middle" font-family="Arial, sans-serif" font-size="68" font-weight="bold" fill="#ffffff">${escapeXml(initials)}</text>
      <path d="M95 450 C95 340, 385 340, 385 450 Z" fill="${accent}" opacity="0.88"/>
      <rect x="0" y="468" width="480" height="92" fill="#ffffff"/>
      <text x="240" y="505" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="#1e293b">${escapeXml(name)}</text>
      <text x="240" y="534" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="#64748b">DEMO APPLICANT PHOTO</text>
    </svg>`;
  return sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toBuffer();
}

async function makeAadharBuffer(data) {
  const formatted = data.aadharNumber.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
      <rect width="640" height="400" rx="18" fill="#ffffff" stroke="#cbd5e1" stroke-width="4"/>
      <rect x="0" y="0" width="640" height="18" fill="#ff9933"/>
      <rect x="0" y="18" width="640" height="14" fill="#ffffff"/>
      <rect x="0" y="32" width="640" height="18" fill="#138808"/>
      <text x="320" y="88" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="#1e293b">SAMPLE AADHAR CARD (DEMO)</text>
      <rect x="44" y="120" width="120" height="145" rx="8" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
      <text x="104" y="198" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#475569">PHOTO</text>
      <text x="195" y="158" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="#0f172a">${escapeXml(data.fullName)}</text>
      <text x="195" y="198" font-family="Arial, sans-serif" font-size="18" fill="#334155">DOB: ${escapeXml(data.dateOfBirth)}</text>
      <text x="195" y="232" font-family="Arial, sans-serif" font-size="18" fill="#334155">Sex: ${escapeXml(data.sex)}</text>
      <line x1="36" y1="300" x2="604" y2="300" stroke="#dc2626" stroke-width="3"/>
      <text x="320" y="346" text-anchor="middle" font-family="monospace" font-size="32" font-weight="bold" fill="#0f172a" letter-spacing="3">${escapeXml(formatted)}</text>
      <text x="320" y="378" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" fill="#64748b">SYNTHETIC DEMO RECORD — NOT A REAL ID</text>
    </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function makePanBuffer(data) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
      <rect width="640" height="400" rx="18" fill="#dbeafe" stroke="#60a5fa" stroke-width="4"/>
      <rect x="0" y="0" width="640" height="68" fill="#1e3a8a"/>
      <text x="320" y="42" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#ffffff">SAMPLE PAN CARD (DEMO)</text>
      <text x="48" y="130" font-family="Arial, sans-serif" font-size="15" fill="#1e3a8a">Name</text>
      <text x="48" y="162" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="#0f172a">${escapeXml(data.fullName.toUpperCase())}</text>
      <text x="48" y="212" font-family="Arial, sans-serif" font-size="15" fill="#1e3a8a">Date of Birth</text>
      <text x="48" y="242" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#0f172a">${escapeXml(data.dateOfBirth)}</text>
      <text x="48" y="294" font-family="Arial, sans-serif" font-size="15" fill="#1e3a8a">Permanent Account Number (Sample)</text>
      <text x="48" y="334" font-family="monospace" font-size="34" font-weight="bold" fill="#1e3a8a" letter-spacing="4">${escapeXml(data.pan)}</text>
      <text x="320" y="378" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" fill="#475569">SYNTHETIC DEMO RECORD — NOT A REAL ID</text>
    </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function main() {
  await ensureBucket();

  for (const item of DEMO_APPLICATIONS) {
    const photoBuf = await makePhotoBuffer(item.data.fullName, item.initials, item.accent);
    const aadharBuf = await makeAadharBuffer(item.data);
    const panBuf = item.data.pan ? await makePanBuffer(item.data) : null;

    const files = {
      photo: [{ buffer: photoBuf, mimetype: 'image/jpeg', originalname: 'demo-photo.jpg' }],
      aadhar: [{ buffer: aadharBuf, mimetype: 'image/png', originalname: 'demo-aadhar.png' }],
      ...(panBuf ? { pan: [{ buffer: panBuf, mimetype: 'image/png', originalname: 'demo-pan.png' }] } : {})
    };

    const result = await submitApplication({
      dataJson: JSON.stringify(item.data),
      files,
      idempotencyKey: item.idempotencyKey
    });

    console.log(`[seedDemo] ${result.replay ? 'Already exists' : 'Created'} ${result.srNo} — ${item.data.fullName} (Blood Group: ${item.data.bloodGroup}, PAN: ${item.data.pan ? 'Yes' : 'No'}, Refs: ${item.data.references.length})`);
  }
}

main()
  .catch(err => {
    console.error('[seedDemo] Error:', err.message, err.fields || '');
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
