import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import {
  User,
  UserDocument,
  UserRole,
} from '../../users/schemas/user.schema';

@Injectable()
export class ChangeRoleService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async changeRole(
    userId: string,
    role: UserRole,
    adminId: string,
  ) {
    if (userId === adminId) {
      throw new ForbiddenException(
        'You cannot change your own role.',
      );
    }

    const user = await this.userModel.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    if (user.role === role) {
      return {
        message: 'User already has this role.',
        userId: user._id.toString(),
        role: user.role,
      };
    }

    user.role = role;

    await user.save();

    return {
      message: 'User role changed successfully.',
      userId: user._id.toString(),
      role: user.role,
    };
  }
}