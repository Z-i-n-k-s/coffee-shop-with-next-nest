
import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import * as bcrypt from 'bcrypt';

import type { Response } from 'express';

import {
  User,
  UserDocument,
} from '../../users/schemas/user.schema';

import { TokenService } from '../common/token.service';
import { AuthSessionService } from '../common/auth-session.service';

import { LoginDto } from './login.dto';

@Injectable()
export class LoginService {
  constructor(
  @InjectModel(User.name)
  private readonly userModel: Model<UserDocument>,

  private readonly tokenService: TokenService,

  private readonly authSessionService: AuthSessionService,
) {}

  async login(
    loginDto: LoginDto,
    response: Response,
  ) {
    const email =
      loginDto.email
        .toLowerCase()
        .trim();

    const user =
      await this.userModel.findOne({
        email,
      });

    if (!user || !user.isActive) {
      throw new UnauthorizedException(
        'Invalid email or password.',
      );
    }

    const passwordMatches =
      await bcrypt.compare(
        loginDto.password,
        user.password,
      );

    if (!passwordMatches) {
      throw new UnauthorizedException(
        'Invalid email or password.',
      );
    }

    const accessToken =
      await this.tokenService.createAccessToken(
        user,
      );

    const refreshToken =
      await this.tokenService.createRefreshToken(
        user,
      );

    await this.authSessionService.createSession(
      user,
      refreshToken,
    );

    this.tokenService.setAuthCookies(
      response,
      accessToken,
      refreshToken,
    );

    return {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  }
}
