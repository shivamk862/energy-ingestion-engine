import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { IngestionService } from './ingestion.service';
import { CreateVehicleTelemetryDto } from './dto/create-vehicle-telemetry.dto';
import { CreateMeterTelemetryDto } from './dto/create-meter-telemetry.dto';

@Controller('ingestion')
export class IngestionController {
    constructor(private readonly ingestionService: IngestionService) { }

    @Post('vehicle')
    @HttpCode(HttpStatus.CREATED)
    async ingestVehicle(@Body() dto: CreateVehicleTelemetryDto) {
        await this.ingestionService.ingestVehicle(dto);
        return { status: 'success' }; // Keep response minimal for high throughput
    }

    @Post('meter')
    @HttpCode(HttpStatus.CREATED)
    async ingestMeter(@Body() dto: CreateMeterTelemetryDto) {
        await this.ingestionService.ingestMeter(dto);
        return { status: 'success' };
    }
}
