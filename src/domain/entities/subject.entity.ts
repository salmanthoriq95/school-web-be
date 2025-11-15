import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { TeacherSubjectEntity } from './teacher-subject.entity';

@Entity('subjects')
export class SubjectEntity {
  @PrimaryGeneratedColumn()
  subject_id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @OneToMany(() => TeacherSubjectEntity, (ts) => ts.subject)
  teachers: TeacherSubjectEntity[];
}
