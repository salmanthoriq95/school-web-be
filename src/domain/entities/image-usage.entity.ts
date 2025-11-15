import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ImageEntity } from './image.entity';

@Entity('image_usage')
export class ImageUsageEntity {
  @PrimaryGeneratedColumn()
  image_usage_id: number;

  @Column()
  image_id: number;

  @Column({ type: 'varchar', length: 50 })
  entity_type: string; // 'home', 'news', 'teacher', 'study', dll

  @Column()
  entity_id: number; // ID dari entity yang menggunakan image ini

  @ManyToOne(() => ImageEntity, (image) => image.usages, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'image_id' })
  image: ImageEntity;
}
