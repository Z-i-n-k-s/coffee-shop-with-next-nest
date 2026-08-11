import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';

import type { Response } from 'express';

import { LoginService } from './login.service';
import { LoginDto } from './login.dto';

import { AuthGuard } from '../guards/auth.guard';
import type { AuthenticatedRequest } from '../guards/auth.guard';

@Controller('auth')
export class LoginController {
  constructor(
    private readonly loginService: LoginService,
  ) {}

  @Post('login')
  login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true })
    response: Response,
  ) {
    return this.loginService.login(
      loginDto,
      response,
    );
  }

  @Get('me')
  @UseGuards(AuthGuard)
  me(
    @Req() request: AuthenticatedRequest,
  ) {
    return {
      user: request.user,
    };
  }
}