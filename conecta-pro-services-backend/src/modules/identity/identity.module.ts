import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmUserRepository } from '../../infraestructure/persistence/identity/typeorm-user.repository.js';
import { PASSWORD_HASHER } from './ports/password-hasher.interface.js';
import { USER_REPOSITORY } from './repositories/user.repository.interface.js';
import { RegisterUserService } from './services/register-user.service.js';
import { IdentityController } from './controllers/identity.controller.js';
import { FrontendOriginGuard } from './guards/frontend-origin.guard.js';
import { UserEntity } from './entities/user.orm-entity.js';
import { Argon2PasswordHasher } from './services/argon2-password-hasher.js';
import { SessionEntity } from './entities/session.orm-entity.js';
import { TypeOrmSessionRepository } from '../../infraestructure/persistence/identity/typeorm-session.repository.js';
import { SESSION_REPOSITORY } from './repositories/session.repository.interface.js';
import { LoginUserService } from './services/login-user.service.js';
import { GetCurrentUserService } from './services/get-current-user.service.js';
import { LogoutUserService } from './services/logout-user.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity, SessionEntity])],
  controllers: [IdentityController],
  providers: [
    RegisterUserService,
    LoginUserService,
    GetCurrentUserService,
    LogoutUserService,
    FrontendOriginGuard,
    TypeOrmUserRepository,
    TypeOrmSessionRepository,
    Argon2PasswordHasher,
    { provide: USER_REPOSITORY, useExisting: TypeOrmUserRepository },
    { provide: PASSWORD_HASHER, useExisting: Argon2PasswordHasher },
    { provide: SESSION_REPOSITORY, useExisting: TypeOrmSessionRepository },
  ],
})
export class IdentityModule {}
