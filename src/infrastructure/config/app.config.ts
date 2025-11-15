export interface AppConfig {
  nodeEnv: string;
  port: number;
  apiPrefix: string;
  jwtSecret: string;
  jwtExpiration: string;
  forgotPasswordExpiration: string;
  forgotPasswordRedirectUrl: string;
  maxImageSizeMb: number;
  imageAllowedFormats: string[];
}

export const getAppConfig = (): AppConfig => {
  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT as string) || 3000,
    apiPrefix: process.env.API_PREFIX || 'api',
    jwtSecret:
      process.env.JWT_SECRET || 'default_secret_key_change_in_production',
    jwtExpiration: process.env.JWT_EXPIRATION || '24h',
    forgotPasswordExpiration: process.env.FORGOT_PASSWORD_EXPIRATION || '1h',
    forgotPasswordRedirectUrl:
      process.env.FORGOT_PASSWORD_REDIRECT_URL ||
      'http://localhost:3000/reset-password',
    maxImageSizeMb: parseInt(process.env.MAX_IMAGE_SIZE_MB as string) || 5,
    imageAllowedFormats: (
      process.env.IMAGE_ALLOWED_FORMATS || 'jpg,jpeg'
    ).split(','),
  };
};
