import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { User, UserDocument } from '../../users/schemas/user.schema';
import { AuthSessionService } from '../../auth/common/auth-session.service';

@Injectable()
export class SuspendUserService {
  constructor(
  @InjectModel(User.name)
  private readonly userModel: Model<UserDocument>,

  private readonly authSessionService: AuthSessionService,
) {}

  async suspendUser(
    userId: string,
    adminId: string,
    reason?: string,
  ) {
    if (userId === adminId) {
      throw new ForbiddenException(
        'You cannot suspend your own account.',
      );
    }

    const user = await this.userModel.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    if (!user.isActive) {
      return {
        message: 'User is already suspended.',
        userId: user._id.toString(),
        isActive: false,
      };
    }

    user.isActive = false;

    await user.save();
    await this.authSessionService.revokeAllUserSessions(
  userId,
);

    return {
      message: 'User suspended successfully.',
      userId: user._id.toString(),
      isActive: false,
      reason: reason?.trim() || null,
    };
  }

  async unsuspendUser(
    userId: string,
    adminId: string,
  ) {
    if (userId === adminId) {
      throw new ForbiddenException(
        'You cannot unsuspend your own account.',
      );
    }

    const user = await this.userModel.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    if (user.isActive) {
      return {
        message: 'User is already active.',
        userId: user._id.toString(),
        isActive: true,
      };
    }

    user.isActive = true;

    await user.save();

    return {
      message: 'User unsuspended successfully.',
      userId: user._id.toString(),
      isActive: true,
    };
  }
}