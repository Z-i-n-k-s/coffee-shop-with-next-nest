import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthModule } from '../auth/auth.module';
import { User, UserSchema } from '../users/schemas/user.schema';
import { Branch, BranchSchema } from './branch/schemas/branch.schema';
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
import { CreateBranchController } from './branch/create-branch/create-branch.controller';

import { CreateBranchService } from './branch/create-branch/create-branch.service';
import { ListBranchesController } from './branch/list-branches/list-branches.controller';

import { ListBranchesService } from './branch/list-branches/list-branches.service';
import { ArchiveBranchController } from './branch/archive-branch/archive-branch.controller';

import { ArchiveBranchService } from './branch/archive-branch/archive-branch.service';
import { UpdateBranchController } from './branch/update-branch/update-branch.controller';

import { UpdateBranchService } from './branch/update-branch/update-branch.service';
@Module({
  imports: [
    AuthModule,

    MongooseModule.forFeature([
      {
        name: User.name,
        schema: UserSchema,
      },
      {
        name: Branch.name,

        schema: BranchSchema,
      },
    ]),
  ],

  controllers: [
    ListUsersController,
    ViewUserController,
    ChangeRoleController,
    SuspendUserController,
    DashboardController,
    CreateBranchController,
    ListBranchesController,
    ArchiveBranchController,
    UpdateBranchController,
  ],

  providers: [
    ListUsersService,
    ViewUserService,
    ChangeRoleService,
    SuspendUserService,
    DashboardService,
    AdminGuard,
    CreateBranchService,
    ListBranchesService,
    ArchiveBranchService,
    UpdateBranchService,
  ],
})
export class AdminModule {}
