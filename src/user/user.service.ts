import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository } from '@mikro-orm/postgresql';
import { User } from './entities/user.entity.js';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: EntityRepository<User>,
  ) {}

  async getUserById(id: bigint): Promise<User> {
    const user = await this.userRepository.findOne({ id });
    if (!user)
      throw new NotFoundException(`User with id '${id}' was not found.`);
    return user;
  }
}
