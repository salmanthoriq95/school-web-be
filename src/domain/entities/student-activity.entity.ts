import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('student_activities')
export class StudentActivityEntity {
  @PrimaryGeneratedColumn()
  student_activity_id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text', nullable: true })
  achievement: string;
}
