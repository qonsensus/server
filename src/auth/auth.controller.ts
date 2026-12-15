import { Controller, Post, Body } from '@nestjs/common';

import { AuthService } from './auth.service.js';
import { StartRegistrationResponseDto } from './dtos/start-registration-response.dto.js';
import { StartRegistrationDto } from './dtos/start-registration.dto.js';
import { FinishRegistrationDto } from './dtos/finish-registration.dto.js';
import { FinishRegistrationResponseDto } from './dtos/finish-registration-response.dto.js';
import { StartLoginDto } from './dtos/start-login.dto.js';
import { StartLoginResponseDto } from './dtos/start-login-response.dto.js';
import { FinishLoginDto } from './dtos/finish-login.dto.js';
import { FinishLoginResponseDto } from './dtos/finish-login-response.dto.js';
import { Public } from '../common/decorators/public.decorator.js';

@Public()
@Controller('auth')
export class AuthController {
  constructor(private readonly service: AuthService) {}

  @Post('start-registration')
  async startRegistration(
    @Body() payload: StartRegistrationDto,
  ): Promise<StartRegistrationResponseDto> {
    return this.service.startRegistration(payload);
  }

  @Post('finish-registration')
  async finishRegistration(
    @Body() payload: FinishRegistrationDto,
  ): Promise<FinishRegistrationResponseDto> {
    return this.service.finishRegistration(payload);
  }

  @Post('start-login')
  async startLogin(
    @Body() data: StartLoginDto,
  ): Promise<StartLoginResponseDto> {
    return this.service.startLogin(data);
  }

  @Post('finish-login')
  async finishLogin(
    @Body() data: FinishLoginDto,
  ): Promise<FinishLoginResponseDto> {
    return this.service.finishLogin(data);
  }
}
