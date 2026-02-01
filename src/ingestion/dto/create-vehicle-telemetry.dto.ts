import { IsString, IsNumber, IsNotEmpty, IsISO8601 } from 'class-validator';

export class CreateVehicleTelemetryDto {
    @IsString()
    @IsNotEmpty()
    vehicleId: string;

    @IsNumber()
    @IsNotEmpty()
    soc: number;

    @IsNumber()
    @IsNotEmpty()
    kwhDeliveredDc: number;

    @IsNumber()
    @IsNotEmpty()
    batteryTemp: number;

    @IsISO8601()
    @IsNotEmpty()
    timestamp: string;
}
