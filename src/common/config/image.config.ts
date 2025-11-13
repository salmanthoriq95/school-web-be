export const IMAGE_CONFIG = {
  MAX_SIZE_MB: 5,
  MAX_SIZE_BYTES: 5 * 1024 * 1024,

  ALLOWED_FORMATS: ['jpg', 'jpeg'],
  ALLOWED_MIME_TYPES: ['image/jpeg'],

  // Aspect ratio configurations
  ASPECT_RATIOS: {
    SQUARE: {
      name: 'square',
      width: 1,
      height: 1,
      tolerance: 0.1, // 10% tolerance
    },
    PORTRAIT: {
      name: 'portrait',
      width: 3,
      height: 4,
      tolerance: 0.1,
    },
    LANDSCAPE: {
      name: 'landscape',
      width: 16,
      height: 9,
      tolerance: 0.1,
    },
  },

  // Recommended sizes for each type (untuk frontend reference)
  RECOMMENDED_SIZES: {
    SQUARE: '400x400px',
    PORTRAIT: '300x400px',
    LANDSCAPE: '1200x675px',
  },
};
