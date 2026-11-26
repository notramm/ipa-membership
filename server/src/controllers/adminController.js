import {
  listApplications,
  getApplicationById,
  getApplicationFileStream,
  revealPan,
  deleteApplication
} from '../services/adminService.js';

export async function getApplications(req, res, next) {
  try {
    const { name, page, limit } = req.query;
    const result = await listApplications({ name, page, limit });
    return res.status(200).json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function getApplication(req, res, next) {
  try {
    const { id } = req.params;
    const result = await getApplicationById(id);
    return res.status(200).json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function getApplicationFile(req, res, next) {
  try {
    const { id, kind } = req.params;
    const { stream, mimeType, sizeBytes } = await getApplicationFileStream(id, kind);

    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Type', mimeType);
    if (sizeBytes) {
      res.setHeader('Content-Length', sizeBytes);
    }

    stream.pipe(res);
  } catch (err) {
    next(err);
  }
}

export async function postPanReveal(req, res, next) {
  try {
    const { id } = req.params;
    const result = await revealPan(id, req.admin.id);
    return res.status(200).json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function deleteApp(req, res, next) {
  try {
    const { id } = req.params;
    const result = await deleteApplication(id, req.admin.id);
    return res.status(200).json({ data: result });
  } catch (err) {
    next(err);
  }
}
