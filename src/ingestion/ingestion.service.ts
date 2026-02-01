import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VehicleLiveStatus } from '../database/entities/vehicle-live-status.entity';
import { MeterLiveStatus } from '../database/entities/meter-live-status.entity';
import { VehicleTelemetryHistory } from '../database/entities/vehicle-telemetry-history.entity';
import { MeterTelemetryHistory } from '../database/entities/meter-telemetry-history.entity';
import { CreateVehicleTelemetryDto } from './dto/create-vehicle-telemetry.dto';
import { CreateMeterTelemetryDto } from './dto/create-meter-telemetry.dto';

@Injectable()
export class IngestionService {
    constructor(
        @InjectRepository(VehicleLiveStatus)
        private vehicleLiveRepo: Repository<VehicleLiveStatus>,
        @InjectRepository(MeterLiveStatus)
        private meterLiveRepo: Repository<MeterLiveStatus>,
        @InjectRepository(VehicleTelemetryHistory)
        private vehicleHistoryRepo: Repository<VehicleTelemetryHistory>,
        @InjectRepository(MeterTelemetryHistory)
        private meterHistoryRepo: Repository<MeterTelemetryHistory>,
    ) { }

    async ingestVehicle(data: CreateVehicleTelemetryDto): Promise<void> {
        const { vehicleId, soc, kwhDeliveredDc, batteryTemp, timestamp } = data;
        const ts = new Date(timestamp);

        // 1. Insert into Cold Store (History) - Append Only
        await this.vehicleHistoryRepo.insert({
            vehicleId,
            soc,
            kwhDeliveredDc,
            batteryTemp,
            timestamp: ts,
        });

        // 2. Upsert into Hot Store (Live) - Latest Only
        await this.vehicleLiveRepo.upsert(
            {
                vehicleId,
                soc,
                kwhDeliveredDc,
                batteryTemp,
            },
            ['vehicleId'], // Conflict path
        );
    }

    async ingestMeter(data: CreateMeterTelemetryDto): Promise<void> {
        const { meterId, kwhConsumedAc, voltage, timestamp } = data;
        const ts = new Date(timestamp);

        // 1. Insert History
        await this.meterHistoryRepo.insert({
            meterId,
            kwhConsumedAc,
            voltage,
            timestamp: ts,
        });

        // 2. Upsert Live
        await this.meterLiveRepo.upsert(
            {
                meterId,
                kwhConsumedAc,
                voltage,
            },
            ['meterId'],
        );
    }
}
