import {
  IsEnum,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { BranchType } from '../schemas/branch.schema';

/* eslint-disable @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
export class CreateBranchDto {
  @ApiProperty({
    example: 'Dhanmondi Branch',
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    enum: BranchType,
    enumName: 'BranchType',
    example: BranchType.REGULAR,
  })
  @IsEnum(BranchType)
  type: BranchType;

  @ApiProperty({
    example: 'Road 27, Dhanmondi, Dhaka',
  })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({
    example: 'Asia/Dhaka',
    maxLength: 64,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  timezone: string;

  @ApiProperty({
    example: '08:00',
    description: 'Branch opening time in HH:mm format',
  })
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'openTime must be in HH:mm format.',
  })
  openTime: string;

  @ApiProperty({
    example: '22:00',
    description: 'Branch closing time in HH:mm format',
  })
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'closeTime must be in HH:mm format.',
  })
  closeTime: string;

  @ApiProperty({
    example: 5,
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  maxChefs: number;

  @ApiProperty({
    example: 10,
    minimum: 0,
    description: 'Kitchen queue threshold used to trigger busy alerts',
  })
  @IsInt()
  @Min(0)
  kitchenBusyThreshold: number;

  @ApiPropertyOptional({
    example: '689c7cb37cb91ea829073051',
    description: 'MongoDB ObjectId of the assigned manager',
  })
  @IsOptional()
  @IsMongoId()
  managerId?: string;
}

/*
 * ==========================================
 * RESPONSE DTO
 * ==========================================
 */

export class CreateBranchResponseDto {
  @ApiProperty({
    example: '689c7f9947a95d3921f85432',
  })
  id: string;

  @ApiProperty({
    example: 'Dhanmondi Branch',
  })
  name: string;

  @ApiProperty({
    enum: BranchType,
  })
  type: BranchType;

  @ApiProperty({
    example: 'Road 27, Dhanmondi, Dhaka',
  })
  address: string;

  @ApiProperty({
    example: 'Asia/Dhaka',
  })
  timezone: string;

  @ApiProperty({
    example: '08:00',
  })
  openTime: string;

  @ApiProperty({
    example: '22:00',
  })
  closeTime: string;

  @ApiProperty({
    example: 5,
  })
  maxChefs: number;

  @ApiProperty({
    example: 10,
  })
  kitchenBusyThreshold: number;

  @ApiProperty({
    example: 'active',
  })
  status: string;

  @ApiPropertyOptional({
    example: '689c7cb37cb91ea829073051',
    nullable: true,
  })
  managerId: string | null;

  @ApiPropertyOptional({
    nullable: true,
    example: null,
  })
  archivedAt: Date | null;

  @ApiProperty({
    example: '2026-08-13T06:00:00.000Z',
  })
  createdAt?: Date;

  @ApiProperty({
    example: '2026-08-13T06:00:00.000Z',
  })
  updatedAt?: Date;
}
/* eslint-enable @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
