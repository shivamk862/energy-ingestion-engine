import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VehicleTelemetryHistory } from '../database/entities/vehicle-telemetry-history.entity';
import { MeterTelemetryHistory } from '../database/entities/meter-telemetry-history.entity';

@Injectable()
export class AnalyticsService {
    constructor(
        @InjectRepository(VehicleTelemetryHistory)
        private vehicleRepo: Repository<VehicleTelemetryHistory>,
        @InjectRepository(MeterTelemetryHistory)
        private meterRepo: Repository<MeterTelemetryHistory>,
    ) { }

    async getPerformance(vehicleId: string, meterId?: string) {
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

        // 1. Calculate DC Energy (Vehicle)
        // We assume 'kwhDeliveredDc' is a cumulative counter (odometer).
        // Total = Max - Min in the period.
        const vehicleStats = await this.vehicleRepo
            .createQueryBuilder('v')
            .select('MAX(v.kwhDeliveredDc) - MIN(v.kwhDeliveredDc)', 'totalDc')
            .addSelect('AVG(v.batteryTemp)', 'avgTemp')
            .where('v.vehicleId = :vehicleId', { vehicleId })
            .andWhere('v.timestamp >= :oneDayAgo', { oneDayAgo })
            .getRawOne();

        let totalAc = 0;
        if (meterId) {
            const meterStats = await this.meterRepo
                .createQueryBuilder('m')
                .select('MAX(m.kwhConsumedAc) - MIN(m.kwhConsumedAc)', 'totalAc')
                .where('m.meterId = :meterId', { meterId })
                .andWhere('m.timestamp >= :oneDayAgo', { oneDayAgo })
                .getRawOne();

            totalAc = meterStats.totalAc || 0;
        }

        const totalDc = vehicleStats.totalDc || 0;
        const avgTemp = vehicleStats.avgTemp || 0;

        // Efficiency = DC / AC
        // Avoid division by zero
        const efficiency = totalAc > 0 ? totalDc / totalAc : 0;

        return {
            vehicleId,
            timestamp: new Date().toISOString(),
            period: '24h',
            totalDcKwh: parseFloat(totalDc.toFixed(3)),
            totalAcKwh: parseFloat(totalAc.toFixed(3)),
            efficiency: parseFloat(efficiency.toFixed(3)),
            avgBatteryTemp: parseFloat(avgTemp.toFixed(2)),
        };
    }
}
