import { Injectable, NotFoundException } from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import * as bcrypt from 'bcrypt';
import { randomInt } from 'crypto';

import { User, UserDocument } from '../schemas/user.schema';

import {
  PasswordVerification,
  PasswordVerificationDocument,
  PasswordVerificationPurpose,
} from './schemas/password-verification.schema';

import { EmailService } from '../../common/email.service';

@Injectable()
export class ChangePasswordService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @InjectModel(PasswordVerification.name)
    private readonly verificationModel: Model<PasswordVerificationDocument>,

    private readonly emailService: EmailService,
  ) {}

 async verifyCode(
  verificationId: string,
  code: string,
  purpose: PasswordVerificationPurpose,
  userId?: string,
) {
  const verification =
    await this.verificationModel.findOne({
      _id: verificationId,
      purpose,
      ...(userId ? { userId } : {}),
    });

  if (!verification) {
    throw new NotFoundException(
      'Verification request not found.',
    );
  }

  if (
    userId &&
    verification.userId?.toString() !== userId
  ) {
    throw new NotFoundException(
      'Verification request does not belong to this user.',
    );
  }

  if (verification.consumedAt) {
    throw new NotFoundException(
      'Verification request has already been used.',
    );
  }

  if (
    verification.expiresAt.getTime() <
    Date.now()
  ) {
    throw new NotFoundException(
      'Verification code has expired.',
    );
  }

  if (verification.verifiedAt) {
    return {
      message: 'Verification already completed.',
      verificationId:
        verification._id.toString(),
    };
  }

  if (verification.attempts >= 5) {
    throw new NotFoundException(
      'Too many verification attempts.',
    );
  }

  const codeMatches =
    await bcrypt.compare(
      code,
      verification.codeHash,
    );

  if (!codeMatches) {
    verification.attempts += 1;

    await verification.save();

    throw new NotFoundException(
      'Invalid verification code.',
    );
  }

  verification.verifiedAt = new Date();

  await verification.save();

  return {
    message: 'Verification successful.',
    verificationId:
      verification._id.toString(),
  };
}
 async setNewPassword(
  verificationId: string,
  newPassword: string,
  userId?: string,
) {
  const verification =
    await this.verificationModel.findById(
      verificationId,
    );

  if (!verification) {
    throw new NotFoundException(
      'Verification request not found.',
    );
  }

  if (
    userId &&
    verification.userId?.toString() !== userId
  ) {
    throw new NotFoundException(
      'Verification request does not belong to this user.',
    );
  }

  if (verification.consumedAt) {
    throw new NotFoundException(
      'Verification request has already been used.',
    );
  }

  if (!verification.verifiedAt) {
    throw new NotFoundException(
      'Verification code has not been verified.',
    );
  }

  if (
    verification.expiresAt.getTime() <
    Date.now()
  ) {
    throw new NotFoundException(
      'Verification request has expired.',
    );
  }

  const passwordHash =
    await bcrypt.hash(newPassword, 10);

  const user =
    await this.userModel.findById(
      verification.userId,
    );

  if (!user) {
    throw new NotFoundException(
      'User account not found.',
    );
  }

  user.password = passwordHash;

  await user.save();

  verification.consumedAt = new Date();

  await verification.save();

  return {
    message: 'Password changed successfully.',
  };
}

  async requestCode(
    email: string,
    purpose: PasswordVerificationPurpose,
    userId?: string,
  ) {
    const normalizedEmail = email.toLowerCase().trim();

    const user = userId
      ? await this.userModel.findById(userId)
      : await this.userModel.findOne({
          email: normalizedEmail,
        });

    /*
     * Forgot-password must not reveal whether
     * an email exists.
     */
    if (!user) {
      if (purpose === PasswordVerificationPurpose.FORGOT_PASSWORD) {
        return {
          message: 'If the account exists, a verification code has been sent.',
        };
      }

      throw new NotFoundException('User account not found.');
    }

    /*
     * Remove previous unused codes for the
     * same user/email and purpose.
     */
    await this.verificationModel.deleteMany({
      email: normalizedEmail,
      purpose,
      consumedAt: null,
    });

    const code = randomInt(100000, 1000000).toString();

    const codeHash = await bcrypt.hash(code, 10);

    const verification = await this.verificationModel.create({
      userId: user._id,
      email: normalizedEmail,
      codeHash,
      purpose,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      attempts: 0,
      verifiedAt: null,
      consumedAt: null,
    });

    await this.emailService.sendMail(
      normalizedEmail,
      'Password Change Verification Code',
      `Your verification code is: ${code}. This code expires in 10 minutes.`,
      `
        <p>Your password verification code is:</p>
        <h2>${code}</h2>
        <p>This code expires in 10 minutes.</p>
        <p>If you did not request this, you can ignore this email.</p>
      `,
    );

    return {
      message: 'If the account exists, a verification code has been sent.',
      verificationId: verification._id.toString(),
    };
  }
}
