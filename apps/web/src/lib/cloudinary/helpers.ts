const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

type ImageTransform = {
  width?: number;
  height?: number;
  crop?: 'fill' | 'fit' | 'limit' | 'thumb';
  quality?: 'auto' | number;
  format?: 'auto' | 'webp' | 'jpg';
  gravity?: 'auto' | 'face' | 'center';
};

export function buildCloudinaryUrl(publicId: string, transforms: ImageTransform = {}): string {
  if (!CLOUD_NAME) return publicId;
  if (publicId.startsWith('http')) return publicId; // already a full URL

  const {
    width,
    height,
    crop = 'fill',
    quality = 'auto',
    format = 'auto',
    gravity = 'auto',
  } = transforms;

  const parts: string[] = [`c_${crop}`, `q_${quality}`, `f_${format}`, `g_${gravity}`];
  if (width) parts.push(`w_${width}`);
  if (height) parts.push(`h_${height}`);

  return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${parts.join(',')}/${publicId}`;
}

export const cloudinaryPresets = {
  card: (publicId: string) => buildCloudinaryUrl(publicId, { width: 600, height: 400, crop: 'fill' }),
  hero: (publicId: string) => buildCloudinaryUrl(publicId, { width: 1920, height: 800, crop: 'fill' }),
  thumbnail: (publicId: string) => buildCloudinaryUrl(publicId, { width: 120, height: 120, crop: 'fill' }),
  gallery: (publicId: string) => buildCloudinaryUrl(publicId, { width: 1200, height: 800, crop: 'limit' }),
  avatar: (publicId: string) => buildCloudinaryUrl(publicId, { width: 200, height: 200, crop: 'thumb', gravity: 'face' }),
} as const;
