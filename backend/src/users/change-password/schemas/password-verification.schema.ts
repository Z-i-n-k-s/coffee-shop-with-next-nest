import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type PasswordVerificationDocument =
  HydratedDocument<PasswordVerification>;

export enum PasswordVerificationPurpose {
  PROFILE_CHANGE = 'PROFILE_CHANGE',
  FORGOT_PASSWORD = 'FORGOT_PASSWORD',
}

@Schema({
  timestamps: true,
})
export class PasswordVerification {
  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    default: null,
  })
  userId: Types.ObjectId;

  @Prop({
    required: true,
    lowercase: true,
    trim: true,
  })
  email: string;

  @Prop({
    required: true,
  })
  codeHash: string;

  @Prop({
    required: true,
    enum: PasswordVerificationPurpose,
  })
  purpose: PasswordVerificationPurpose;

  @Prop({
    type: Date,
    required: true,
  })
  expiresAt: Date;

  @Prop({
    type: Number,
    default: 0,
  })
  attempts: number;

@Prop({
  type: Date,
  default: null,
})
verifiedAt: Date | null;

@Prop({
  type: Date,
  default: null,
})
consumedAt: Date | null;
}

export const PasswordVerificationSchema =
  SchemaFactory.createForClass(PasswordVerification);

PasswordVerificationSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 },
);