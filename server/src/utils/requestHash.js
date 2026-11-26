import crypto from 'node:crypto';

export function canonicalJsonString(obj) {
  if (obj === null || typeof obj !== 'object') {
    return JSON.stringify(obj);
  }
  if (Array.isArray(obj)) {
    return '[' + obj.map(canonicalJsonString).join(',') + ']';
  }
  const keys = Object.keys(obj).sort();
  return '{' + keys.map(k => JSON.stringify(k) + ':' + canonicalJsonString(obj[k])).join(',') + '}';
}

export function computeRequestHash(data, files = {}) {
  const hash = crypto.createHash('sha256');

  // Hash canonical data
  const canonicalData = canonicalJsonString(data);
  hash.update(canonicalData);

  // Hash sorted file hashes
  const sortedFileKeys = Object.keys(files).sort();
  for (const key of sortedFileKeys) {
    const file = files[key];
    if (file && file.sha256) {
      hash.update(`${key}:${file.sha256}`);
    }
  }

  return hash.digest('hex');
}
