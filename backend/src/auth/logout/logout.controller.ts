import {
  Controller,
  Post,
  Req,
  Res,
} from '@nestjs/common';

import type {
  Request,
  Response,
} from 'express';

import {
  REFRESH_TOKEN_COOKIE,
} from '../common/auth.constants';

import { LogoutService } from './logout.service';

@Controller('auth')
export class LogoutController {
  constructor(
    private readonly logoutService: LogoutService,
  ) {}

  @Post('logout')
  logout(
    @Req() request: Request,
    @Res({ passthrough: true })
    response: Response,
  ) {
    const refreshToken =
      request.cookies?.[
        REFRESH_TOKEN_COOKIE
      ];

    return this.logoutService.logout(
      refreshToken,
      response,
    );
  }
}