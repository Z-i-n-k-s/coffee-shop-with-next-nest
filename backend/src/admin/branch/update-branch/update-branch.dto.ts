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

import { BranchStatus, BranchType } from '../schemas/branch.schema';

/*
 * ==========================================
 * ROUTE PARAM DTO
 * ==========================================
 */

export class UpdateBranchParamsDto {
  @ApiProperty({
    example: '689c7f9947a95d3921f85432',
    description: 'MongoDB ObjectId of the branch',
  })
  @IsMongoId({
    message: 'Branch id must be a valid MongoDB ObjectId.',
  })
  id!: string;
}

/*
 * ==========================================
 * UPDATE REQUEST DTO
 * ==========================================
 *
 * PATCH means every field is optional.
 *
 * Only fields sent by the frontend
 * will be updated.
 */

export class UpdateBranchDto {
  @ApiPropertyOptional({
    example: 'Dhanmondi Branch',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({
    enum: BranchType,
    enumName: 'BranchType',
    example: BranchType.REGULAR,
  })
  @IsOptional()
  @IsEnum(BranchType)
  type?: BranchType;

  @ApiPropertyOptional({
    example: 'Road 27, Dhanmondi, Dhaka',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  address?: string;

  @ApiPropertyOptional({
    example: 'Asia/Dhaka',
    maxLength: 64,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  timezone?: string;

  @ApiPropertyOptional({
    example: '08:00',
    description: 'Opening time in HH:mm format',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'openTime must be in HH:mm format.',
  })
  openTime?: string;

  @ApiPropertyOptional({
    example: '22:00',
    description: 'Closing time in HH:mm format',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'closeTime must be in HH:mm format.',
  })
  closeTime?: string;

  @ApiPropertyOptional({
    example: 5,
    minimum: 0,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  maxChefs?: number;

  @ApiPropertyOptional({
    example: 10,
    minimum: 0,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  kitchenBusyThreshold?: number;

  /*
   * managerId behavior:
   *
   * undefined
   * → don't change manager
   *
   * Mongo ObjectId
   * → assign/change manager
   *
   * null
   * → remove manager
   */

  @ApiPropertyOptional({
    example: '689c7cb37cb91ea829073051',
    nullable: true,
    description:
      'MongoDB user ObjectId. Send null to remove the current manager.',
  })
  @IsOptional()
  @IsMongoId({
    message: 'managerId must be a valid MongoDB ObjectId.',
  })
  managerId?: string | null;
}

/*
 * ==========================================
 * RESPONSE DTO
 * ==========================================
 */

export class UpdateBranchResponseDto {
  @ApiProperty({
    example: '689c7f9947a95d3921f85432',
  })
  id!: string;

  @ApiProperty({
    example: 'Dhanmondi Branch',
  })
  name!: string;

  @ApiProperty({
    enum: BranchType,
    example: BranchType.REGULAR,
  })
  type!: BranchType;

  @ApiProperty({
    example: 'Road 27, Dhanmondi, Dhaka',
  })
  address!: string;

  @ApiProperty({
    example: 'Asia/Dhaka',
  })
  timezone!: string;

  @ApiProperty({
    example: '08:00',
  })
  openTime!: string;

  @ApiProperty({
    example: '22:00',
  })
  closeTime!: string;

  @ApiProperty({
    example: 5,
  })
  maxChefs!: number;

  @ApiProperty({
    example: 10,
  })
  kitchenBusyThreshold!: number;

  @ApiProperty({
    enum: BranchStatus,
    example: BranchStatus.ACTIVE,
  })
  status!: BranchStatus;

  @ApiPropertyOptional({
    example: '689c7cb37cb91ea829073051',
    nullable: true,
  })
  managerId!: string | null;

  @ApiPropertyOptional({
    nullable: true,
    example: null,
  })
  archivedAt!: Date | null;

  @ApiPropertyOptional()
  createdAt?: Date;

  @ApiPropertyOptional()
  updatedAt?: Date;
}
