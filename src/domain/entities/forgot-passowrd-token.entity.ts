import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { AdministratorEntity } from './administrator.entity';

@Entity('forgot_password_tokens')
export class ForgotPasswordTokenEntity {
  @PrimaryGeneratedColumn()
  token_id: number;

  @Column()
  administrator_id: number;

  @Column({ type: 'text' })
  token_hash: string; // Hash dari token yang dikirim ke email

  @Column({ type: 'timestamp' })
  expires_at: Date;

  @ManyToOne(() => AdministratorEntity, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'administrator_id' })
  administrator: AdministratorEntity;
}
