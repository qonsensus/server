import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { AuthPackage } from './entities/auth-package.entity.js';
import { CacheModule } from '@nestjs/cache-manager';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { User } from '../user/entities/user.entity.js';

@Module({
  providers: [
    AuthService,
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
  ],
  controllers: [AuthController],
  imports: [
    MikroOrmModule.forFeature([AuthPackage, User]),
    CacheModule.register(),
  ],
})
export class AuthModule {}
