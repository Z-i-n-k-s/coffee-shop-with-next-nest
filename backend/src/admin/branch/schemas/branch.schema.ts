import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

import { User } from '../../../users/schemas/user.schema';

export type BranchDocument = HydratedDocument<Branch>;

export enum BranchType {
  MAIN = 'main',
  REGULAR = 'regular',
  BAKERY = 'bakery',
}

export enum BranchStatus {
  ACTIVE = 'active',
  ARCHIVED = 'archived',
}

@Schema({
  timestamps: true,
  collection: 'branches',
  versionKey: false,
})
export class Branch {
  @Prop({
    required: true,
    trim: true,
    maxlength: 100,
  })
  name: string;

  @Prop({
    type: String,
    enum: Object.values(BranchType),
    required: true,
  })
  type: BranchType;

  @Prop({
    required: true,
    trim: true,
  })
  address: string;

  @Prop({
    required: true,
    trim: true,
    maxlength: 64,
  })
  timezone: string;

  @Prop({
    required: true,
  })
  openTime: string;

  @Prop({
    required: true,
  })
  closeTime: string;

  @Prop({
    required: true,
    min: 0,
  })
  maxChefs: number;

  @Prop({
    required: true,
    min: 0,
  })
  kitchenBusyThreshold: number;

  @Prop({
    type: String,
    enum: Object.values(BranchStatus),
    default: BranchStatus.ACTIVE,
  })
  status: BranchStatus;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: User.name,
    default: null,
  })
  managerId: Types.ObjectId | null;

  @Prop({
    type: Date,
    default: null,
  })
  archivedAt: Date | null;

  /*
   * Added automatically by
   * timestamps: true
   */
  createdAt?: Date;

  updatedAt?: Date;
}

export const BranchSchema = SchemaFactory.createForClass(Branch);

/*
 * Helps queries such as:
 *
 * type = main
 * status = active
 */
BranchSchema.index({
  type: 1,
  status: 1,
});
BranchSchema.index(
  {
    name: 1,
  },
  {
    name: 'unique_active_branch_name',

    unique: true,

    partialFilterExpression: {
      status: BranchStatus.ACTIVE,
    },

    collation: {
      locale: 'en',
      strength: 2,
    },
  },
);
