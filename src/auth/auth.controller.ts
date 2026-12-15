import { Body, Controller, Get, HttpCode, Post, Req, Res, UseFilters, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { LoginDto } from './dto/login.dto.js';
import { LoginUseCase } from './application/login.use-case.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { InvalidCredentialsFilter } from './filters/invalid-credentials.filter.js';
import { ACCESS_TOKEN_COOKIE, accessTokenCookieOptions } from './auth.constants.js';
import type { AuthenticatedRequest } from './auth.types.js';

@Controller('auth')
@UseFilters(InvalidCredentialsFilter)
export class AuthController {
  constructor(private readonly loginUseCase: LoginUseCase) {}

  @Post('login')
  @HttpCode(200)
  async login(@Body() loginDto: LoginDto, @Res({ passthrough: true }) response: Response) {
    const loginResult = await this.loginUseCase.execute(loginDto);
    response.cookie(ACCESS_TOKEN_COOKIE, loginResult.accessToken, accessTokenCookieOptions());
    return loginResult.user; // token hanya ada di cookie, tidak di body
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie(ACCESS_TOKEN_COOKIE, accessTokenCookieOptions());
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getCurrentUser(@Req() request: AuthenticatedRequest) {
    return { userId: request.authenticatedUser?.userId };
  }
}
