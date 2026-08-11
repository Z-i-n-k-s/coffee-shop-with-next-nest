import { Injectable } from '@nestjs/common';
import type { Response } from 'express';

import { TokenService } from '../common/token.service';
import { AuthSessionService } from '../common/auth-session.service';

@Injectable()
export class LogoutService {
  constructor(
    private readonly tokenService: TokenService,
    private readonly authSessionService: AuthSessionService,
  ) {}

  async logout(
    refreshToken: string | undefined,
    response: Response,
  ) {
    if (refreshToken) {
      await this.authSessionService.revokeSession(
        refreshToken,
      );
    }

    this.tokenService.clearAuthCookies(
      response,
    );

    return {
      message: 'Logged out successfully.',
    };
  }
}