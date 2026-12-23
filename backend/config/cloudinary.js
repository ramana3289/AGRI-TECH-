const cloudinary = require('cloudinary').v2;

const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

/**
 * Uploads a local file path to Cloudinary when configured.
 * Gracefully falls back to null so local /uploads storage continues working.
 */
const uploadToCloudinary = async (localFilePath, folder = 'agritech') => {
  if (!isCloudinaryConfigured()) return null;
  const result = await cloudinary.uploader.upload(localFilePath, {
    folder,
    resource_type: 'image',
    transformation: [{ width: 1200, crop: 'limit', quality: 'auto' }],
  });
  return result.secure_url;
};

module.exports = { cloudinary, isCloudinaryConfigured, uploadToCloudinary };
