import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthModule } from '../auth/auth.module';
import { User, UserSchema } from '../users/schemas/user.schema';

import { AdminGuard } from './guards/admin.guard';

import { ListUsersController } from './list-users/list-users.controller';
import { ListUsersService } from './list-users/list-users.service';

import { ViewUserController } from './view-user/view-user.controller';
import { ViewUserService } from './view-user/view-user.service';

import { ChangeRoleController } from './change-role/change-role.controller';
import { ChangeRoleService } from './change-role/change-role.service';

import { SuspendUserController } from './suspend-user/suspend-user.controller';
import { SuspendUserService } from './suspend-user/suspend-user.service';

import { DashboardController } from './dashboard/dashboard.controller';
import { DashboardService } from './dashboard/dashboard.service';

@Module({
  imports: [
    AuthModule,

    MongooseModule.forFeature([
      {
        name: User.name,
        schema: UserSchema,
      },
    ]),
  ],

 controllers: [
  ListUsersController,
  ViewUserController,
  ChangeRoleController,
  SuspendUserController,
  DashboardController,
],

 providers: [
  ListUsersService,
  ViewUserService,
  ChangeRoleService,
  SuspendUserService,
  DashboardService,
  AdminGuard,
],
})
export class AdminModule {}