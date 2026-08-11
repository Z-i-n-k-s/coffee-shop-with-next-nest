import {
  Controller,
  Get,
  UseGuards,
} from '@nestjs/common';

import { AuthGuard } from '../../auth/guards/auth.guard';
import { AdminGuard } from '../guards/admin.guard';

import { ListUsersService } from './list-users.service';

@Controller('admin/users')
@UseGuards(AuthGuard, AdminGuard)
export class ListUsersController {
  constructor(
    private readonly listUsersService: ListUsersService,
  ) {}

  @Get()
  listUsers() {
    return this.listUsersService.listUsers();
  }
}