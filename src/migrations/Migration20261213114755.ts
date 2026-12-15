import { Migration } from '@mikro-orm/migrations';

export class Migration20261213114755 extends Migration {
  override name = 'Migration20261213114755';

  override up(): void | Promise<void> {
    this.addSql(
      `create table "auth_package" ("id" bigserial primary key, "username" varchar(255) not null, "registration_record" varchar(255) not null);`,
    );
    this.addSql(
      `create index "auth_package_username_index" on "auth_package" ("username");`,
    );
  }
}
