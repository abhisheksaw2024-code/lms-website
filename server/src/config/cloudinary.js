import { v2 as cloudinary } from 'cloudinary';
import { ENV } from './env.js';

// Configure Cloudinary with environment variables
cloudinary.config({
  cloud_name: ENV.CLOUDINARY_CLOUD_NAME,
  api_key: ENV.CLOUDINARY_API_KEY,
  api_secret: ENV.CLOUDINARY_API_SECRET,
  secure: true
});

/**
 * Check whether Cloudinary credentials are fully configured
 */
export const isCloudinaryConfigured = () => {
  return Boolean(
    ENV.CLOUDINARY_CLOUD_NAME &&
    ENV.CLOUDINARY_API_KEY &&
    ENV.CLOUDINARY_API_SECRET
  );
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
      return reject(new Error('Cloudinary credentials are not configured in environment variables.'));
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
          return reject(new Error(`Cloudinary upload failed: ${error.message}`));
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

