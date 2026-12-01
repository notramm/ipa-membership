import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import sharp from 'sharp';
import crypto from 'node:crypto';
import { app } from '../src/app.js';
import { pool } from '../src/db/pool.js';
import { CURRENT_TERMS_VERSION, CURRENT_PRIVACY_VERSION } from '@ipa/shared';
import { decryptPan } from '../src/utils/panCrypto.js';
import { ensureBucket } from '../src/storage/s3Storage.js';

describe('Submission API (POST /api/v1/applications)', () => {
  let validPhotoBuffer;
  let validSignatureBuffer;
  let smallPhotoBuffer;

  beforeAll(async () => {
    await ensureBucket();

    // Create a 400x400 valid JPEG for photo
    validPhotoBuffer = await sharp({
      create: {
        width: 400,
        height: 400,
        channels: 3,
        background: { r: 50, g: 100, b: 150 }
      }
    }).jpeg().toBuffer();

    // Create a 200x100 valid PNG for signature
    validSignatureBuffer = await sharp({
      create: {
        width: 200,
        height: 100,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      }
    }).png().toBuffer();

    // Create a 150x150 small image (below 300x300 minimum for photo)
    smallPhotoBuffer = await sharp({
      create: {
        width: 150,
        height: 150,
        channels: 3,
        background: { r: 200, g: 200, b: 200 }
      }
    }).jpeg().toBuffer();
  });

  afterAll(async () => {
    await pool.end();
  });

  const getValidPayload = () => ({
    fullName: 'Ananya Roy',
    dateOfBirth: '1998-04-12',
    sex: 'FEMALE',
    aadharNumber: '123456789012',
    pan: 'ABCDE1234F',
    contactNo: '+919876543210',
    email: 'ananya@example.com',
    address: '12 Baker Street, Pune',
    country: 'India',
    profession: 'Correspondent',
    joinReason: 'Passionate about objective media and societal engagement.',
    declarationName: 'ananya roy',
    place: 'Pune',
    ageConfirmed: true,
    noCriminalBackgroundDeclared: true,
    termsAccepted: true,
    termsVersion: CURRENT_TERMS_VERSION,
    privacyConsented: true,
    privacyVersion: CURRENT_PRIVACY_VERSION
  });

  it('successfully submits valid application and returns 201 with S.R. No.', async () => {
    const idempotencyKey = crypto.randomUUID();
    const payload = getValidPayload();

    const res = await request(app)
      .post('/api/v1/applications')
      .set('Idempotency-Key', idempotencyKey)
      .field('data', JSON.stringify(payload))
      .attach('photo', validPhotoBuffer, 'portrait.jpg')
      .attach('signature', validSignatureBuffer, 'signature.png')
      .attach('aadhar', validSignatureBuffer, 'aadhar.png');

    expect(res.status).toBe(201);
    expect(res.body.data).toHaveProperty('srNo');
    expect(res.body.data.srNo).toMatch(/^IPA-\d{4}-\d{6}$/);

    // Verify PAN is encrypted in the database
    const { rows } = await pool.query(
      'SELECT id, pan_ciphertext, pan_iv, pan_tag, pan_last4 FROM applications WHERE idempotency_key = $1',
      [idempotencyKey]
    );
    expect(rows.length).toBe(1);
    const row = rows[0];
    expect(row.pan_last4).toBe('234F');
    expect(row.pan_ciphertext).not.toBeNull();
    // Raw PAN should never be stored in plain text
    expect(row.pan_ciphertext.toString('utf-8')).not.toContain('ABCDE1234F');

    // Verify decryption
    const decrypted = decryptPan({
      ciphertext: row.pan_ciphertext,
      iv: row.pan_iv,
      tag: row.pan_tag,
      applicationUuid: row.id
    });
    expect(decrypted).toBe('ABCDE1234F');
  });

  it('replays 200 with the same S.R. No. when the same idempotency key and payload are submitted', async () => {
    const idempotencyKey = crypto.randomUUID();
    const payload = getValidPayload();

    // First request
    const res1 = await request(app)
      .post('/api/v1/applications')
      .set('Idempotency-Key', idempotencyKey)
      .field('data', JSON.stringify(payload))
      .attach('photo', validPhotoBuffer, 'portrait.jpg')
      .attach('signature', validSignatureBuffer, 'signature.png')
      .attach('aadhar', validSignatureBuffer, 'aadhar.png');
    expect(res1.status).toBe(201);
    const srNo1 = res1.body.data.srNo;

    // Second request (replay)
    const res2 = await request(app)
      .post('/api/v1/applications')
      .set('Idempotency-Key', idempotencyKey)
      .field('data', JSON.stringify(payload))
      .attach('photo', validPhotoBuffer, 'portrait.jpg')
      .attach('signature', validSignatureBuffer, 'signature.png')
      .attach('aadhar', validSignatureBuffer, 'aadhar.png');
    expect(res2.status).toBe(200);
    expect(res2.body.data.srNo).toBe(srNo1);
  });

  it('returns 409 Conflict if idempotency key is reused with modified payload', async () => {
    const idempotencyKey = crypto.randomUUID();
    const payload = getValidPayload();

    const res1 = await request(app)
      .post('/api/v1/applications')
      .set('Idempotency-Key', idempotencyKey)
      .field('data', JSON.stringify(payload))
      .attach('photo', validPhotoBuffer, 'portrait.jpg')
      .attach('signature', validSignatureBuffer, 'signature.png')
      .attach('aadhar', validSignatureBuffer, 'aadhar.png');
    expect(res1.status).toBe(201);

    // Reusing the same key with different name
    const modifiedPayload = {
      ...payload,
      fullName: 'Different Name',
      declarationName: 'Different Name'
    };

    const res2 = await request(app)
      .post('/api/v1/applications')
      .set('Idempotency-Key', idempotencyKey)
      .field('data', JSON.stringify(modifiedPayload))
      .attach('photo', validPhotoBuffer, 'portrait.jpg')
      .attach('signature', validSignatureBuffer, 'signature.png')
      .attach('aadhar', validSignatureBuffer, 'aadhar.png');

    expect(res2.status).toBe(409);
    expect(res2.body.error.code).toBe('IDEMPOTENCY_CONFLICT');
  });

  it('rejects photo smaller than 300x300 pixels with 400', async () => {
    const idempotencyKey = crypto.randomUUID();
    const payload = getValidPayload();

    const res = await request(app)
      .post('/api/v1/applications')
      .set('Idempotency-Key', idempotencyKey)
      .field('data', JSON.stringify(payload))
      .attach('photo', smallPhotoBuffer, 'portrait.jpg')
      .attach('signature', validSignatureBuffer, 'signature.png')
      .attach('aadhar', validSignatureBuffer, 'aadhar.png');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('IMAGE_DIMENSIONS_TOO_SMALL');
  });

  it('rejects non-image fake file renamed to .jpg (magic bytes check)', async () => {
    const idempotencyKey = crypto.randomUUID();
    const payload = getValidPayload();
    const fakeImageBuffer = Buffer.from('This is a text file, not a real image', 'utf-8');

    const res = await request(app)
      .post('/api/v1/applications')
      .set('Idempotency-Key', idempotencyKey)
      .field('data', JSON.stringify(payload))
      .attach('photo', fakeImageBuffer, 'portrait.jpg')
      .attach('signature', validSignatureBuffer, 'signature.png')
      .attach('aadhar', validSignatureBuffer, 'aadhar.png');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_FILE_TYPE');
  });

  it('returns 409 VERSION_CHANGED if termsVersion is outdated', async () => {
    const idempotencyKey = crypto.randomUUID();
    const payload = {
      ...getValidPayload(),
      termsVersion: 'old-draft'
    };

    const res = await request(app)
      .post('/api/v1/applications')
      .set('Idempotency-Key', idempotencyKey)
      .field('data', JSON.stringify(payload))
      .attach('photo', validPhotoBuffer, 'portrait.jpg')
      .attach('signature', validSignatureBuffer, 'signature.png')
      .attach('aadhar', validSignatureBuffer, 'aadhar.png');

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('VERSION_CHANGED');
  });

  it('rejects missing Idempotency-Key header with 400', async () => {
    const payload = getValidPayload();

    const res = await request(app)
      .post('/api/v1/applications')
      .field('data', JSON.stringify(payload))
      .attach('photo', validPhotoBuffer, 'portrait.jpg')
      .attach('signature', validSignatureBuffer, 'signature.png')
      .attach('aadhar', validSignatureBuffer, 'aadhar.png');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('IDEMPOTENCY_KEY_REQUIRED');
  });

  it('successfully submits application with optional PAN card image attached', async () => {
    const idempotencyKey = crypto.randomUUID();
    const payload = getValidPayload();

    const res = await request(app)
      .post('/api/v1/applications')
      .set('Idempotency-Key', idempotencyKey)
      .field('data', JSON.stringify(payload))
      .attach('photo', validPhotoBuffer, 'portrait.jpg')
      .attach('signature', validSignatureBuffer, 'signature.png')
      .attach('aadhar', validSignatureBuffer, 'aadhar.png')
      .attach('pan', validSignatureBuffer, 'pan.png');

    expect(res.status).toBe(201);
    const { rows: appRows } = await pool.query('SELECT id FROM applications WHERE idempotency_key = $1', [idempotencyKey]);
    const { rows: fileRows } = await pool.query('SELECT kind FROM application_files WHERE application_id = $1 ORDER BY kind', [appRows[0].id]);
    expect(fileRows.map(r => r.kind)).toEqual(['PHOTO', 'SIGNATURE', 'AADHAR', 'PAN']);
  });
});
