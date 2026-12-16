import { Controller, Get, Req } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import type { AuthenticatedRequest } from './common/guards/auth.guard.js';

@ApiBearerAuth()
@Controller()
export class AppController {
  constructor() {}
  @Get('test')
  async test(@Req() req: AuthenticatedRequest): Promise<bigint> {
    return req.user.id;
  }
}
