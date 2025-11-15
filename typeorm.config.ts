import { DataSource, DataSourceOptions } from 'typeorm';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Import all entities
import { ImageEntity } from './src/domain/entities/image.entity';
import { ImageUsageEntity } from './src/domain/entities/image-usage.entity';
import { AdministratorEntity } from './src/domain/entities/administrator.entity';
import { ForgotPasswordTokenEntity } from './src/domain/entities/forgot-passowrd-token.entity';
import { HomeEntity } from './src/domain/entities/home.entity';
import { HomeHeaderImageEntity } from './src/domain/entities/home-header-image.entity';
import { NewsEntity } from './src/domain/entities/news.entity';
import { StudyEntity } from './src/domain/entities/study.entity';
import { StudentActivityEntity } from './src/domain/entities/student-activity.entity';
import { StudentPositionEntity } from './src/domain/entities/student-position.entity';
import { StudentActivityPositionEntity } from './src/domain/entities/student-activity-poition.entity';
import { JobVacancyEntity } from './src/domain/entities/job-vacancy.entity';
import { TagEntity } from './src/domain/entities/tag.entity';
import { JobVacancyTagEntity } from './src/domain/entities/job-vacancy-tag.entity';
import { NewsTagEntity } from './src/domain/entities/news-tag.entity';
import { TeacherEntity } from './src/domain/entities/teacher.entity';
import { SubjectEntity } from './src/domain/entities/subject.entity';
import { TeacherSubjectEntity } from './src/domain/entities/teacher-subject.entity';
import { CertificationEntity } from './src/domain/entities/certification.entity';
import { TeacherCertificationEntity } from './src/domain/entities/teacher-certification.entity';
import { ContactEntity } from './src/domain/entities/contact.entity';
import { SocialMediaEntity } from './src/domain/entities/social-media.entity';

// Load .env
dotenv.config();

const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3307', 10),
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_NAME || 'school_db',

  // All entities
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

  // Migrations
  migrations: ['database/migrations/*.ts'],

  // Options
  synchronize: false,
  logging: true,
  migrationsRun: false,
} as DataSourceOptions);

export default AppDataSource;
