import { v2 as cloudinary } from 'cloudinary';
import { ENV } from './env.js';

// Configure Cloudinary with environment variables.
// If individual vars are set, use them. If CLOUDINARY_URL is set, the
// cloudinary SDK can also auto-configure from it via cloudinary.config(true).
if (ENV.CLOUDINARY_CLOUD_NAME && ENV.CLOUDINARY_API_KEY && ENV.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: ENV.CLOUDINARY_CLOUD_NAME,
    api_key: ENV.CLOUDINARY_API_KEY,
    api_secret: ENV.CLOUDINARY_API_SECRET,
    secure: true
  });
} else if (process.env.CLOUDINARY_URL) {
  // Let the SDK parse the CLOUDINARY_URL itself (cloudinary://key:secret@cloud_name)
  cloudinary.config(true);
  cloudinary.config({ secure: true });
}

/**
 * Check whether Cloudinary credentials are fully configured
 */
export const isCloudinaryConfigured = () => {
  const cfg = cloudinary.config();
  return Boolean(cfg.cloud_name && cfg.api_key && cfg.api_secret);
};

/**
 * Upload a memory buffer stream directly to Cloudinary (No disk writes)
 *
 * @param {Buffer} buffer - File buffer from multer memory storage
 * @param {Object} options - Cloudinary upload options
 * @returns {Promise<{ url: string, publicId: string }>}
 */
export const uploadImageBuffer = (buffer, options = {}) => {
  return new Promise((resolve, reject) => {
    if (!isCloudinaryConfigured()) {
      // In test/mock mode without Cloudinary credentials:
      if (ENV.NODE_ENV === 'test' || ENV.NODE_ENV === 'development') {
        const mockPublicId = `mock_slide_${Date.now()}`;
        return resolve({
          url: `https://res.cloudinary.com/demo/image/upload/v1/${mockPublicId}.webp`,
          publicId: mockPublicId
        });
      }
      const credErr = new Error(
        'Cloudinary credentials are not configured. ' +
        'Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET ' +
        '(or CLOUDINARY_URL) in your Render environment variables.'
      );
      credErr.statusCode = 503;
      return reject(credErr);
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'growfinty/slides',
        resource_type: 'image',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        transformation: [
          { quality: 'auto:good' },
          { fetch_format: 'auto' }
        ],
        ...options
      },
      (error, result) => {
        if (error) {
          const uploadErr = new Error(`Cloudinary upload failed: ${error.message}`);
          uploadErr.statusCode = 502;
          return reject(uploadErr);
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id
        });
      }
    );

    uploadStream.end(buffer);
  });
};

/**
 * Delete an image asset from Cloudinary safely
 *
 * @param {string} publicId - Cloudinary public ID
 * @returns {Promise<{ success: boolean, result?: any, error?: string }>}
 */
export const deleteImage = async (publicId) => {
  if (!publicId) return { success: true };

  if (!isCloudinaryConfigured()) {
    return { success: true, result: 'skipped_no_credentials' };
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
      invalidate: true
    });
    return { success: true, result };
  } catch (err) {
    console.warn(`[Cloudinary] Warning: Failed to delete image ${publicId}:`, err.message);
    return { success: false, error: err.message };
  }
};

export { cloudinary };

