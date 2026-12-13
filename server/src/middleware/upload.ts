import multer from 'multer';

export const uploadPoster = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      callback(Object.assign(new Error('Poster must be a JPEG, PNG, or WebP image.'), { statusCode: 400, code: 'INVALID_IMAGE' }));
      return;
    }
    callback(null, true);
  }
}).single('poster');
