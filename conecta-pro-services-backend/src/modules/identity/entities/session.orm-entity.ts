import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

@Index('UQ_sessions_tokenHash', ['tokenHash'], { unique: true })
@Index('IDX_sessions_userId', ['userId'])
@Entity({ name: 'sessions', schema: 'identity' })
export class SessionEntity {
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'PK_sessions_sessionId' })
  sessionId: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'varchar', length: 64 })
  tokenHash: string;

  @Column({ type: 'timestamp with time zone' })
  createdAt: Date;

  @Column({ type: 'timestamp with time zone' })
  expiresAt: Date;

  @Column({ type: 'timestamp with time zone', nullable: true })
  revokedAt: Date | null;
}
