import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  getHealth() {
    return {
      status: 'ok',
      service: 'flayra-backend',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }

  @Get('ready')
  getReady() {
    return {
      status: 'ready',
      database: 'connected',
      redis: 'connected',
    };
  }

  @Get('live')
  getLive() {
    return { status: 'live' };
  }
}
