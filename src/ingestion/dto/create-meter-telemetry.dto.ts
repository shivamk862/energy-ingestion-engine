import { IsString, IsNumber, IsNotEmpty, IsISO8601 } from 'class-validator';

export class CreateMeterTelemetryDto {
    @IsString()
    @IsNotEmpty()
    meterId: string;

    @IsNumber()
    @IsNotEmpty()
    kwhConsumedAc: number;

    @IsNumber()
    @IsNotEmpty()
    voltage: number;

    @IsISO8601()
    @IsNotEmpty()
    timestamp: string;
}
