import crypto from 'node:crypto';
import {
  applicationSchema,
  CURRENT_TERMS_VERSION,
  CURRENT_PRIVACY_VERSION
} from '@ipa/shared';
import { pool } from '../db/pool.js';
import {
  findByIdempotencyKey,
  insertApplication,
  insertApplicationFile
} from '../repositories/applicationRepository.js';
import { processImage } from '../middleware/upload.js';
import { encryptPan } from '../utils/panCrypto.js';
import { computeRequestHash } from '../utils/requestHash.js';
import { putObject, deleteObject } from '../storage/s3Storage.js';

export async function submitApplication({ dataJson, files, idempotencyKey }) {
  // 1. Validate Idempotency-Key
  if (!idempotencyKey || typeof idempotencyKey !== 'string') {
    const err = new Error('Idempotency-Key header is required');
    err.status = 400;
    err.code = 'IDEMPOTENCY_KEY_REQUIRED';
    throw err;
  }

  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(idempotencyKey)) {
    const err = new Error('Idempotency-Key must be a valid UUID');
    err.status = 400;
    err.code = 'INVALID_IDEMPOTENCY_KEY';
    throw err;
  }

  // 2. Parse JSON data and check versions
  let rawData;
  try {
    rawData = typeof dataJson === 'string' ? JSON.parse(dataJson) : dataJson;
  } catch {
    const err = new Error('Invalid JSON data provided');
    err.status = 400;
    err.code = 'INVALID_JSON';
    throw err;
  }

  // Check version changes first per docs/API.md (returns 409 VERSION_CHANGED)
  if (rawData?.termsVersion && rawData.termsVersion !== CURRENT_TERMS_VERSION) {
    const err = new Error('Terms version has changed. Please refresh and review.');
    err.status = 409;
    err.code = 'VERSION_CHANGED';
    throw err;
  }
  if (rawData?.privacyVersion && rawData.privacyVersion !== CURRENT_PRIVACY_VERSION) {
    const err = new Error('Privacy notice version has changed. Please refresh and review.');
    err.status = 409;
    err.code = 'VERSION_CHANGED';
    throw err;
  }

  const parsed = applicationSchema.safeParse(rawData);
  if (!parsed.success) {
    const issues = parsed.error.issues.map(i => ({
      field: i.path.join('.'),
      message: i.message
    }));
    const err = new Error('Validation failed');
    err.status = 400;
    err.code = 'VALIDATION_ERROR';
    err.fields = issues;
    throw err;
  }

  const data = parsed.data;

  // 4. Verify and process uploaded images
  const photoFile = files?.photo?.[0];
  const signatureFile = files?.signature?.[0];
  const aadharFile = files?.aadhar?.[0];
  const panFile = files?.pan?.[0];

  if (!photoFile) {
    const err = new Error('Please upload a recent photograph of yourself.');
    err.status = 400;
    err.code = 'PHOTO_REQUIRED';
    throw err;
  }

  if (!signatureFile) {
    const err = new Error('Please upload an image of your signature.');
    err.status = 400;
    err.code = 'SIGNATURE_REQUIRED';
    throw err;
  }

  if (!aadharFile) {
    const err = new Error('Please upload your Aadhar card image.');
    err.status = 400;
    err.code = 'AADHAR_REQUIRED';
    throw err;
  }

  const processedPhoto = await processImage(photoFile, 'PHOTO');
  const processedSignature = await processImage(signatureFile, 'SIGNATURE');
  const processedAadhar = await processImage(aadharFile, 'AADHAR');
  const processedPan = panFile ? await processImage(panFile, 'PAN') : null;

  // 5. Compute request hash
  const requestHash = computeRequestHash(data, {
    photo: processedPhoto,
    signature: processedSignature,
    aadhar: processedAadhar,
    ...(processedPan ? { pan: processedPan } : {})
  });

  // 6. Check existing idempotency key
  const existing = await findByIdempotencyKey(pool, idempotencyKey);
  if (existing) {
    if (existing.request_hash === requestHash) {
      return { srNo: existing.sr_no, replay: true };
    } else {
      const err = new Error('Idempotency key was previously used with different data');
      err.status = 409;
      err.code = 'IDEMPOTENCY_CONFLICT';
      throw err;
    }
  }

  // 7. Prepare application record and encrypt PAN
  const applicationId = crypto.randomUUID();
  const panEncrypted = encryptPan(data.pan, applicationId);

  // 8. Upload objects to S3
  const photoObjectKey = `applications/${applicationId}/photo-${crypto.randomUUID()}.${processedPhoto.extension}`;
  const signatureObjectKey = `applications/${applicationId}/signature-${crypto.randomUUID()}.${processedSignature.extension}`;
  const aadharObjectKey = `applications/${applicationId}/aadhar-${crypto.randomUUID()}.${processedAadhar.extension}`;
  const panObjectKey = processedPan
    ? `applications/${applicationId}/pan-${crypto.randomUUID()}.${processedPan.extension}`
    : null;
  const uploadedKeys = [];

  try {
    await putObject({
      key: photoObjectKey,
      body: processedPhoto.buffer,
      contentType: processedPhoto.mimeType
    });
    uploadedKeys.push(photoObjectKey);

    await putObject({
      key: signatureObjectKey,
      body: processedSignature.buffer,
      contentType: processedSignature.mimeType
    });
    uploadedKeys.push(signatureObjectKey);

    await putObject({
      key: aadharObjectKey,
      body: processedAadhar.buffer,
      contentType: processedAadhar.mimeType
    });
    uploadedKeys.push(aadharObjectKey);

    if (processedPan && panObjectKey) {
      await putObject({
        key: panObjectKey,
        body: processedPan.buffer,
        contentType: processedPan.mimeType
      });
      uploadedKeys.push(panObjectKey);
    }
  } catch (err) {
    for (const key of uploadedKeys) {
      await deleteObject({ key }).catch(() => {});
    }
    console.error(`[STORAGE_ERROR] Upload failed: ${err.message}`);
    const uploadErr = new Error('We could not securely store your uploaded documents at this moment. Please check your connection and try again.');
    uploadErr.status = 502;
    uploadErr.code = 'STORAGE_ERROR';
    throw uploadErr;
  }

  // 9. Database Transaction
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let referencesText = data.referencesText;
    if (!referencesText && Array.isArray(data.references) && data.references.length > 0) {
      referencesText = data.references.map((r, i) => `${i + 1}. ${r.name.trim()} (${r.contact.trim()})`).join('\n');
    }

    const appRow = await insertApplication(client, {
      id: applicationId,
      idempotencyKey,
      requestHash,
      fullName: data.fullName,
      dateOfBirth: data.dateOfBirth,
      sex: data.sex,
      panCiphertext: panEncrypted.ciphertext,
      panIv: panEncrypted.iv,
      panTag: panEncrypted.tag,
      panLast4: panEncrypted.last4,
      contactNo: data.contactNo,
      email: data.email,
      address: data.address,
      country: data.country,
      profession: data.profession,
      nativePlace: data.nativePlace,
      officeAddressContact: data.officeAddressContact,
      educationalQualification: data.educationalQualification,
      sscBoard: data.sscBoard,
      sscPercent: data.sscPercent,
      sscYear: data.sscYear,
      hscBoard: data.hscBoard,
      hscPercent: data.hscPercent,
      hscYear: data.hscYear,
      gradUniversity: data.gradUniversity,
      gradPercent: data.gradPercent,
      gradDegree: data.gradDegree,
      gradYear: data.gradYear,
      collegeName: data.collegeName,
      hobbies: data.hobbies,
      extracurricular: data.extracurricular,
      awardsCertificates: data.awardsCertificates,
      joinReason: data.joinReason,
      referencesText,
      aadharNumber: data.aadharNumber || null,
      declarationName: data.declarationName,
      place: data.place,
      ageConfirmed: data.ageConfirmed,
      noCriminalBackgroundDeclared: data.noCriminalBackgroundDeclared,
      termsAccepted: data.termsAccepted,
      termsVersion: data.termsVersion,
      privacyConsented: data.privacyConsented,
      privacyVersion: data.privacyVersion
    });

    await insertApplicationFile(client, {
      applicationId,
      kind: 'PHOTO',
      objectKey: photoObjectKey,
      mimeType: processedPhoto.mimeType,
      sizeBytes: processedPhoto.sizeBytes,
      sha256: processedPhoto.sha256
    });

    await insertApplicationFile(client, {
      applicationId,
      kind: 'SIGNATURE',
      objectKey: signatureObjectKey,
      mimeType: processedSignature.mimeType,
      sizeBytes: processedSignature.sizeBytes,
      sha256: processedSignature.sha256
    });

    await insertApplicationFile(client, {
      applicationId,
      kind: 'AADHAR',
      objectKey: aadharObjectKey,
      mimeType: processedAadhar.mimeType,
      sizeBytes: processedAadhar.sizeBytes,
      sha256: processedAadhar.sha256
    });

    if (processedPan && panObjectKey) {
      await insertApplicationFile(client, {
        applicationId,
        kind: 'PAN',
        objectKey: panObjectKey,
        mimeType: processedPan.mimeType,
        sizeBytes: processedPan.sizeBytes,
        sha256: processedPan.sha256
      });
    }

    await client.query('COMMIT');
    return { srNo: appRow.sr_no, replay: false };
  } catch (err) {
    await client.query('ROLLBACK');

    // Clean up uploaded objects on failure
    for (const key of uploadedKeys) {
      await deleteObject({ key }).catch(() => {});
    }

    // Handle concurrent retry collision
    if (err.code === '23505' && err.constraint === 'applications_idempotency_key_key') {
      const concurrentExisting = await findByIdempotencyKey(pool, idempotencyKey);
      if (concurrentExisting && concurrentExisting.request_hash === requestHash) {
        return { srNo: concurrentExisting.sr_no, replay: true };
      }
      const conflictErr = new Error('Idempotency key was previously used with different data');
      conflictErr.status = 409;
      conflictErr.code = 'IDEMPOTENCY_CONFLICT';
      throw conflictErr;
    }

    throw err;
  } finally {
    client.release();
  }
}
