import { Controller, Get, Req } from '@nestjs/common';
import { UserService } from './user.service.js';
import { ApiBearerAuth } from '@nestjs/swagger';
import type { AuthenticatedRequest } from '../common/guards/auth.guard.js';
import { User } from './entities/user.entity.js';

@ApiBearerAuth()
@Controller('user')
export class UserController {
  constructor(private readonly service: UserService) {}

  @Get('me')
  async getMyUser(@Req() req: AuthenticatedRequest): Promise<User> {
    return this.service.getUserById(req.user.id);
  }
}
