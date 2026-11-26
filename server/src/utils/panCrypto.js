import crypto from 'node:crypto';
import { env } from '../config/env.js';

function getKeyBuffer() {
  const keyBuf = Buffer.from(env.PAN_ENCRYPTION_KEY, 'base64');
  if (keyBuf.length !== 32) {
    throw new Error('PAN_ENCRYPTION_KEY must be a 32-byte base64 encoded string');
  }
  return keyBuf;
}

/**
 * Encrypts PAN using AES-256-GCM with application UUID as Additional Authenticated Data (AAD)
 */
export function encryptPan(pan, applicationUuid) {
  if (!pan || typeof pan !== 'string') {
    return {
      ciphertext: null,
      iv: null,
      tag: null,
      last4: null
    };
  }

  const cleanPan = pan.trim().toUpperCase();
  const iv = crypto.randomBytes(12);
  const key = getKeyBuffer();

  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(applicationUuid, 'utf-8'));

  const ciphertext = Buffer.concat([cipher.update(cleanPan, 'utf-8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  const last4 = cleanPan.slice(-4);

  return {
    ciphertext,
    iv,
    tag,
    last4
  };
}

/**
 * Decrypts PAN using AES-256-GCM with application UUID as AAD
 */
export function decryptPan({ ciphertext, iv, tag, applicationUuid }) {
  if (!ciphertext || !iv || !tag || !applicationUuid) {
    return null;
  }

  const key = getKeyBuffer();
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAAD(Buffer.from(applicationUuid, 'utf-8'));
  decipher.setAuthTag(tag);

  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return decrypted.toString('utf-8');
}
