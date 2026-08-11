import { IsEmail, IsString } from 'class-validator';

export class ForgotPasswordDto {
  @IsString()
  @IsEmail()
  email: string;
}

import {
  Length,
} from 'class-validator';


export class VerifyForgotPasswordCodeDto {
  @IsString()
  @Length(6, 6)
  code: string;

  @IsString()
  verificationId: string;
}