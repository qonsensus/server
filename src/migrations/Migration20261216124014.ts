import { Migration } from '@mikro-orm/migrations';

export class Migration20261216124014 extends Migration {
  override name = 'Migration20261216124014';

  override up(): void | Promise<void> {
    this.addSql(
      `create table "user" ("id" bigint not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, "display_name" varchar(255) not null, "motd" varchar(255) not null, "avatar_url" varchar(255) not null, "auth_package_id" bigint not null, primary key ("id", "created_at", "updated_at"));`,
    );
    this.addSql(
      `alter table "user" add constraint "user_auth_package_id_unique" unique ("auth_package_id");`,
    );

    this.addSql(
      `alter table "user" add constraint "user_auth_package_id_foreign" foreign key ("auth_package_id") references "auth_package" ("id");`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(`drop table if exists "user" cascade;`);
  }
}
