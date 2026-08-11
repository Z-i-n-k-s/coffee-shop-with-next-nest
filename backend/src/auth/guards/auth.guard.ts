import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response } from 'express';

import { AuthSessionService } from '../common/auth-session.service';
import { TokenService } from '../common/token.service';

import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
} from '../common/auth.constants';

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly tokenService: TokenService,
    private readonly authSessionService: AuthSessionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const httpContext = context.switchToHttp();

    const request = httpContext.getRequest<AuthenticatedRequest>();

    const response = httpContext.getResponse<Response>();

    /*
     * ==================================================
     * 1. TRY EXISTING ACCESS TOKEN
     * ==================================================
     */

    const accessToken = request.cookies?.[ACCESS_TOKEN_COOKIE];

    if (accessToken) {
      try {
        const payload = await this.tokenService.verifyAccessToken(accessToken);

        const user = await this.tokenService.getUserFromAccessToken(
          payload.sub,
        );

        if (!user || !user.isActive) {
          this.tokenService.clearAuthCookies(response);

          throw new UnauthorizedException('User account is unavailable.');
        }

        request.user = {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        };

        return true;
      } catch (error) {
        /*
         * If the user itself is unavailable,
         * do not attempt refresh.
         */
        if (
          error instanceof UnauthorizedException &&
          error.message === 'User account is unavailable.'
        ) {
          throw error;
        }

        /*
         * Access token is invalid or expired.
         *
         * Continue to refresh-token authentication.
         */
      }
    }

    /*
     * ==================================================
     * 2. ACCESS TOKEN FAILED
     *    → TRY REFRESH TOKEN
     * ==================================================
     */

    const refreshToken = request.cookies?.[REFRESH_TOKEN_COOKIE];

    if (!refreshToken) {
      this.tokenService.clearAuthCookies(response);

      throw new UnauthorizedException('Authentication required.');
    }

    /*
     * ==================================================
     * 3. VALIDATE EXISTING REFRESH SESSION
     *
     * AuthSessionService:
     * - verifies refresh JWT
     * - checks DB session
     * - checks revokedAt
     * - checks expiry
     * - checks user
     * - creates a new access token
     *
     * IMPORTANT:
     * The refresh token itself is NOT rotated.
     * ==================================================
     */

    const refreshed = await this.authSessionService.refreshAccessToken(
      refreshToken,
      response,
    );

    /*
     * ==================================================
     * 4. REFRESH FAILED
     * ==================================================
     */

    if (!refreshed) {
      this.tokenService.clearAuthCookies(response);

      throw new UnauthorizedException('Authentication session has expired.');
    }

    /*
     * ==================================================
     * 5. REFRESH SUCCESSFUL
     *
     * A new access token has already been
     * written to the response cookie.
     *
     * Continue the SAME request.
     * ==================================================
     */

    request.user = {
      id: refreshed.user._id.toString(),
      name: refreshed.user.name,
      email: refreshed.user.email,
      role: refreshed.user.role,
    };

    return true;
  }
}
