import { IsMongoId } from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { BranchStatus, BranchType } from '../schemas/branch.schema';

/*
 * ==========================================
 * ROUTE PARAM DTO
 * ==========================================
 *
 * Validates:
 *
 * /branches/:id/archive
 *
 * The id must be a valid MongoDB ObjectId.
 */

export class ArchiveBranchParamsDto {
  @ApiProperty({
    example: '689c7f9947a95d3921f85432',
    description: 'MongoDB ObjectId of the branch to archive',
  })
  @IsMongoId({
    message: 'Branch id must be a valid MongoDB ObjectId.',
  })
  id!: string;
}

/*
 * ==========================================
 * ARCHIVE BRANCH RESPONSE DTO
 * ==========================================
 */

export class ArchiveBranchResponseDto {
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
    example: BranchStatus.ARCHIVED,
  })
  status!: BranchStatus;

  @ApiPropertyOptional({
    example: '689c7cb37cb91ea829073051',
    nullable: true,
  })
  managerId!: string | null;

  @ApiProperty({
    example: '2026-08-16T10:30:00.000Z',
  })
  archivedAt!: Date;

  @ApiPropertyOptional({
    example: '2026-08-13T06:00:00.000Z',
  })
  createdAt?: Date;

  @ApiPropertyOptional({
    example: '2026-08-16T10:30:00.000Z',
  })
  updatedAt?: Date;
}
