import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { SessionEntity } from '../../../modules/identity/entities/session.orm-entity.js';
import type { ISessionRepository, SessionRecord } from '../../../modules/identity/repositories/session.repository.interface.js';

@Injectable()
export class TypeOrmSessionRepository implements ISessionRepository {
  constructor(
    @InjectRepository(SessionEntity)
    private readonly repository: Repository<SessionEntity>,
  ) {}

  save(session: SessionRecord): Promise<SessionRecord> {
    return this.repository.save(session);
  }
}
