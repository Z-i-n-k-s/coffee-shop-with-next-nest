import {
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { AuthGuard } from '../../auth/guards/auth.guard';
import type { AuthenticatedRequest } from '../../auth/guards/auth.guard';

import { ChangePasswordService } from './change-password.service';

import {
  VerifyPasswordCodeDto,
  SetNewPasswordDto,
} from './change-password.dto';

import { PasswordVerificationPurpose } from './schemas/password-verification.schema';

@Controller('users/change-password')
export class ChangePasswordController {
  constructor(
    private readonly changePasswordService: ChangePasswordService,
  ) {}

  @Post('request-code')
  @UseGuards(AuthGuard)
  requestCode(@Req() request: AuthenticatedRequest) {
    return this.changePasswordService.requestCode(
      request.user.email,
      PasswordVerificationPurpose.PROFILE_CHANGE,
      request.user.id,
    );
  }

  @Post('verify-code')
  @UseGuards(AuthGuard)
  verifyCode(
    @Req() request: AuthenticatedRequest,
    @Body() dto: VerifyPasswordCodeDto,
  ) {
    return this.changePasswordService.verifyCode(
      dto.verificationId,
      dto.code,
      PasswordVerificationPurpose.PROFILE_CHANGE,
      request.user.id,
    );
  }

  @Post('set-password')
  @UseGuards(AuthGuard)
  setNewPassword(
    @Req() request: AuthenticatedRequest,
    @Body() dto: SetNewPasswordDto,
  ) {
    return this.changePasswordService.setNewPassword(
      dto.verificationId,
      dto.newPassword,
      request.user.id,
    );
  }
}