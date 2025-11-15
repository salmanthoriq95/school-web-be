import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('contacts')
export class ContactEntity {
  @PrimaryGeneratedColumn()
  contact_id: number;

  @Column({ type: 'text' })
  address: string;

  @Column({ type: 'text' })
  telephone: string;

  @Column({ type: 'text' })
  fax: string;

  @Column({ type: 'varchar', length: 100 })
  email: string;
}
