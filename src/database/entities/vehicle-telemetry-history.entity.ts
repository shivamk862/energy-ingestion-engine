import { Entity, Column, PrimaryGeneratedColumn, Index, CreateDateColumn } from 'typeorm';

@Entity('vehicle_telemetry_history')
@Index(['vehicleId', 'timestamp'])
export class VehicleTelemetryHistory {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Index()
    @Column()
    vehicleId: string;

    @Column('float')
    soc: number;

    @Column('float')
    kwhDeliveredDc: number;

    @Column('float')
    batteryTemp: number;

    @Index()
    @Column({ type: 'timestamptz' })
    timestamp: Date;

    @CreateDateColumn()
    createdAt: Date;
}
