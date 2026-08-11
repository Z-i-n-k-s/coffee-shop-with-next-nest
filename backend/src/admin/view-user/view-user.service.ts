import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { User, UserDocument } from '../../users/schemas/user.schema';

@Injectable()
export class ViewUserService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async getUser(userId: string) {
    const user = await this.userModel
      .findById(userId)
      .select(
        '_id name email role isActive createdAt updatedAt',
      )
      .lean();

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    return user;
  }
}