import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateIdentitySessions1793090000000 implements MigrationInterface {
  name = 'CreateIdentitySessions1793090000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "identity"."sessions" (
        "sessionId" uuid NOT NULL,
        "userId" uuid NOT NULL,
        "tokenHash" character varying(64) NOT NULL,
        "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL,
        "expiresAt" TIMESTAMP WITH TIME ZONE NOT NULL,
        "revokedAt" TIMESTAMP WITH TIME ZONE,
        CONSTRAINT "PK_sessions_sessionId" PRIMARY KEY ("sessionId"),
        CONSTRAINT "FK_sessions_userId" FOREIGN KEY ("userId")
          REFERENCES "identity"."users"("userId") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_sessions_tokenHash" ON "identity"."sessions" ("tokenHash")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_sessions_userId" ON "identity"."sessions" ("userId")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX "identity"."IDX_sessions_userId"');
    await queryRunner.query('DROP INDEX "identity"."UQ_sessions_tokenHash"');
    await queryRunner.query('DROP TABLE "identity"."sessions"');
  }
}
