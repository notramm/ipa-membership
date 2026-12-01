import multer from 'multer';
import sharp from 'sharp';
import crypto from 'node:crypto';
import { LIMITS } from '@ipa/shared';

const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: {
    fileSize: LIMITS.PHOTO_MAX_BYTES, // 2MB max for any file
    files: 4, // photo + signature + aadhar + optional pan
    fields: 5,
    fieldSize: 100 * 1024 // 100KB for JSON data string
  }
});

export const uploadFields = upload.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'signature', maxCount: 1 },
  { name: 'aadhar', maxCount: 1 },
  { name: 'pan', maxCount: 1 }
]);

/**
 * Checks magic bytes of a buffer to detect JPEG or PNG
 */
export function detectMimeType(buffer) {
  if (!buffer || buffer.length < 8) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }

  return null;
}

/**
 * Validates, strips EXIF, auto-rotates, and re-encodes the image using sharp
 */
export async function processImage(file, kind) {
  const friendlyKind = kind === 'PHOTO'
    ? 'photograph'
    : kind === 'AADHAR'
      ? 'Aadhar card image'
      : kind === 'PAN'
        ? 'PAN card image'
        : 'signature';

  if (!file || !file.buffer) {
    const err = new Error(`Please upload your ${friendlyKind}.`);
    err.status = 400;
    err.code = 'FILE_REQUIRED';
    throw err;
  }

  // 1. Check size limits
  const maxBytes = kind === 'PHOTO'
    ? LIMITS.PHOTO_MAX_BYTES
    : kind === 'AADHAR'
      ? LIMITS.AADHAR_MAX_BYTES
      : kind === 'PAN'
        ? LIMITS.PAN_MAX_BYTES
        : LIMITS.SIGNATURE_MAX_BYTES;
  if (file.buffer.length > maxBytes) {
    const err = new Error(`The ${friendlyKind} is too large. Please upload an image under ${maxBytes / (1024 * 1024)} MB.`);
    err.status = 400;
    err.code = 'FILE_TOO_LARGE';
    throw err;
  }

  // 2. Validate real file type from magic bytes
  const realMime = detectMimeType(file.buffer);
  if (!realMime || !['image/jpeg', 'image/png'].includes(realMime)) {
    const err = new Error(`Please upload your ${friendlyKind} in standard JPG or PNG format.`);
    err.status = 400;
    err.code = 'INVALID_FILE_TYPE';
    throw err;
  }

  // 3. Inspect metadata with sharp
  let image;
  let metadata;
  try {
    image = sharp(file.buffer, {
      limitInputPixels: 268402689,
      failOn: 'truncated'
    });
    metadata = await image.metadata();
  } catch {
    const err = new Error(`We could not process this ${friendlyKind} file. Please select a valid image and try again.`);
    err.status = 400;
    err.code = 'INVALID_IMAGE';
    throw err;
  }

  // 4. Verify photo minimum dimensions (min 300x300)
  if (kind === 'PHOTO') {
    if (!metadata.width || !metadata.height ||
        metadata.width < LIMITS.PHOTO_MIN_DIMENSION ||
        metadata.height < LIMITS.PHOTO_MIN_DIMENSION) {
      const err = new Error(`Your photograph is too small. Please provide a clear photo of at least ${LIMITS.PHOTO_MIN_DIMENSION} × ${LIMITS.PHOTO_MIN_DIMENSION} pixels.`);
      err.status = 400;
      err.code = 'IMAGE_DIMENSIONS_TOO_SMALL';
      throw err;
    }
  }

  // 5. Auto-rotate, strip EXIF metadata, re-encode
  let processedBuffer;
  let finalMime = realMime;
  if (realMime === 'image/png') {
    processedBuffer = await image
      .rotate()
      .png({ compressionLevel: 8 })
      .toBuffer();
  } else {
    processedBuffer = await image
      .rotate()
      .jpeg({ quality: 90 })
      .toBuffer();
    finalMime = 'image/jpeg';
  }

  const sha256 = crypto.createHash('sha256').update(processedBuffer).digest('hex');

  return {
    kind,
    buffer: processedBuffer,
    mimeType: finalMime,
    sizeBytes: processedBuffer.length,
    sha256,
    extension: finalMime === 'image/png' ? 'png' : 'jpg'
  };
}
