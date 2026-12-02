import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { LoginUserDto } from '../dtos/login-user.dto.js';
import { FrontendOriginGuard } from '../guards/frontend-origin.guard.js';
import { RegisterUserDto } from '../dtos/register-user.dto.js';
import {
  getSessionCookieOptions,
  getSessionToken,
  SESSION_COOKIE_NAME,
} from '../cookies/session-cookie.js';
import { LoginUserService } from '../services/login-user.service.js';
import { RegisterUserService } from '../services/register-user.service.js';
import {
  GetCurrentUserService,
  type CurrentUserProfile,
} from '../services/get-current-user.service.js';
import { LogoutUserService } from '../services/logout-user.service.js';

interface RegisterUserResponse {
  userId: string;
  email: string;
  role: 'CLIENT' | 'PROVIDER';
}

@Controller('auth')
export class IdentityController {
  constructor(
    private readonly registerUserService: RegisterUserService,
    private readonly loginUserService: LoginUserService,
    private readonly getCurrentUserService: GetCurrentUserService,
    private readonly logoutUserService: LogoutUserService,
  ) {}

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

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UseGuards(FrontendOriginGuard)
  async login(
    @Body() dto: LoginUserDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<RegisterUserResponse> {
    const result = await this.loginUserService.login(dto);
    response.cookie(
      SESSION_COOKIE_NAME,
      result.sessionToken,
      getSessionCookieOptions(request.secure),
    );
    return {
      userId: result.user.userId,
      email: result.user.email,
      role: result.user.role,
    };
  }

  @Get('me')
  async me(@Req() request: Request): Promise<CurrentUserProfile> {
    return this.getCurrentUserService.getCurrentUser(
      getSessionToken(request.headers.cookie),
    );
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(FrontendOriginGuard)
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.logoutUserService.logout(
      getSessionToken(request.headers.cookie),
    );
    response.cookie(SESSION_COOKIE_NAME, '', {
      ...getSessionCookieOptions(request.secure),
      maxAge: 0,
    });
  }
}
