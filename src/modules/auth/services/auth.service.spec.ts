import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { AuthService } from './auth.service';
import { BcryptUtil } from '../../../common/utils/bcrypt.util';
import { MailerService } from '../../mailers/mailer.service';
import { AdministratorEntity } from '../../../domain/entities/administrator.entity';
import { UnauthorizedException } from '../../../common/exceptions/app.exception';

describe('AuthService', () => {
  let service: AuthService;
  let jwtService: JwtService;
  let configService: ConfigService;
  let dataSource: DataSource;
  let mailerService: MailerService;

  const mockAdmin = {
    administrator_id: 1,
    email: 'test@school.com',
    password: 'hashedpassword',
    fullname: 'Test Admin',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('jwt_token'),
            verify: jest
              .fn()
              .mockReturnValue({ sub: 1, email: 'test@school.com' }),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key) => {
              const config = {
                JWT_SECRET: 'test_secret',
                FORGOT_PASSWORD_EXPIRATION: '1h',
              };
              return config[key];
            }),
          },
        },
        {
          provide: DataSource,
          useValue: {
            getRepository: jest.fn(() => ({
              findOne: jest.fn().mockResolvedValue(mockAdmin),
              save: jest.fn().mockResolvedValue(mockAdmin),
              update: jest.fn().mockResolvedValue({ affected: 1 }),
              remove: jest.fn().mockResolvedValue(undefined),
            })),
          },
        },
        {
          provide: MailerService,
          useValue: {
            sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jwtService = module.get<JwtService>(JwtService);
    configService = module.get<ConfigService>(ConfigService);
    dataSource = module.get<DataSource>(DataSource);
    mailerService = module.get<MailerService>(MailerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('login', () => {
    it('should return access token and admin data on successful login', async () => {
      jest.spyOn(BcryptUtil, 'compare').mockResolvedValue(true);

      const result = await service.login({
        email: 'test@school.com',
        password: 'password123',
      });

      expect(result).toHaveProperty('access_token');
      expect(result).toHaveProperty('admin');
      expect(result.admin.email).toBe('test@school.com');
      expect(jwtService.sign).toHaveBeenCalled();
    });

    it('should throw UnauthorizedException on invalid credentials', async () => {
      jest.spyOn(BcryptUtil, 'compare').mockResolvedValue(false);

      await expect(
        service.login({
          email: 'test@school.com',
          password: 'wrongpassword',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if admin not found', async () => {
      const repo = dataSource.getRepository(AdministratorEntity);
      jest.spyOn(repo, 'findOne').mockResolvedValue(null);

      await expect(
        service.login({
          email: 'nonexistent@school.com',
          password: 'password123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('logout', () => {
    it('should return success message', async () => {
      const result = await service.logout();

      expect(result).toEqual({ message: 'Logged out successfully' });
    });
  });

  describe('forgotPassword', () => {
    it('should send password reset email', async () => {
      await service.forgotPassword({ email: 'test@school.com' });

      expect(mailerService.sendPasswordResetEmail).toHaveBeenCalledWith(
        'test@school.com',
        expect.stringContaining('reset-password'),
      );
    });

    it('should return success message for non-existent email (security)', async () => {
      const repo = dataSource.getRepository(AdministratorEntity);
      jest.spyOn(repo, 'findOne').mockResolvedValue(null);

      const result = await service.forgotPassword({
        email: 'nonexistent@school.com',
      });

      expect(result.message).toBeDefined();
    });
  });
});
