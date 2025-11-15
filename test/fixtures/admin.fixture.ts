import { AdministratorEntity } from 'src/domain/entities/administrator.entity';
import { BcryptUtil } from 'src/common/utils/bcrypt.util';

export class AdminFixture {
  static async createMockAdmin(): Promise<AdministratorEntity> {
    const admin = new AdministratorEntity();
    admin.administrator_id = 1;
    admin.email = 'admin@test.com';
    admin.fullname = 'Test Admin';
    admin.password = await BcryptUtil.hash('password123');
    return admin;
  }

  static createMockAdminRaw(): any {
    return {
      administrator_id: 1,
      email: 'admin@test.com',
      fullname: 'Test Admin',
      password: 'hashedpassword',
    };
  }
}
