import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('social_media')
export class SocialMediaEntity {
  @PrimaryGeneratedColumn()
  social_media_id: number;

  @Column({ type: 'varchar', length: 100 })
  title: string;

  @Column({ type: 'text' })
  social_media_link: string;

  @Column({ type: 'text' })
  icon_link: string;
}
