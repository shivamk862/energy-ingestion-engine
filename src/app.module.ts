import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { VehicleLiveStatus } from './database/entities/vehicle-live-status.entity';
import { MeterLiveStatus } from './database/entities/meter-live-status.entity';
import { VehicleTelemetryHistory } from './database/entities/vehicle-telemetry-history.entity';
import { MeterTelemetryHistory } from './database/entities/meter-telemetry-history.entity';
import { IngestionModule } from './ingestion/ingestion.module';
import { AnalyticsModule } from './analytics/analytics.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      username: process.env.DB_USER || 'user',
      password: process.env.DB_PASSWORD || 'password',
      database: process.env.DB_NAME || 'energy_db',
      entities: [
        VehicleLiveStatus,
        MeterLiveStatus,
        VehicleTelemetryHistory,
        MeterTelemetryHistory,
      ],
      synchronize: true,
    }),
    IngestionModule,
    AnalyticsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
