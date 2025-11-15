import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { HomeHeaderImageEntity } from './home-header-image.entity';

@Entity('home')
export class HomeEntity {
  @PrimaryGeneratedColumn()
  home_id: number;

  @Column({ type: 'text' })
  vision: string;

  @Column({ type: 'text' })
  mission: string;

  @Column({ type: 'text' })
  school_history: string;

  @Column({ type: 'text' })
  infrastructure: string;

  @Column({ type: 'varchar', length: 200 })
  tagline: string;

  @OneToMany(() => HomeHeaderImageEntity, (hhi) => hhi.home, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  headerImages: HomeHeaderImageEntity[];
}
