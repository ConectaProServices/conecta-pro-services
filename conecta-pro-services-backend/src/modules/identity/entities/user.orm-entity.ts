import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import type { UserAccount } from '../repositories/user.repository.interface.js';

@Index('UQ_users_email', ['email'], { unique: true })
@Entity({ name: 'users', schema: 'identity' })
export class UserEntity implements UserAccount {
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'PK_users_userId' })
  userId: string;

  @Column({ type: 'varchar', length: 254 })
  email: string;

  @Column({ type: 'varchar', length: 255 })
  passwordHash: string;

  @Column({ type: 'enum', enum: ['CLIENT', 'PROVIDER'], enumName: 'users_role_enum' })
  role: UserAccount['role'];

  @Column({ type: 'enum', enum: ['ACTIVE', 'BLOCKED'], enumName: 'users_status_enum' })
  status: UserAccount['status'];

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt: Date;
}
