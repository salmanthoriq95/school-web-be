import { JwtModuleOptions } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

export const jwtFactory = (configService: ConfigService): JwtModuleOptions => {
  const secret = configService.get<string>('JWT_SECRET');
  const expiresIn = configService.get<number>('JWT_EXPIRATION');

  if (!secret) throw new Error('JWT_SECRET not defined');
  if (!expiresIn) throw new Error('JWT_EXPIRATION not defined');

  return {
    secret,
    signOptions: { expiresIn },
  };
};
