import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ImageEntity } from './image.entity';

@Entity('studies')
export class StudyEntity {
  @PrimaryGeneratedColumn()
  study_id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'text' })
  vision: string;

  @Column({ type: 'text' })
  mission: string;

  @Column({ type: 'text', nullable: true })
  activity: string;

  @Column({ type: 'text', nullable: true })
  achievement: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'int', nullable: true })
  image_id: number;

  @ManyToOne(() => ImageEntity, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'image_id' })
  image: ImageEntity;
}
