import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth()
@Controller()
export class AppController {
  constructor() {}
  @Get('test')
  async test(): Promise<string> {
    return 'protected';
  }
}
