import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { AdministratorEntity } from '../../../domain/entities/administrator.entity';
import { ForgotPasswordTokenEntity } from '../../../domain/entities/forgot-passowrd-token.entity';
import { LoginDto } from '../dtos/login.dto';
import { ForgotPasswordDto } from '../dtos/forgot-password.dto';
import { ResetPasswordDto } from '../dtos/reset-password.dto';
import { BcryptUtil } from '../../../common/utils/bcrypt.util';
import { TokenUtil } from '../../../common/utils/token.util';
import { UnauthorizedException } from '../../../common/exceptions/app.exception';
import { MailerService } from '../../mailers/mailer.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private dataSource: DataSource,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailerService: MailerService,
  ) {}

  async login(dto: LoginDto): Promise<{ access_token: string; admin: any }> {
    const admin = await this.dataSource
      .getRepository(AdministratorEntity)
      .findOne({
        where: { email: dto.email },
      });

    if (!admin) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordMatches = await BcryptUtil.compare(
      dto.password,
      admin.password,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = {
      sub: admin.administrator_id,
      email: admin.email,
    };

    const access_token = this.jwtService.sign(payload);

    this.logger.log(`Admin logged in: ${admin.email}`);

    return {
      access_token,
      admin: {
        administrator_id: admin.administrator_id,
        email: admin.email,
        fullname: admin.fullname,
      },
    };
  }

  async logout(): Promise<{ message: string }> {
    // Logout hanya di client-side (delete token), tidak perlu action di backend
    return { message: 'Logged out successfully' };
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }> {
    const admin = await this.dataSource
      .getRepository(AdministratorEntity)
      .findOne({
        where: { email: dto.email },
      });

    if (!admin) {
      // Jangan reveal apakah email ada atau tidak (security best practice)
      return {
        message: 'If email exists, password reset link has been sent',
      };
    }

    // Generate token
    const token = TokenUtil.generate();
    const tokenHash = TokenUtil.hash(token);

    // Hitung expiration
    const expirationHours = parseInt(
      this.configService
        .get('FORGOT_PASSWORD_EXPIRATION', '1h')
        .match(/\d+/)[0],
    );
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + expirationHours);

    // Save token ke database
    const tokenRepo = this.dataSource.getRepository(ForgotPasswordTokenEntity);
    await tokenRepo.save({
      administrator_id: admin.administrator_id,
      token_hash: tokenHash,
      expires_at: expiresAt,
    });

    // Send email
    const resetLink = `${this.configService.get('FORGOT_PASSWORD_REDIRECT_URL')}?token=${token}`;
    await this.mailerService.sendPasswordResetEmail(admin.email, resetLink);

    this.logger.log(`Password reset email sent to: ${admin.email}`);

    return {
      message: 'If email exists, password reset link has been sent',
    };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    const tokenHash = TokenUtil.hash(dto.token);

    const tokenRepo = this.dataSource.getRepository(ForgotPasswordTokenEntity);
    const resetToken = await tokenRepo.findOne({
      where: { token_hash: tokenHash },
      relations: ['administrator'],
    });

    if (!resetToken) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    // Check if token expired
    if (new Date() > resetToken.expires_at) {
      await tokenRepo.remove(resetToken);
      throw new UnauthorizedException('Token has expired');
    }

    // Hash new password
    const hashedPassword = await BcryptUtil.hash(dto.newPassword);

    // Update admin password
    const adminRepo = this.dataSource.getRepository(AdministratorEntity);
    await adminRepo.update(
      { administrator_id: resetToken.administrator_id },
      { password: hashedPassword },
    );

    // Delete token
    await tokenRepo.remove(resetToken);

    this.logger.log(
      `Password reset for admin: ${resetToken.administrator.email}`,
    );

    return { message: 'Password has been reset successfully' };
  }

  async validateToken(token: string) {
    try {
      const payload = this.jwtService.verify(token);
      return payload;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
