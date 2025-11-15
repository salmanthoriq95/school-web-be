import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { ImageEntity } from '../../domain/entities/image.entity';
import { ImageUsageEntity } from '../../domain/entities/image-usage.entity';
import { AdministratorEntity } from '../../domain/entities/administrator.entity';
import { ForgotPasswordTokenEntity } from '../../domain/entities/forgot-passowrd-token.entity';
import { HomeEntity } from '../../domain/entities/home.entity';
import { HomeHeaderImageEntity } from '../../domain/entities/home-header-image.entity';
import { NewsEntity } from '../../domain/entities/news.entity';
import { StudyEntity } from '../../domain/entities/study.entity';
import { StudentActivityEntity } from '../../domain/entities/student-activity.entity';
import { StudentPositionEntity } from '../../domain/entities/student-position.entity';
import { StudentActivityPositionEntity } from '../../domain/entities/student-activity-poition.entity';
import { JobVacancyEntity } from '../../domain/entities/job-vacancy.entity';
import { TagEntity } from '../../domain/entities/tag.entity';
import { JobVacancyTagEntity } from '../../domain/entities/job-vacancy-tag.entity';
import { NewsTagEntity } from '../../domain/entities/news-tag.entity';
import { TeacherEntity } from '../../domain/entities/teacher.entity';
import { SubjectEntity } from '../../domain/entities/subject.entity';
import { TeacherSubjectEntity } from '../../domain/entities/teacher-subject.entity';
import { CertificationEntity } from '../../domain/entities/certification.entity';
import { TeacherCertificationEntity } from '../../domain/entities/teacher-certification.entity';
import { ContactEntity } from '../../domain/entities/contact.entity';
import { SocialMediaEntity } from '../../domain/entities/social-media.entity';

export const getDatabaseConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  type: 'mysql',
  host: configService.get<string>('DB_HOST', 'localhost'),
  port: configService.get<number>('DB_PORT', 3306),
  username: configService.get<string>('DB_USERNAME', 'root'),
  password: configService.get<string>('DB_PASSWORD', ''),
  database: configService.get<string>('DB_NAME', 'school_db'),
  entities: [
    ImageEntity,
    ImageUsageEntity,
    AdministratorEntity,
    ForgotPasswordTokenEntity,
    HomeEntity,
    HomeHeaderImageEntity,
    NewsEntity,
    StudyEntity,
    StudentActivityEntity,
    StudentPositionEntity,
    StudentActivityPositionEntity,
    JobVacancyEntity,
    TagEntity,
    JobVacancyTagEntity,
    NewsTagEntity,
    TeacherEntity,
    SubjectEntity,
    TeacherSubjectEntity,
    CertificationEntity,
    TeacherCertificationEntity,
    ContactEntity,
    SocialMediaEntity,
  ],
  synchronize: configService.get<boolean>('DB_SYNCHRONIZE', false),
  logging: configService.get<boolean>('DB_LOGGING', false),
  migrationsRun: true,
  migrations: ['database/migrations/*.ts'],
});
