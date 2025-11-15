import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('student_positions')
export class StudentPositionEntity {
  @PrimaryGeneratedColumn()
  student_position_id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;
}
