import multer from 'multer';

// 1. In-memory storage only — never write uploaded files to local disk
const storage = multer.memoryStorage();

// 2. Strict MIME type filter for images (JPEG, PNG, WebP)
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const error = new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.');
    error.statusCode = 400;
    cb(error, false);
  }
};

// 3. 5 MB limit
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5 MB
  },
  fileFilter
});

/**
 * Middleware for single image upload with error handling for limits and types
 */
export const uploadSlideImage = (fieldName = 'image') => {
  const multerSingle = upload.single(fieldName);

  return (req, res, next) => {
    multerSingle(req, res, (err) => {
      if (err) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            error: { message: 'Image size exceeds the 5 MB limit. Please upload a smaller file.' }
          });
        }
        return res.status(err.statusCode || 400).json({
          success: false,
          error: { message: err.message || 'File upload error.' }
        });
      }
      next();
    });
  };
};

