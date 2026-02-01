import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IngestionController } from './ingestion.controller';
import { IngestionService } from './ingestion.service';
import { VehicleLiveStatus } from '../database/entities/vehicle-live-status.entity';
import { MeterLiveStatus } from '../database/entities/meter-live-status.entity';
import { VehicleTelemetryHistory } from '../database/entities/vehicle-telemetry-history.entity';
import { MeterTelemetryHistory } from '../database/entities/meter-telemetry-history.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      VehicleLiveStatus,
      MeterLiveStatus,
      VehicleTelemetryHistory,
      MeterTelemetryHistory,
    ]),
  ],
  controllers: [IngestionController],
  providers: [IngestionService],
})
export class IngestionModule { }
