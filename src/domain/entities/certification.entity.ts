import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { TeacherCertificationEntity } from './teacher-certification.entity';

@Entity('certifications')
export class CertificationEntity {
  @PrimaryGeneratedColumn()
  certificate_id: number;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'date' })
  date_obtained: Date;

  @Column({ type: 'date', nullable: true })
  date_expired: Date;

  @Column({ type: 'text', nullable: true })
  description: string;

  @OneToMany(() => TeacherCertificationEntity, (tc) => tc.certification)
  teachers: TeacherCertificationEntity[];
}
