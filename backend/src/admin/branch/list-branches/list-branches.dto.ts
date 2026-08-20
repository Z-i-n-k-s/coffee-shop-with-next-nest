import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { BranchType, BranchStatus } from '../schemas/branch.schema';

export class BranchManagerResponseDto {
  @ApiProperty({
    example: '689c7cb37cb91ea829073051',
  })
  id: string;

  @ApiProperty({
    example: 'John Doe',
  })
  name: string;

  @ApiProperty({
    example: 'john@example.com',
  })
  email: string;

  @ApiProperty({
    example: 'ADMIN',
  })
  role: string;

  @ApiProperty({
    example: true,
  })
  isActive: boolean;
}

export class ListBranchItemResponseDto {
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
    example: BranchType.REGULAR,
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
    enum: BranchStatus,
    example: BranchStatus.ACTIVE,
  })
  status: BranchStatus;

  @ApiPropertyOptional({
    type: BranchManagerResponseDto,
    nullable: true,
  })
  manager: BranchManagerResponseDto | null;

  @ApiPropertyOptional({
    nullable: true,
    example: null,
  })
  archivedAt: Date | null;

  @ApiProperty()
  createdAt?: Date;

  @ApiProperty()
  updatedAt?: Date;
}

export class ListBranchesResponseDto {
  @ApiProperty({
    example: 4,
  })
  total: number;

  @ApiProperty({
    type: [ListBranchItemResponseDto],
  })
  branches: ListBranchItemResponseDto[];
}
