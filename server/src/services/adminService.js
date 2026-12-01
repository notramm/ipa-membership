import { pool } from '../db/pool.js';
import { getObjectStream, deleteObject } from '../storage/s3Storage.js';
import { decryptPan } from '../utils/panCrypto.js';

export async function listApplications({ name = '', page = 1, limit = 20 }) {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
  const offset = (pageNum - 1) * limitNum;

  let countSql = 'SELECT COUNT(*) FROM applications';
  let querySql = `
    SELECT id, sr_no, full_name, contact_no, created_at
    FROM applications
  `;
  const params = [];

  if (name && name.trim()) {
    // Escape SQL wildcard characters % and _
    const escaped = name.trim().replace(/[%_\\]/g, '\\$&');
    params.push(`%${escaped}%`);
    const whereClause = ' WHERE full_name ILIKE $1';
    countSql += whereClause;
    querySql += whereClause;
  }

  querySql += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
  const queryParams = [...params, limitNum, offset];

  const countRes = await pool.query(countSql, params);
  const total = parseInt(countRes.rows[0].count, 10);

  const { rows } = await pool.query(querySql, queryParams);

  return {
    applications: rows.map(r => ({
      id: r.id,
      srNo: r.sr_no,
      fullName: r.full_name,
      contactNo: r.contact_no,
      createdAt: r.created_at
    })),
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(total / limitNum) || 1
  };
}

export async function getApplicationById(id) {
  const appSql = 'SELECT * FROM applications WHERE id = $1';
  const { rows: appRows } = await pool.query(appSql, [id]);
  if (appRows.length === 0) {
    const err = new Error('Application not found');
    err.status = 404;
    err.code = 'NOT_FOUND';
    throw err;
  }

  const app = appRows[0];

  const filesSql = 'SELECT id, kind, mime_type, size_bytes, created_at FROM application_files WHERE application_id = $1';
  const { rows: fileRows } = await pool.query(filesSql, [id]);

  return {
    id: app.id,
    srNo: app.sr_no,
    createdAt: app.created_at,
    fullName: app.full_name,
    dateOfBirth: app.date_of_birth,
    sex: app.sex,
    aadharNumber: app.aadhar_number || null,
    panMasked: app.pan_last4 ? `****${app.pan_last4}` : null,
    hasPan: !!app.pan_ciphertext,
    contactNo: app.contact_no,
    email: app.email,
    address: app.address,
    country: app.country,
    profession: app.profession,
    nativePlace: app.native_place,
    officeAddressContact: app.office_address_contact,
    educationalQualification: app.educational_qualification,
    sscBoard: app.ssc_board,
    sscPercent: app.ssc_percent,
    sscYear: app.ssc_year,
    hscBoard: app.hsc_board,
    hscPercent: app.hsc_percent,
    hscYear: app.hsc_year,
    gradUniversity: app.grad_university,
    gradPercent: app.grad_percent,
    gradDegree: app.grad_degree,
    gradYear: app.grad_year,
    collegeName: app.college_name,
    hobbies: app.hobbies,
    extracurricular: app.extracurricular,
    awardsCertificates: app.awards_certificates,
    joinReason: app.join_reason,
    referencesText: app.references_text,
    declarationName: app.declaration_name,
    place: app.place,
    declaredOn: app.declared_on,
    ageConfirmed: Boolean(app.age_confirmed),
    noCriminalBackgroundDeclared: Boolean(app.no_criminal_background_declared),
    termsAccepted: Boolean(app.terms_accepted),
    privacyConsented: Boolean(app.privacy_consented),
    termsVersion: app.terms_version,
    privacyVersion: app.privacy_version,
    consentedAt: app.consented_at,
    files: fileRows.map(f => ({
      id: f.id,
      kind: f.kind,
      mimeType: f.mime_type,
      sizeBytes: f.size_bytes,
      createdAt: f.created_at
    }))
  };
}

export async function getApplicationFileStream(applicationId, kind) {
  const normKind = kind.toUpperCase();
  const sql = `
    SELECT object_key, mime_type, size_bytes
    FROM application_files
    WHERE application_id = $1 AND kind = $2
  `;
  const { rows } = await pool.query(sql, [applicationId, normKind]);
  if (rows.length === 0) {
    const err = new Error(`File ${kind} not found for this application`);
    err.status = 404;
    err.code = 'FILE_NOT_FOUND';
    throw err;
  }

  const file = rows[0];
  const { stream } = await getObjectStream({ key: file.object_key });
  return {
    stream,
    mimeType: file.mime_type,
    sizeBytes: file.size_bytes
  };
}

export async function revealPan(applicationId, adminId) {
  const sql = `
    SELECT id, pan_ciphertext, pan_iv, pan_tag
    FROM applications
    WHERE id = $1
  `;
  const { rows } = await pool.query(sql, [applicationId]);
  if (rows.length === 0) {
    const err = new Error('Application not found');
    err.status = 404;
    err.code = 'NOT_FOUND';
    throw err;
  }

  const app = rows[0];
  if (!app.pan_ciphertext) {
    return { pan: null };
  }

  const pan = decryptPan({
    ciphertext: app.pan_ciphertext,
    iv: app.pan_iv,
    tag: app.pan_tag,
    applicationUuid: app.id
  });

  // Log admin id and application id only (rule 3: never log PAN itself)
  console.log(`[AUDIT] PAN revealed: Admin ID ${adminId} revealed PAN for application ID ${applicationId}`);

  return { pan };
}

export async function deleteApplication(applicationId, adminId) {
  // 1. Get object keys to delete from storage
  const fileSql = 'SELECT object_key FROM application_files WHERE application_id = $1';
  const { rows: fileRows } = await pool.query(fileSql, [applicationId]);
  const objectKeys = fileRows.map(r => r.object_key);

  // 2. Delete database row first (cascade deletes application_files)
  const delSql = 'DELETE FROM applications WHERE id = $1 RETURNING id, sr_no';
  const { rows: delRows } = await pool.query(delSql, [applicationId]);

  if (delRows.length === 0) {
    const err = new Error('Application not found');
    err.status = 404;
    err.code = 'NOT_FOUND';
    throw err;
  }

  // 3. Delete objects from S3 storage
  const failedKeys = [];
  for (const key of objectKeys) {
    try {
      await deleteObject({ key });
    } catch (err) {
      failedKeys.push(key);
      console.error(`[STORAGE_DELETE_FAIL] Failed to delete object ${key}: ${err.message}`);
    }
  }

  // 4. Audit log
  console.log(
    `[AUDIT] Application deleted: Admin ID ${adminId} deleted application ID ${applicationId} (SR: ${delRows[0].sr_no})` +
    (failedKeys.length > 0 ? ` with failed storage keys: ${failedKeys.join(', ')}` : '')
  );

  return { success: true };
}
