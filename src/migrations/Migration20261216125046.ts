import { Migration } from '@mikro-orm/migrations';

export class Migration20261216125046 extends Migration {
  override name = 'Migration20261216125046';

  override up(): void | Promise<void> {
    this.addSql(`alter table "user" alter column "avatar_url" drop not null;`);
    this.addSql(`alter table "user" alter column "motd" drop not null;`);

    this.addSql(`create sequence if not exists "user_id_seq";`);
    this.addSql(
      `select setval('"user_id_seq"', (select max("id") from "user"));`,
    );
    this.addSql(
      `alter table "user" alter column "id" set default nextval('"user_id_seq"');`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "user" alter column "id" drop default;`);

    this.addSql(`alter table "user" alter column "motd" set not null;`);
    this.addSql(`alter table "user" alter column "avatar_url" set not null;`);
  }
}
