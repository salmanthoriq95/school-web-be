import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { TeacherEntity } from './teacher.entity';
import { CertificationEntity } from './certification.entity';

@Entity('teacher_certifications')
export class TeacherCertificationEntity {
  @PrimaryGeneratedColumn()
  teacher_certification_id: number;

  @Column()
  teacher_id: number;

  @Column()
  certificate_id: number;

  @ManyToOne(() => TeacherEntity, (teacher) => teacher.certifications, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'teacher_id' })
  teacher: TeacherEntity;

  @ManyToOne(() => CertificationEntity, (cert) => cert.teachers, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'certificate_id' })
  certification: CertificationEntity;
}
