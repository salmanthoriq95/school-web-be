import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { ImageUsageEntity } from './image-usage.entity';

@Entity('images')
export class ImageEntity {
  @PrimaryGeneratedColumn()
  image_id: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  title: string;

  @Column({ type: 'text' })
  src: string; // Google Drive link

  @Column({ type: 'varchar', length: 500, nullable: true })
  alt: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  google_drive_file_id: string; // File ID di Google Drive

  @OneToMany(() => ImageUsageEntity, (usage) => usage.image, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  usages: ImageUsageEntity[];
}
