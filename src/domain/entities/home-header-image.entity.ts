import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { HomeEntity } from './home.entity';
import { ImageEntity } from './image.entity';

@Entity('home_header_images')
export class HomeHeaderImageEntity {
  @PrimaryGeneratedColumn()
  home_header_image_id: number;

  @Column()
  image_id: number;

  @Column()
  home_id: number;

  @Column({ type: 'int' })
  sequence: number; // Urutan tampilan carousel

  @ManyToOne(() => ImageEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'image_id' })
  image: ImageEntity;

  @ManyToOne(() => HomeEntity, (home) => home.headerImages, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'home_id' })
  home: HomeEntity;
}
