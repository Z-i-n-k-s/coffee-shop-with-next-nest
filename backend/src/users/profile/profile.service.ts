import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import {
  User,
  UserDocument,
} from '../schemas/user.schema';

@Injectable()
export class ProfileService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async updateName(
    userId: string,
    name: string,
  ) {
    const user =
      await this.userModel.findByIdAndUpdate(
        userId,
        {
          name: name.trim(),
        },
        {
          new: true,
          runValidators: true,
        },
      );

    if (!user) {
      throw new NotFoundException(
        'User account not found.',
      );
    }

    return {
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }
}