import { Body, Controller, Post } from '@nestjs/common';

import { ChangePasswordService } from '../../users/change-password/change-password.service';

import { PasswordVerificationPurpose } from '../../users/change-password/schemas/password-verification.schema';

import {
  ForgotPasswordDto,
  VerifyForgotPasswordCodeDto,
} from './forgot-password.dto';
import { SetNewPasswordDto } from '../../users/change-password/change-password.dto';

@Controller('auth/forgot-password')
export class ForgotPasswordController {
  constructor(private readonly changePasswordService: ChangePasswordService) {}

  @Post('request-code')
  requestCode(@Body() dto: ForgotPasswordDto) {
    return this.changePasswordService.requestCode(
      dto.email,
      PasswordVerificationPurpose.FORGOT_PASSWORD,
    );
  }
  @Post('set-password')
  setNewPassword(@Body() dto: SetNewPasswordDto) {
    return this.changePasswordService.setNewPassword(
      dto.verificationId,
      dto.newPassword,
    );
  }

  @Post('verify-code')
  verifyCode(@Body() dto: VerifyForgotPasswordCodeDto) {
    return this.changePasswordService.verifyCode(
      dto.verificationId,
      dto.code,
      PasswordVerificationPurpose.FORGOT_PASSWORD,
    );
  }
}
