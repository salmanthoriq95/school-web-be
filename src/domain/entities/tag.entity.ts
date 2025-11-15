import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { JobVacancyTagEntity } from './job-vacancy-tag.entity';
import { NewsTagEntity } from './news-tag.entity';

@Entity('tags')
export class TagEntity {
  @PrimaryGeneratedColumn()
  tag_id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  title: string;

  @OneToMany(() => JobVacancyTagEntity, (tag) => tag.tag)
  jobVacancyTags: JobVacancyTagEntity[];

  @OneToMany(() => NewsTagEntity, (tag) => tag.tag)
  newsTags: NewsTagEntity[];
}
