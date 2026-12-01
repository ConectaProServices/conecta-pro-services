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

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity])],
  controllers: [IdentityController],
  providers: [
    RegisterUserService,
    FrontendOriginGuard,
    TypeOrmUserRepository,
    Argon2PasswordHasher,
    { provide: USER_REPOSITORY, useExisting: TypeOrmUserRepository },
    { provide: PASSWORD_HASHER, useExisting: Argon2PasswordHasher },
  ],
})
export class IdentityModule {}
