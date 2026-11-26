import { ensureBucket } from '../src/storage/s3Storage.js';

async function main() {
  try {
    await ensureBucket();
    console.log('[initStorage] S3 storage initialised successfully.');
    process.exit(0);
  } catch (err) {
    console.error('[initStorage] Failed to initialize S3 storage:', err.message);
    process.exit(1);
  }
}

main();
