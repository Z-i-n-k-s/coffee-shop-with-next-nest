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

import { SuspendUserDto } from './suspend-user.dto';
import { SuspendUserService } from './suspend-user.service';

@Controller('admin/users')
@UseGuards(AuthGuard, AdminGuard)
export class SuspendUserController {
  constructor(
    private readonly suspendUserService: SuspendUserService,
  ) {}

  @Patch(':userId/suspend')
  suspendUser(
    @Param('userId') userId: string,
    @Body() dto: SuspendUserDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.suspendUserService.suspendUser(
      userId,
      request.user.id,
      dto.reason,
    );
  }

  @Patch(':userId/unsuspend')
  unsuspendUser(
    @Param('userId') userId: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.suspendUserService.unsuspendUser(
      userId,
      request.user.id,
    );
  }
}