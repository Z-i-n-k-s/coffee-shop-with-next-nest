import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import {
  User,
  UserDocument,
} from '../../users/schemas/user.schema';

@Injectable()
export class ListUsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async listUsers() {
    return this.userModel
      .find()
      .select(
        '_id name email role isActive createdAt updatedAt',
      )
      .sort({ createdAt: -1 })
      .lean();
  }
}