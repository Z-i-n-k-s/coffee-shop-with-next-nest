import {
  IsNotEmpty,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';


export class VerifyPasswordCodeDto {
  @IsString()
  @IsNotEmpty()
  verificationId: string;

  @IsString()
  @Matches(/^\d{6}$/, {
    message: 'Verification code must be 6 digits.',
  })
  code: string;
}
export class SetNewPasswordDto {
  @IsString()
  @IsNotEmpty()
  verificationId: string;

  @IsString()
  @MinLength(8)
  newPassword: string;
}