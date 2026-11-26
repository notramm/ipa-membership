import { describe, it, expect } from 'vitest';
import { putObject, getObjectStream, deleteObject, ensureBucket } from '../src/storage/s3Storage.js';

describe('Storage put/get/delete lifecycle', () => {
  const testKey = `test-${Date.now()}.txt`;
  const testContent = 'Hello IPA Membership';

  it('proves put, get and delete work on private S3 storage', async () => {
    // 1. Ensure bucket exists
    await ensureBucket();

    // 2. Put
    await putObject({
      key: testKey,
      body: Buffer.from(testContent, 'utf-8'),
      contentType: 'text/plain'
    });

    // 3. Get
    const { stream, contentType } = await getObjectStream({ key: testKey });
    expect(contentType).toBe('text/plain');

    // Read stream to string
    const chunks = [];
    for await (const chunk of stream) {
      chunks.push(chunk);
    }
    const retrieved = Buffer.concat(chunks).toString('utf-8');
    expect(retrieved).toBe(testContent);

    // 4. Delete
    await deleteObject({ key: testKey });

    // 5. Verify deleted
    await expect(getObjectStream({ key: testKey })).rejects.toThrow();
  });
});
