import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import {
  User,
  UserDocument,
  UserRole,
} from '../../users/schemas/user.schema';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async getDashboard() {
    const [
      total,
      active,
      suspended,
      admins,
    ] = await Promise.all([
      this.userModel.countDocuments(),

      this.userModel.countDocuments({
        isActive: true,
      }),

      this.userModel.countDocuments({
        isActive: false,
      }),

      this.userModel.countDocuments({
        role: UserRole.ADMIN,
      }),
    ]);

    return {
      users: {
        total,
        active,
        suspended,
        admins,
      },
    };
  }
}