import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('administrators')
export class AdministratorEntity {
  @PrimaryGeneratedColumn()
  administrator_id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 150 })
  password: string; // Hashed password

  @Column({ type: 'varchar', length: 100 })
  fullname: string;
}
