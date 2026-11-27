export async function findByIdempotencyKey(client, idempotencyKey) {
  const sql = `
    SELECT id, sr_no, idempotency_key, request_hash
    FROM applications
    WHERE idempotency_key = $1;
  `;
  const { rows } = await client.query(sql, [idempotencyKey]);
  return rows[0] || null;
}

export async function insertApplication(client, {
  id,
  idempotencyKey,
  requestHash,
  fullName,
  dateOfBirth,
  sex,
  panCiphertext,
  panIv,
  panTag,
  panLast4,
  contactNo,
  email,
  address,
  country,
  profession,
  nativePlace,
  officeAddressContact,
  educationalQualification,
  sscBoard,
  sscPercent,
  sscYear,
  hscBoard,
  hscPercent,
  hscYear,
  gradUniversity,
  gradPercent,
  gradDegree,
  gradYear,
  collegeName,
  hobbies,
  extracurricular,
  awardsCertificates,
  joinReason,
  referencesText,
  aadharNumber,
  declarationName,
  place,
  ageConfirmed,
  noCriminalBackgroundDeclared,
  termsAccepted,
  termsVersion,
  privacyConsented,
  privacyVersion
}) {
  const sql = `
    INSERT INTO applications (
      id,
      idempotency_key,
      request_hash,
      full_name,
      date_of_birth,
      sex,
      pan_ciphertext,
      pan_iv,
      pan_tag,
      pan_last4,
      contact_no,
      email,
      address,
      country,
      profession,
      native_place,
      office_address_contact,
      educational_qualification,
      ssc_board,
      ssc_percent,
      ssc_year,
      hsc_board,
      hsc_percent,
      hsc_year,
      grad_university,
      grad_percent,
      grad_degree,
      grad_year,
      college_name,
      hobbies,
      extracurricular,
      awards_certificates,
      join_reason,
      references_text,
      aadhar_number,
      declaration_name,
      place,
      age_confirmed,
      no_criminal_background_declared,
      terms_accepted,
      terms_version,
      privacy_consented,
      privacy_version
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
      $11, $12, $13, $14, $15, $16, $17, $18, $19, $20,
      $21, $22, $23, $24, $25, $26, $27, $28, $29, $30,
      $31, $32, $33, $34, $35, $36, $37, $38, $39, $40,
      $41, $42, $43
    )
    RETURNING id, sr_no, idempotency_key, created_at;
  `;

  const values = [
    id,
    idempotencyKey,
    requestHash,
    fullName,
    dateOfBirth,
    sex,
    panCiphertext,
    panIv,
    panTag,
    panLast4,
    contactNo,
    email,
    address,
    country,
    profession,
    nativePlace || null,
    officeAddressContact || null,
    educationalQualification || null,
    sscBoard || null,
    sscPercent || null,
    sscYear || null,
    hscBoard || null,
    hscPercent || null,
    hscYear || null,
    gradUniversity || null,
    gradPercent || null,
    gradDegree || null,
    gradYear || null,
    collegeName || null,
    hobbies || null,
    extracurricular || null,
    awardsCertificates || null,
    joinReason,
    referencesText || null,
    aadharNumber || null,
    declarationName,
    place,
    ageConfirmed,
    noCriminalBackgroundDeclared,
    termsAccepted,
    termsVersion,
    privacyConsented,
    privacyVersion
  ];

  const { rows } = await client.query(sql, values);
  return rows[0];
}

export async function insertApplicationFile(client, {
  applicationId,
  kind,
  objectKey,
  mimeType,
  sizeBytes,
  sha256
}) {
  const sql = `
    INSERT INTO application_files (
      application_id,
      kind,
      object_key,
      mime_type,
      size_bytes,
      sha256
    ) VALUES (
      $1, $2, $3, $4, $5, $6
    )
    RETURNING id, application_id, kind, object_key, created_at;
  `;

  const values = [
    applicationId,
    kind,
    objectKey,
    mimeType,
    sizeBytes,
    sha256
  ];

  const { rows } = await client.query(sql, values);
  return rows[0];
}
