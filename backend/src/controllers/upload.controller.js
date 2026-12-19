import { asyncHandler, ok } from '../utils/apiResponse.js';
import { deleteFileByUrl, saveUploadedFile } from '../services/storage.service.js';

export const uploadMedia = asyncHandler(async (req, res) => {
  const saved = await saveUploadedFile(req.file);
  const oldUrl = req.body?.oldUrl;
  if (oldUrl) {
    await deleteFileByUrl(oldUrl);
  }

  return ok(res, saved, 'File uploaded successfully', 201);
});
