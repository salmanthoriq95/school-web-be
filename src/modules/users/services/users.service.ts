import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AdministratorEntity } from '../../../domain/entities/administrator.entity';
import { CreateUserDto } from '../dtos/create-user.dto';
import { UpdateUserDto } from '../dtos/update-user.dto';
import { BcryptUtil } from '../../../common/utils/bcrypt.util';
import {
  ConflictException,
  NotFoundException,
} from '../../../common/exceptions/app.exception';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(private dataSource: DataSource) {}

  async create(dto: CreateUserDto) {
    const adminRepo = this.dataSource.getRepository(AdministratorEntity);

    // Check if email already exists
    const existingAdmin = await adminRepo.findOne({
      where: { email: dto.email },
    });

    if (existingAdmin) {
      throw new ConflictException('Email already in use');
    }

    const hashedPassword = await BcryptUtil.hash(dto.password);

    const admin = adminRepo.create({
      email: dto.email,
      fullname: dto.fullname,
      password: hashedPassword,
    });

    const saved = await adminRepo.save(admin);

    this.logger.log(`New user created: ${saved.email}`);

    return {
      administrator_id: saved.administrator_id,
      email: saved.email,
      fullname: saved.fullname,
    };
  }

  async findAll() {
    const adminRepo = this.dataSource.getRepository(AdministratorEntity);
    const admins = await adminRepo.find();

    return admins.map((admin) => ({
      administrator_id: admin.administrator_id,
      email: admin.email,
      fullname: admin.fullname,
    }));
  }

  async findOne(id: number) {
    const adminRepo = this.dataSource.getRepository(AdministratorEntity);
    const admin = await adminRepo.findOne({
      where: { administrator_id: id },
    });

    if (!admin) {
      throw new NotFoundException('Administrator not found');
    }

    return {
      administrator_id: admin.administrator_id,
      email: admin.email,
      fullname: admin.fullname,
    };
  }

  async update(id: number, dto: UpdateUserDto) {
    const adminRepo = this.dataSource.getRepository(AdministratorEntity);

    const admin = await adminRepo.findOne({
      where: { administrator_id: id },
    });

    if (!admin) {
      throw new NotFoundException('Administrator not found');
    }

    // Check if new email already exists
    if (dto.email && dto.email !== admin.email) {
      const existingAdmin = await adminRepo.findOne({
        where: { email: dto.email },
      });

      if (existingAdmin) {
        throw new ConflictException('Email already in use');
      }
    }

    if (dto.email) admin.email = dto.email;
    if (dto.fullname) admin.fullname = dto.fullname;
    if (dto.password) {
      admin.password = await BcryptUtil.hash(dto.password);
    }

    const updated = await adminRepo.save(admin);

    this.logger.log(`User updated: ${updated.email}`);

    return {
      administrator_id: updated.administrator_id,
      email: updated.email,
      fullname: updated.fullname,
    };
  }

  async delete(id: number) {
    const adminRepo = this.dataSource.getRepository(AdministratorEntity);

    const admin = await adminRepo.findOne({
      where: { administrator_id: id },
    });

    if (!admin) {
      throw new NotFoundException('Administrator not found');
    }

    await adminRepo.remove(admin);

    this.logger.log(`User deleted: ${admin.email}`);

    return { message: 'Administrator deleted successfully' };
  }
}
