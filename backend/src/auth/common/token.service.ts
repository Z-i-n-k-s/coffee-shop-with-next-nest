import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

import type { Response } from 'express';
import type { SignOptions } from 'jsonwebtoken';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import {
  User,
  UserDocument,
} from '../../users/schemas/user.schema';

import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
} from './auth.constants';

import {
  durationToMilliseconds,
} from './auth.utils';

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  /*
   * ==================================================
   * ACCESS TOKEN
   * ==================================================
   */

  async createAccessToken(
    user: UserDocument,
  ) {
    const expiresIn =
      this.configService.get<string>(
        'JWT_ACCESS_EXPIRES_IN',
      ) ?? '15m';

    return this.jwtService.signAsync(
      {
        sub: user._id.toString(),
        email: user.email,
        role: user.role,
      },
      {
        secret:
          this.configService.getOrThrow<string>(
            'JWT_ACCESS_SECRET',
          ),
        expiresIn:
          expiresIn as SignOptions['expiresIn'],
      },
    );
  }

  async verifyAccessToken(
    accessToken: string,
  ) {
    return this.jwtService.verifyAsync<{
      sub: string;
      email: string;
      role: string;
    }>(accessToken, {
      secret:
        this.configService.getOrThrow<string>(
          'JWT_ACCESS_SECRET',
        ),
    });
  }

  async getUserFromAccessToken(
    userId: string,
  ) {
    const user =
      await this.userModel.findById(userId);

    if (!user || !user.isActive) {
      return null;
    }

    return user;
  }

  /*
   * ==================================================
   * REFRESH TOKEN
   *
   * Refresh tokens are ONLY created during
   * login/register.
   *
   * They are NEVER rotated during automatic
   * access-token recovery.
   * ==================================================
   */

  async createRefreshToken(
    user: UserDocument,
  ) {
    const expiresIn =
      this.configService.get<string>(
        'JWT_REFRESH_EXPIRES_IN',
      ) ?? '7d';

    return this.jwtService.signAsync(
      {
        sub: user._id.toString(),
      },
      {
        secret:
          this.configService.getOrThrow<string>(
            'JWT_REFRESH_SECRET',
          ),
        expiresIn:
          expiresIn as SignOptions['expiresIn'],
      },
    );
  }

  async verifyRefreshToken(
    refreshToken: string,
  ) {
    return this.jwtService.verifyAsync<{
      sub: string;
    }>(refreshToken, {
      secret:
        this.configService.getOrThrow<string>(
          'JWT_REFRESH_SECRET',
        ),
    });
  }

  /*
   * ==================================================
   * EXPIRY CONFIGURATION
   * ==================================================
   */

  getAccessTokenExpiresIn() {
    return (
      this.configService.get<string>(
        'JWT_ACCESS_EXPIRES_IN',
      ) ?? '15m'
    );
  }

  getRefreshTokenExpiresIn() {
    return (
      this.configService.get<string>(
        'JWT_REFRESH_EXPIRES_IN',
      ) ?? '7d'
    );
  }

  /*
   * ==================================================
   * COOKIE HELPERS
   * ==================================================
   */

  private isProduction() {
    return (
      this.configService.get<string>(
        'NODE_ENV',
      ) === 'production'
    );
  }

  setAccessTokenCookie(
    response: Response,
    accessToken: string,
  ) {
    const production =
      this.isProduction();

    response.cookie(
      ACCESS_TOKEN_COOKIE,
      accessToken,
      {
        httpOnly: true,
        secure: production,
        sameSite: production
          ? 'none'
          : 'lax',
        maxAge:
          durationToMilliseconds(
            this.getAccessTokenExpiresIn(),
          ),
        path: '/',
      },
    );
  }

  setAuthCookies(
    response: Response,
    accessToken: string,
    refreshToken: string,
  ) {
    this.setAccessTokenCookie(
      response,
      accessToken,
    );

    const production =
      this.isProduction();

    response.cookie(
      REFRESH_TOKEN_COOKIE,
      refreshToken,
      {
        httpOnly: true,
        secure: production,
        sameSite: production
          ? 'none'
          : 'lax',
        maxAge:
          durationToMilliseconds(
            this.getRefreshTokenExpiresIn(),
          ),
        path: '/',
      },
    );
  }

  clearAuthCookies(
    response: Response,
  ) {
    const production =
      this.isProduction();

    const cookieOptions = {
      httpOnly: true,
      secure: production,
      sameSite: production
        ? ('none' as const)
        : ('lax' as const),
      path: '/',
    };

    response.clearCookie(
      ACCESS_TOKEN_COOKIE,
      cookieOptions,
    );

    response.clearCookie(
      REFRESH_TOKEN_COOKIE,
      cookieOptions,
    );
  }
}