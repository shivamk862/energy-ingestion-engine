import { Entity, Column, PrimaryGeneratedColumn, Index, CreateDateColumn } from 'typeorm';

@Entity('meter_telemetry_history')
@Index(['meterId', 'timestamp'])
export class MeterTelemetryHistory {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Index()
    @Column()
    meterId: string;

    @Column('float')
    kwhConsumedAc: number;

    @Column('float')
    voltage: number;

    @Index()
    @Column({ type: 'timestamptz' })
    timestamp: Date;

    @CreateDateColumn()
    createdAt: Date;
}
