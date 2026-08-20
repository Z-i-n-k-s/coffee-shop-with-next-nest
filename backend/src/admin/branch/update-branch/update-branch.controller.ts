import { Body, Controller, Param, Patch, UseGuards } from '@nestjs/common';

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
  UpdateBranchDto,
  UpdateBranchParamsDto,
  UpdateBranchResponseDto,
} from './update-branch.dto';

import { UpdateBranchService } from './update-branch.service';

@ApiTags('Admin - Branches')
@ApiCookieAuth()
@Controller('branches')
@UseGuards(AuthGuard, AdminGuard)
export class UpdateBranchController {
  constructor(private readonly updateBranchService: UpdateBranchService) {}

  @Patch(':id')
  @ApiOperation({
    summary: 'Update a branch',

    description:
      'Updates one or more editable branch fields. Admin authentication is required.',
  })
  @ApiOkResponse({
    description: 'Branch updated successfully.',

    type: UpdateBranchResponseDto,
  })
  @ApiBadRequestResponse({
    description:
      'Invalid branch information, timezone, operating hours, manager assignment, or empty update body.',
  })
  @ApiUnauthorizedResponse({
    description: 'Authentication required.',
  })
  @ApiForbiddenResponse({
    description: 'Administrator access required.',
  })
  @ApiNotFoundResponse({
    description: 'Branch or selected manager does not exist.',
  })
  @ApiConflictResponse({
    description:
      'Duplicate active branch name, another active main branch exists, or the branch is archived.',
  })
  update(
    @Param()
    params: UpdateBranchParamsDto,

    @Body()
    dto: UpdateBranchDto,
  ): Promise<UpdateBranchResponseDto> {
    return this.updateBranchService.update(params.id, dto);
  }
}
