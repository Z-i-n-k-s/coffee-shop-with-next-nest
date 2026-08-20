import { IsOptional, IsString, MinLength } from 'class-validator';

export class SuspendUserDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  reason?: string;
}
