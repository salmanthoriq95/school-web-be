import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { JobVacancyEntity } from './job-vacancy.entity';
import { TagEntity } from './tag.entity';

@Entity('job_vacancy_tags')
export class JobVacancyTagEntity {
  @PrimaryGeneratedColumn()
  job_vacancy_tag_id: number;

  @Column()
  job_vacancy_id: number;

  @Column()
  tag_id: number;

  @ManyToOne(() => JobVacancyEntity, (jv) => jv.tags, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'job_vacancy_id' })
  jobVacancy: JobVacancyEntity;

  @ManyToOne(() => TagEntity, (tag) => tag.jobVacancyTags, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'tag_id' })
  tag: TagEntity;
}
