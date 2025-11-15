import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { TeacherEntity } from './teacher.entity';
import { SubjectEntity } from './subject.entity';

@Entity('teacher_subjects')
export class TeacherSubjectEntity {
  @PrimaryGeneratedColumn()
  teacher_subject_id: number;

  @Column()
  teacher_id: number;

  @Column()
  subject_id: number;

  @ManyToOne(() => TeacherEntity, (teacher) => teacher.subjects, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'teacher_id' })
  teacher: TeacherEntity;

  @ManyToOne(() => SubjectEntity, (subject) => subject.teachers, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'subject_id' })
  subject: SubjectEntity;
}
