import {
  Body,
  Controller,
  Param,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';

import { AuthGuard } from '../../auth/guards/auth.guard';
import type { AuthenticatedRequest } from '../../auth/guards/auth.guard';

import { AdminGuard } from '../guards/admin.guard';

import { ChangeRoleDto } from './change-role.dto';
import { ChangeRoleService } from './change-role.service';

@Controller('admin/users')
@UseGuards(AuthGuard, AdminGuard)
export class ChangeRoleController {
  constructor(
    private readonly changeRoleService: ChangeRoleService,
  ) {}

  @Patch(':userId/role')
  changeRole(
    @Param('userId') userId: string,
    @Body() dto: ChangeRoleDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.changeRoleService.changeRole(
      userId,
      dto.role,
      request.user.id,
    );
  }
}