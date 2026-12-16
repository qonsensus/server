import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { AuthPackage } from './entities/auth-package.entity.js';
import { EntityManager, EntityRepository } from '@mikro-orm/postgresql';
import { ConfigService } from '@nestjs/config';
import { StartRegistrationDto } from './dtos/start-registration.dto.js';
import * as opaque from '@serenity-kit/opaque';
import { Cache, CACHE_MANAGER } from '@nestjs/cache-manager';
import { StartRegistrationResponseDto } from './dtos/start-registration-response.dto.js';
import { v4 } from 'uuid';
import { FinishRegistrationResponseDto } from './dtos/finish-registration-response.dto.js';
import { FinishRegistrationDto } from './dtos/finish-registration.dto.js';
import { StartLoginDto } from './dtos/start-login.dto.js';
import { StartLoginResponseDto } from './dtos/start-login-response.dto.js';
import { FinishLoginDto } from './dtos/finish-login.dto.js';
import { FinishLoginResponseDto } from './dtos/finish-login-response.dto.js';
import { User } from '../user/entities/user.entity.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(AuthPackage)
    private readonly authPackageRepository: EntityRepository<AuthPackage>,
    @InjectRepository(User)
    private readonly userRepository: EntityRepository<User>,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    private readonly config: ConfigService,
    private readonly em: EntityManager,
  ) {}

  async startRegistration(
    payload: StartRegistrationDto,
  ): Promise<StartRegistrationResponseDto> {
    // ensure that a user with this username does not exist
    const user = await this.authPackageRepository.findOne({
      username: payload.username,
    });
    if (user)
      throw new ConflictException({ errors: ['This user already exists.'] });

    // generate registration response
    const serverSetup = this.config.getOrThrow<string>('OPAQUE_SETUP');
    const { registrationResponse } = opaque.server.createRegistrationResponse({
      serverSetup,
      userIdentifier: payload.username,
      registrationRequest: payload.registrationRequest,
    });

    // generate short-lived registration token
    // this is done to ensure that the client is not able to change the username on finishRegistration
    const registrationToken = v4();
    await this.cache.set(
      `registrationState:${payload.username}`,
      { registrationToken },
      10000,
    );

    return { registrationResponse, registrationToken };
  }

  async finishRegistration(
    payload: FinishRegistrationDto,
  ): Promise<FinishRegistrationResponseDto> {
    // get registration state from cache and validate token
    const cacheKey = `registrationState:${payload.username}`;
    const tokenFromCache = await this.cache.get<{ registrationToken: string }>(
      cacheKey,
    );
    if (!tokenFromCache || tokenFromCache.registrationToken == '')
      throw new NotFoundException(
        `No registration state found for '${payload.username}'`,
      );
    const tokenValid =
      tokenFromCache.registrationToken == payload.registrationToken;
    if (!tokenValid)
      throw new UnauthorizedException(`Provided token is not valid.`);

    const user = this.userRepository.create({
      createdAt: new Date(),
      updatedAt: new Date(),
      avatarUrl: undefined,
      displayName: payload.username,
      motd: undefined,
      authPackage: new AuthPackage(),
    });

    // create auth package in db
    const authPackage = this.authPackageRepository.create({
      owner: user,
      registrationRecord: payload.registrationRecord,
      username: payload.username,
    });
    user.authPackage = authPackage;
    await this.em.flush();

    return {
      authPackage: authPackage,
      message: `User '${authPackage.username}' registered successfully.`,
      success: true,
    };
  }

  async startLogin(data: StartLoginDto): Promise<StartLoginResponseDto> {
    // fetch auth package based on provided username
    const authPackage = await this.authPackageRepository.findOne({
      username: data.username,
    });
    if (!authPackage)
      throw new NotFoundException(`User '${data.username}' does not exist.`);
    const serverSetup = this.config.getOrThrow<string>('OPAQUE_SETUP');
    // create login request
    const { loginResponse, serverLoginState } = opaque.server.startLogin({
      userIdentifier: data.username,
      registrationRecord: authPackage.registrationRecord,
      serverSetup,
      startLoginRequest: data.startLoginRequest,
    });
    // cache login state for 10 seconds -> needed to finish login request
    await this.cache.set(
      `loginState:${data.username}`,
      serverLoginState,
      10000,
    );
    return {
      loginResponse,
    };
  }

  async finishLogin(data: FinishLoginDto): Promise<FinishLoginResponseDto> {
    const serverLoginState = await this.cache.get<string>(
      `loginState:${data.username}`,
    );
    if (!serverLoginState)
      throw new NotFoundException(
        `Login state for '${data.username}' has expired or does not exist.`,
      );
    const authPackage = await this.authPackageRepository.findOne(
      { username: data.username },
      { populate: ['owner'] },
    );
    if (!authPackage)
      throw new NotFoundException(
        `No auth package found for user '${data.username}'.`,
      );
    const sessionKey = opaque.server.finishLogin({
      finishLoginRequest: data.finishLoginRequest,
      serverLoginState,
    }).sessionKey;
    // 7 days in ms
    const sessionKeyTtl = 7 * 24 * 60 * 60 * 1000;
    const sessionCacheKey = sessionKey;
    await this.cache.set<bigint>(
      sessionCacheKey,
      authPackage.owner.id,
      sessionKeyTtl,
    );
    // enable automatic refresh when TTL is below 1 hour
    await this.cache.wrap<bigint>(sessionCacheKey, () => authPackage.owner.id, {
      ttl: sessionKeyTtl,
      refreshThreshold: 60 * 60 * 1000,
    });
    return {
      sessionToken: sessionKey,
    };
  }
}
