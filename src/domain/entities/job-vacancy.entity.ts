import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { ImageEntity } from './image.entity';
import { JobVacancyTagEntity } from './job-vacancy-tag.entity';

@Entity('job_vacancies')
export class JobVacancyEntity {
  @PrimaryGeneratedColumn()
  job_vacancy_id: number;

  @Column({ type: 'varchar', length: 100 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text' })
  requirement: string;

  @Column({ type: 'text' })
  how_to_apply: string;

  @Column({ type: 'int', nullable: true })
  image_id: number;

  @ManyToOne(() => ImageEntity, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'image_id' })
  image: ImageEntity;

  @OneToMany(() => JobVacancyTagEntity, (tag) => tag.jobVacancy, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  tags: JobVacancyTagEntity[];
}
