import {
  Controller,
  Get,
  Param,
  UseGuards,
} from '@nestjs/common';

import { AuthGuard } from '../../auth/guards/auth.guard';

import { AdminGuard } from '../guards/admin.guard';

import { ViewUserService } from './view-user.service';

@Controller('admin/users')
@UseGuards(AuthGuard, AdminGuard)
export class ViewUserController {
  constructor(
    private readonly viewUserService: ViewUserService,
  ) {}

  @Get(':userId')
  getUser(@Param('userId') userId: string) {
    return this.viewUserService.getUser(userId);
  }
}