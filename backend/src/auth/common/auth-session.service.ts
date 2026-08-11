import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as crypto from 'crypto';

import type { Response } from 'express';

import {
  AuthSession,
  AuthSessionDocument,
} from '../schemas/auth-session.schema';

import {
  User,
  UserDocument,
} from '../../users/schemas/user.schema';

import {
  durationToMilliseconds,
} from './auth.utils';

import { TokenService } from './token.service';

@Injectable()
export class AuthSessionService {
  constructor(
    @InjectModel(AuthSession.name)
    private readonly authSessionModel: Model<AuthSessionDocument>,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    private readonly configService: ConfigService,

    private readonly tokenService: TokenService,
  ) {}

  /*
   * ==================================================
   * REFRESH TOKEN HASHING
   * ==================================================
   */

  hashRefreshToken(
    refreshToken: string,
  ) {
    return crypto
      .createHash('sha256')
      .update(refreshToken)
      .digest('hex');
  }

  /*
   * ==================================================
   * REFRESH SESSION EXPIRY
   * ==================================================
   */

  getRefreshExpiryDate() {
    const expiresIn =
      this.configService.get<string>(
        'JWT_REFRESH_EXPIRES_IN',
      ) ?? '7d';

    return new Date(
      Date.now() +
        durationToMilliseconds(
          expiresIn,
        ),
    );
  }

  /*
   * ==================================================
   * CREATE SESSION
   *
   * Called only during login/register.
   * ==================================================
   */

  async createSession(
    user: UserDocument,
    refreshToken: string,
  ) {
    const refreshTokenHash =
      this.hashRefreshToken(
        refreshToken,
      );

    return this.authSessionModel.create({
      userId: user._id,
      refreshTokenHash,
      expiresAt:
        this.getRefreshExpiryDate(),
      revokedAt: null,
    });
  }

  /*
   * ==================================================
   * VALIDATE EXISTING SESSION
   *
   * Does not create or rotate refresh tokens.
   * ==================================================
   */

  async validateSession(
    refreshToken: string,
  ) {
    const refreshTokenHash =
      this.hashRefreshToken(
        refreshToken,
      );

    const session =
      await this.authSessionModel.findOne({
        refreshTokenHash,
      });

    if (!session) {
      return null;
    }

    if (session.revokedAt) {
      return null;
    }

    if (
      session.expiresAt.getTime() <=
      Date.now()
    ) {
      return null;
    }

    const user =
      await this.userModel.findById(
        session.userId,
      );

    if (!user || !user.isActive) {
      return null;
    }

    return {
      user,
      session,
    };
  }

  /*
   * ==================================================
   * REVOKE SESSION
   *
   * Called during logout.
   * ==================================================
   */

  async revokeSession(
    refreshToken: string,
  ) {
    const refreshTokenHash =
      this.hashRefreshToken(
        refreshToken,
      );

    return this.authSessionModel.updateOne(
      {
        refreshTokenHash,
        revokedAt: null,
      },
      {
        $set: {
          revokedAt: new Date(),
        },
      },
    );
  }

  async revokeAllUserSessions(userId: string) {
  return this.authSessionModel.updateMany(
    {
      userId,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    },
  );
}

  /*
   * ==================================================
   * AUTOMATIC ACCESS TOKEN RECOVERY
   *
   * Uses the existing refresh token.
   *
   * Does NOT:
   * - create a new refresh token
   * - rotate the refresh token
   * - create a new session
   *
   * It only creates a new access token.
   * ==================================================
   */

  async refreshAccessToken(
    refreshToken: string,
    response: Response,
  ) {
    const refreshSession =
      await this.validateSession(
        refreshToken,
      );

    if (!refreshSession) {
      return null;
    }

    const accessToken =
      await this.tokenService.createAccessToken(
        refreshSession.user,
      );

    this.tokenService.setAccessTokenCookie(
      response,
      accessToken,
    );

    return {
      user: refreshSession.user,
      accessToken,
    };
  }
}