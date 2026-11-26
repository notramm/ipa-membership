import { submitApplication } from '../services/applicationService.js';
import { CURRENT_TERMS_VERSION, CURRENT_PRIVACY_VERSION, ORG_CONFIG } from '@ipa/shared';

export async function getConfig(_req, res) {
  return res.status(200).json({
    data: {
      termsVersion: CURRENT_TERMS_VERSION,
      privacyVersion: CURRENT_PRIVACY_VERSION,
      org: {
        title: ORG_CONFIG.title,
        regdNo: ORG_CONFIG.regdNo,
        fees: ORG_CONFIG.feesAsPrinted
      }
    }
  });
}

export async function postApplication(req, res, next) {
  try {
    const idempotencyKey = req.header('Idempotency-Key');
    const dataJson = req.body.data;
    const files = req.files;

    const result = await submitApplication({
      dataJson,
      files,
      idempotencyKey
    });

    const statusCode = result.replay ? 200 : 201;
    return res.status(statusCode).json({
      data: {
        srNo: result.srNo
      }
    });
  } catch (err) {
    next(err);
  }
}
