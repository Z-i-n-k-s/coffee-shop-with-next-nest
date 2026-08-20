import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { AuthGuard } from '../../../auth/guards/auth.guard';

import { AdminGuard } from '../../guards/admin.guard';

import { CreateBranchDto, CreateBranchResponseDto } from './create-branch.dto';

import { CreateBranchService } from './create-branch.service';

@ApiTags('Admin - Branches')
@ApiCookieAuth()
@Controller('branches')
@UseGuards(AuthGuard, AdminGuard)
export class CreateBranchController {
  constructor(private readonly createBranchService: CreateBranchService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new branch',

    description:
      'Creates a main, regular, or bakery branch. Admin authentication is required.',
  })
  @ApiCreatedResponse({
    description: 'Branch created successfully.',

    type: CreateBranchResponseDto,
  })
  @ApiBadRequestResponse({
    description:
      'Invalid branch information, operating hours, timezone, or manager assignment.',
  })
  @ApiUnauthorizedResponse({
    description: 'Authentication required.',
  })
  @ApiForbiddenResponse({
    description: 'Administrator access required.',
  })
  @ApiNotFoundResponse({
    description: 'Selected manager does not exist.',
  })
  @ApiConflictResponse({
    description:
      'An active branch with the same name already exists, or an active main branch already exists.',
  })
  create(
    @Body()
    dto: CreateBranchDto,
  ): Promise<CreateBranchResponseDto> {
    return this.createBranchService.create(dto);
  }
}
