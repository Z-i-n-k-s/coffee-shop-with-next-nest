import { Module, forwardRef } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';

import { TokenService } from './common/token.service';
import { AuthGuard } from './guards/auth.guard';
import { AuthSessionService } from './common/auth-session.service';

import { LogoutController } from './logout/logout.controller';
import { LogoutService } from './logout/logout.service';

import { User, UserSchema } from '../users/schemas/user.schema';

import {
  AuthSession,
  AuthSessionSchema,
} from './schemas/auth-session.schema';

import { RegisterController } from './register/register.controller';
import { RegisterService } from './register/register.service';

import { LoginController } from './login/login.controller';
import { LoginService } from './login/login.service';

import { UsersModule } from '../users/users.module';

import { ForgotPasswordController } from './forgot-password/forgot-password.controller';

@Module({
  imports: [
    JwtModule.register({}),

    MongooseModule.forFeature([
      {
        name: User.name,
        schema: UserSchema,
      },
      {
        name: AuthSession.name,
        schema: AuthSessionSchema,
      },
    ]),

    forwardRef(() => UsersModule),
  ],

  controllers: [
    RegisterController,
    LoginController,
    LogoutController,
    ForgotPasswordController,
  ],

  providers: [
    RegisterService,
    LoginService,
    TokenService,
    AuthSessionService,
    AuthGuard,
    LogoutService,
  ],

  exports: [
    AuthGuard,
    TokenService,
    AuthSessionService,
  ],
})
export class AuthModule {}