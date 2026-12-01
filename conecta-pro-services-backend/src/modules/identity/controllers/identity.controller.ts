import { Body, Controller, Post, UseGuards, HttpStatus, HttpCode } from '@nestjs/common';
import { FrontendOriginGuard } from '../guards/frontend-origin.guard.js';
import { RegisterUserDto } from '../dtos/register-user.dto.js';
import { RegisterUserService } from '../services/register-user.service.js';

interface RegisterUserResponse {
  userId: string;
  email: string;
  role: 'CLIENT' | 'PROVIDER';
}

@Controller('auth')
export class IdentityController {
  constructor(private readonly registerUserService: RegisterUserService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(FrontendOriginGuard)
  async register(@Body() dto: RegisterUserDto): Promise<RegisterUserResponse> {
    const user = await this.registerUserService.register(dto);
    return {
      userId: user.userId,
      email: user.email,
      role: user.role,
    };
  }
}
