import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ReflectMetadataProvider } from '@mikro-orm/decorators/legacy';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import { AuthGuard } from './common/guards/auth.guard.js';
import { CacheModule } from '@nestjs/cache-manager';
import { InstanceModule } from './instance/instance.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UserModule } from './user/user.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    CacheModule.register(),
    MikroOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        dbName: config.getOrThrow('DB_NAME'),
        host: config.getOrThrow('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        user: config.getOrThrow('DB_USER'),
        password: config.getOrThrow('DB_PASSWORD'),
        entities: ['./dist/**/*.entity.js'],
        entitiesTs: ['./src/**/*.entity.ts'],
        metadataProvider: ReflectMetadataProvider,
      }),
      inject: [ConfigService],
      driver: PostgreSqlDriver,
    }),
    AuthModule,
    InstanceModule,
    UserModule,
  ],
  controllers: [AppController],
  providers: [AppService, AuthGuard],
})
export class AppModule {}
