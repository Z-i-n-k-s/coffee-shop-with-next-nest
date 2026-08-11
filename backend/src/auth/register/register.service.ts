import {
  ConflictException,
  Injectable,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import * as bcrypt from 'bcrypt';

import type { Response } from 'express';

import {
  User,
  UserDocument,
  UserRole,
} from '../../users/schemas/user.schema';

import { TokenService } from '../common/token.service';
import { AuthSessionService } from '../common/auth-session.service';

import { RegisterDto } from './register.dto';

@Injectable()
export class RegisterService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    private readonly tokenService: TokenService,

    private readonly authSessionService: AuthSessionService,
  ) {}

  async register(
    registerDto: RegisterDto,
    response: Response,
  ) {
    const email =
      registerDto.email
        .toLowerCase()
        .trim();

    const existingUser =
      await this.userModel.findOne({
        email,
      });

    if (existingUser) {
      throw new ConflictException(
        'An account with this email already exists.',
      );
    }

    const hashedPassword =
      await bcrypt.hash(
        registerDto.password,
        12,
      );

    const user =
      await this.userModel.create({
        name: registerDto.name.trim(),
        email,
        password: hashedPassword,
        role: UserRole.USER,
        isActive: true,
      });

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