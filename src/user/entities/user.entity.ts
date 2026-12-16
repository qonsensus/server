import {
  Entity,
  OneToOne,
  PrimaryKey,
  Property,
} from '@mikro-orm/decorators/legacy';
import { BaseEntity } from '../../common/entities/base-entity.js';
import { AuthPackage } from '../../auth/entities/auth-package.entity.js';
import type { Rel } from '@mikro-orm/core';

@Entity()
export class User implements BaseEntity {
  @PrimaryKey({ type: 'bigint', autoincrement: true })
  id: bigint;

  @PrimaryKey({ type: 'datetime' })
  createdAt: Date;

  @PrimaryKey({ type: 'datetime' })
  updatedAt: Date;

  @Property()
  displayName: string;

  @Property({ nullable: true })
  motd?: string;

  @Property({ nullable: true })
  avatarUrl?: string;

  @OneToOne(() => AuthPackage, (ap) => ap.owner, {
    owner: true,
    orphanRemoval: true,
  })
  authPackage: Rel<AuthPackage>;
}
