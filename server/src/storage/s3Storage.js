import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadBucketCommand,
  CreateBucketCommand
} from '@aws-sdk/client-s3';
import { env } from '../config/env.js';

export const s3Client = new S3Client({
  endpoint: env.S3_ENDPOINT || 'http://127.0.0.1:9000',
  region: env.S3_REGION || 'us-east-1',
  forcePathStyle: env.S3_FORCE_PATH_STYLE ?? true,
  credentials: {
    accessKeyId: env.S3_ACCESS_KEY || 'ipa_local',
    secretAccessKey: env.S3_SECRET_KEY || 'change-me-long-password'
  }
});

const defaultBucket = env.S3_BUCKET || 'ipa-membership-private';

export async function putObject({ bucket = defaultBucket, key, body, contentType, metadata = {} }) {
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: body,
    ContentType: contentType,
    Metadata: metadata
  });
  return s3Client.send(command);
}

export async function getObjectStream({ bucket = defaultBucket, key }) {
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key
  });
  const response = await s3Client.send(command);
  return {
    stream: response.Body,
    contentType: response.ContentType,
    contentLength: response.ContentLength
  };
}

export async function deleteObject({ bucket = defaultBucket, key }) {
  const command = new DeleteObjectCommand({
    Bucket: bucket,
    Key: key
  });
  return s3Client.send(command);
}

export async function ensureBucket(bucket = defaultBucket) {
  try {
    await s3Client.send(new HeadBucketCommand({ Bucket: bucket }));
  } catch (err) {
    if (err.name === 'NotFound' || err.$metadata?.httpStatusCode === 404) {
      console.log(`[storage] Creating private bucket: ${bucket}...`);
      try {
        await s3Client.send(new CreateBucketCommand({ Bucket: bucket }));
        console.log(`[storage] Created bucket: ${bucket}`);
      } catch (createErr) {
        if (createErr.name !== 'BucketAlreadyOwnedByYou' && createErr.name !== 'BucketAlreadyExists') {
          throw createErr;
        }
      }
    } else {
      throw err;
    }
  }
}
