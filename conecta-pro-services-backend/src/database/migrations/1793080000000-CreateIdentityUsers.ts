import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateIdentityUsers1793080000000 implements MigrationInterface {
  name = 'CreateIdentityUsers1793080000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE SCHEMA IF NOT EXISTS "identity"');
    await queryRunner.query(
      `CREATE TYPE "identity"."users_role_enum" AS ENUM('CLIENT', 'PROVIDER')`,
    );
    await queryRunner.query(
      `CREATE TYPE "identity"."users_status_enum" AS ENUM('ACTIVE', 'BLOCKED')`,
    );
    await queryRunner.query(`
      CREATE TABLE "identity"."users" (
        "userId" uuid NOT NULL,
        "email" character varying(254) NOT NULL,
        "passwordHash" character varying(255) NOT NULL,
        "role" "identity"."users_role_enum" NOT NULL,
        "status" "identity"."users_status_enum" NOT NULL,
        "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_users_userId" PRIMARY KEY ("userId")
      )
    `);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_users_email" ON "identity"."users" ("email")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "identity"."users"');
    await queryRunner.query('DROP TYPE "identity"."users_status_enum"');
    await queryRunner.query('DROP TYPE "identity"."users_role_enum"');
    await queryRunner.query('DROP SCHEMA IF EXISTS "identity"');
  }
}
