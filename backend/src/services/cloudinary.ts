import { v2 as cloudinaryV2 } from 'cloudinary';
import { Readable } from 'stream';

cloudinaryV2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export interface UploadResult {
  secure_url: string;
  public_id: string;
}

export const uploadToCloudinary = (
  buffer: Buffer,
  folder: string,
  options: Record<string, unknown> = {}
): Promise<UploadResult> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinaryV2.uploader.upload_stream(
      { folder, ...options },
      (error, result) => {
        if (error) return reject(error);
        if (!result) return reject(new Error('Upload failed'));
        resolve({ secure_url: result.secure_url, public_id: result.public_id });
      }
    );
    const readable = new Readable();
    readable.push(buffer);
    readable.push(null);
    readable.pipe(uploadStream);
  });
};

export const uploadProfileImage = (buffer: Buffer): Promise<UploadResult> =>
  uploadToCloudinary(buffer, 'fanforge/profiles', {
    transformation: [{ width: 400, height: 400, crop: 'fill' }],
    format: 'webp',
    quality: 'auto',
  });

export const uploadBannerImage = (buffer: Buffer): Promise<UploadResult> =>
  uploadToCloudinary(buffer, 'fanforge/banners', {
    transformation: [{ width: 1200, height: 300, crop: 'fill' }],
    format: 'webp',
    quality: 'auto',
  });

export const uploadPostMedia = (buffer: Buffer, mediaType: string): Promise<UploadResult> => {
  if (mediaType === 'video') {
    return uploadToCloudinary(buffer, 'fanforge/posts/videos', {
      resource_type: 'video',
      quality: 'auto',
    });
  }
  return uploadToCloudinary(buffer, 'fanforge/posts/images', {
    resource_type: 'image',
  });
};

/**
 * Delete an asset from Cloudinary using its public URL.
 * Extracts the public_id by stripping the base URL and file extension.
 */
export const deleteFromCloudinary = async (
  url: string,
  resourceType: 'image' | 'video' = 'image'
): Promise<void> => {
  try {
    // Matches anything after /upload/ up to fanforge/ and captures the public_id without extensions
    const match = url.match(/\/upload\/(?:.*\/)?(fanforge\/.+?)(?:\.[a-z0-9]+)?$/i);
    if (!match) return;
    const publicId = match[1];
    await cloudinaryV2.uploader.destroy(publicId, { resource_type: resourceType, invalidate: true });
  } catch (err) {
    console.error(`Cloudinary delete error for URL ${url} (non-fatal):`, err);
  }
};

export default cloudinaryV2;
