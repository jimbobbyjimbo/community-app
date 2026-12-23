/* FILE SIZES IN BYTES */
export const AVATAR_MAX_BYTES = 3 * 1024 * 1024;
export const avatarSizeError = 'Image must be under 3MB.';
export const DOCUMENT_MAX_BYTES = 20 * 1024 * 1024;
export const documentSizeError = 'Document must be under 20MB.';
export const IMAGE_MAX_BYTES = 10 * 1024 * 1024;
export const imageSizeError = 'Image must be under 10MB.';
export const LINK_MAX_BYTES = 5 * 1024 * 1024;
export const linkSizeError = 'Link image must be under 5MB.';
export const VIDEO_MAX_BYTES = 200 * 1024 * 1024;
export const videoSizeError = 'Video must be under 200MB.';

/* ALLOWED FORMATS */
export const IMAGE_FORMATS = new Set(['jpeg', 'png', 'webp', 'avif']);
export const imageFormatError = 'Use a JPG, PNG, WebP or AVIF image.';
export const VIDEO_FORMATS = new Set(['mp4', 'mpeg', 'ogg', 'webm']);
export const videoFormatError = 'Use an MP4, MPEG, OGG or WebM video.';
export const DOCUMENT_FORMATS = new Set([
  'txt',
  'csv',
  'pdf',
  'rtf',
  'doc',
  'docx',
  'ppt',
  'pptx',
  'xls',
  'xlsx',
]);
export const documentFormatError = 'Use a TXT, CSV, PDF, RichText or Microsoft document.';

/* MIMETYPES */
export const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] as const;
export const FILE_MIME_TYPES = [
  'text/plain',
  'text/csv',
  'application/pdf',
  'application/rtf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
] as const;
export const VIDEO_MIME_TYPES = ['video/mp4', 'video/mpeg', 'video/ogg', 'video/webm'] as const;

export const EXTENSIONS: Record<string, string> = {
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/ogg': 'ogv',
  'video/mpeg': 'mpeg',
  'application/pdf': 'pdf',
  'application/rtf': 'rtf',
  'text/plain': 'txt',
  'text/csv': 'csv',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.ms-powerpoint': 'ppt',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
  'application/vnd.ms-excel': 'xls',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
};

export const VARIANTS = {
  avatars: {
    maxBytes: AVATAR_MAX_BYTES,
    sizeError: avatarSizeError,
    main: { width: 512, height: 512, fit: 'cover' as const },
    small: { width: 96, height: 96, fit: 'cover' as const },
  },
  images: {
    maxBytes: IMAGE_MAX_BYTES,
    sizeError: imageSizeError,
    main: { width: 1600, height: 1600, fit: 'inside' as const, withoutEnlargement: true },
    small: { width: 480, height: 480, fit: 'cover' as const },
  },
};
