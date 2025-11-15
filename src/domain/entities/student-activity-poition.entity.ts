import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { StudentActivityEntity } from './student-activity.entity';
import { StudentPositionEntity } from './student-position.entity';
import { ImageEntity } from './image.entity';

@Entity('student_activity_positions')
export class StudentActivityPositionEntity {
  @PrimaryGeneratedColumn()
  student_activity_position_id: number;

  @Column()
  student_activity_id: number;

  @Column()
  student_position_id: number;

  @Column({ type: 'varchar', length: 100 })
  student_name: string;

  @Column({ type: 'varchar', length: 60 })
  student_class: string;

  @Column({ type: 'int', nullable: true })
  image_id: number;

  @ManyToOne(() => StudentActivityEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'student_activity_id' })
  activity: StudentActivityEntity;

  @ManyToOne(() => StudentPositionEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'student_position_id' })
  position: StudentPositionEntity;

  @ManyToOne(() => ImageEntity, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'image_id' })
  image: ImageEntity;
}
