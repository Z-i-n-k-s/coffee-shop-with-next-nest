import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { User, UserSchema } from './schemas/user.schema';

import { ProfileController } from './profile/profile.controller';
import { ProfileService } from './profile/profile.service';

import { AuthModule } from '../auth/auth.module';
import { EmailModule } from '../common/email.module';

import { ChangePasswordController } from './change-password/change-password.controller';
import { ChangePasswordService } from './change-password/change-password.service';

import {
  PasswordVerification,
  PasswordVerificationSchema,
} from './change-password/schemas/password-verification.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: User.name,
        schema: UserSchema,
      },
      {
        name: PasswordVerification.name,
        schema: PasswordVerificationSchema,
      },
    ]),

    forwardRef(() => AuthModule),

    EmailModule,
  ],

  controllers: [
    ProfileController,
    ChangePasswordController,
  ],

  providers: [
    ProfileService,
    ChangePasswordService,
  ],

  exports: [
    MongooseModule,
    ChangePasswordService,
  ],
})
export class UsersModule {}