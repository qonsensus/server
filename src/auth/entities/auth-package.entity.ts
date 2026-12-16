import {
  Entity,
  OneToOne,
  PrimaryKey,
  Property,
} from '@mikro-orm/decorators/legacy';
import { User } from '../../user/entities/user.entity.js';
import type { Rel } from '@mikro-orm/core';

@Entity()
export class AuthPackage {
  @PrimaryKey({ type: 'bigint', autoincrement: true })
  id: bigint;

  @Property({ index: true })
  username: string;

  @Property({ type: 'text' })
  registrationRecord: string;

  @OneToOne(() => User, (user) => user.authPackage, {
    owner: false,
    orphanRemoval: true,
  })
  owner: Rel<User>;
}
