import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { ImageEntity } from './image.entity';
import { TeacherSubjectEntity } from './teacher-subject.entity';
import { TeacherCertificationEntity } from './teacher-certification.entity';

@Entity('teachers')
export class TeacherEntity {
  @PrimaryGeneratedColumn()
  teacher_id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'text' })
  profile: string; // Riwayat pendidikan

  @Column({ type: 'int', nullable: true })
  image_id: number;

  @ManyToOne(() => ImageEntity, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'image_id' })
  image: ImageEntity;

  @OneToMany(() => TeacherSubjectEntity, (ts) => ts.teacher, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  subjects: TeacherSubjectEntity[];

  @OneToMany(() => TeacherCertificationEntity, (tc) => tc.teacher, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  certifications: TeacherCertificationEntity[];
}
