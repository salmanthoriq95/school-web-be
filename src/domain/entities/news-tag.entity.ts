import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { NewsEntity } from './news.entity';
import { TagEntity } from './tag.entity';

@Entity('news_tags')
export class NewsTagEntity {
  @PrimaryGeneratedColumn()
  news_tag_id: number;

  @Column()
  news_id: number;

  @Column()
  tag_id: number;

  @ManyToOne(() => NewsEntity, (news) => news.tags, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'news_id' })
  news: NewsEntity;

  @ManyToOne(() => TagEntity, (tag) => tag.newsTags, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tag_id' })
  tag: TagEntity;
}
