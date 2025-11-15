import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { ImageEntity } from './image.entity';
import { NewsTagEntity } from './news-tag.entity';

@Entity('news')
export class NewsEntity {
  @PrimaryGeneratedColumn()
  news_id: number;

  @Column({ type: 'varchar', length: 100 })
  title: string;

  @Column({ type: 'text' })
  article: string;

  @Column({ type: 'varchar', length: 250 })
  short_desc: string;

  @Column({ type: 'varchar', length: 100, default: 'admin' })
  author: string;

  @Column({ type: 'int', nullable: true })
  image_id: number;

  @ManyToOne(() => ImageEntity, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'image_id' })
  image: ImageEntity;

  @OneToMany(() => NewsTagEntity, (tag) => tag.news, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  tags: NewsTagEntity[];
}
