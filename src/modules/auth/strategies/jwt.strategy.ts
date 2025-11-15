import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { AdministratorEntity } from '../../../domain/entities/administrator.entity';
import { UnauthorizedException } from '../../../common/exceptions/app.exception';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private dataSource: DataSource,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: any) {
    const admin = await this.dataSource
      .getRepository(AdministratorEntity)
      .findOne({
        where: { administrator_id: payload.sub },
      });

    if (!admin) {
      throw new UnauthorizedException('Administrator not found');
    }

    return {
      administrator_id: admin.administrator_id,
      email: admin.email,
      fullname: admin.fullname,
    };
  }
}
