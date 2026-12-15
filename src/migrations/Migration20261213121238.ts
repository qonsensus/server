import { Migration } from '@mikro-orm/migrations';

export class Migration20261213121238 extends Migration {
  override name = 'Migration20261213121238';

  override up(): void | Promise<void> {
    this.addSql(
      `alter table "auth_package" alter column "registration_record" type text using ("registration_record"::text);`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(
      `alter table "auth_package" alter column "registration_record" type varchar(255) using ("registration_record"::varchar(255));`,
    );
  }
}
