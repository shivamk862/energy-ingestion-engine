import { Controller, Get, Param, Query } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';

@Controller('v1/analytics')
export class AnalyticsController {
    constructor(private readonly analyticsService: AnalyticsService) { }

    @Get('performance/:vehicleId')
    async getPerformance(
        @Param('vehicleId') vehicleId: string,
        @Query('meterId') meterId?: string,
    ) {
        return this.analyticsService.getPerformance(vehicleId, meterId);
    }
}
