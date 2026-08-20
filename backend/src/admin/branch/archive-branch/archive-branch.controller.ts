import { Controller, Patch, Param, UseGuards } from '@nestjs/common';

import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { AuthGuard } from '../../../auth/guards/auth.guard';

import { AdminGuard } from '../../guards/admin.guard';

import {
  ArchiveBranchParamsDto,
  ArchiveBranchResponseDto,
} from './archive-branch.dto';

import { ArchiveBranchService } from './archive-branch.service';

@ApiTags('Admin - Branches')
@ApiCookieAuth()
@Controller('branches')
@UseGuards(AuthGuard, AdminGuard)
export class ArchiveBranchController {
  constructor(private readonly archiveBranchService: ArchiveBranchService) {}

  @Patch(':id/archive')
  @ApiOperation({
    summary: 'Archive a branch',

    description:
      'Archives an active regular branch. The branch is not deleted; its status becomes archived and archivedAt is recorded.',
  })
  @ApiOkResponse({
    description: 'Branch archived successfully.',

    type: ArchiveBranchResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid branch id, or this branch type cannot be archived.',
  })
  @ApiUnauthorizedResponse({
    description: 'Authentication required.',
  })
  @ApiForbiddenResponse({
    description: 'Administrator access required.',
  })
  @ApiNotFoundResponse({
    description: 'Branch does not exist.',
  })
  @ApiConflictResponse({
    description:
      'Branch is already archived or its status changed during the request.',
  })
  archive(
    @Param()
    params: ArchiveBranchParamsDto,
  ): Promise<ArchiveBranchResponseDto> {
    return this.archiveBranchService.archive(params.id);
  }
}
