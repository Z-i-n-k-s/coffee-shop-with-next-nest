import { Controller, Get, UseGuards } from '@nestjs/common';

import {
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { AuthGuard } from '../../../auth/guards/auth.guard';

import { AdminGuard } from '../../guards/admin.guard';

import { ListBranchesResponseDto } from './list-branches.dto';

import { ListBranchesService } from './list-branches.service';

@ApiTags('Admin - Branches')
@ApiCookieAuth()
@Controller('branches')
@UseGuards(AuthGuard, AdminGuard)
export class ListBranchesController {
  constructor(private readonly listBranchesService: ListBranchesService) {}

  @Get()
  @ApiOperation({
    summary: 'List all branches',

    description:
      'Returns all branches and their assigned manager information. Admin authentication is required.',
  })
  @ApiOkResponse({
    description: 'Branches retrieved successfully.',

    type: ListBranchesResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Authentication required.',
  })
  @ApiForbiddenResponse({
    description: 'Administrator access required.',
  })
  findAll(): Promise<ListBranchesResponseDto> {
    return this.listBranchesService.findAll();
  }
}
