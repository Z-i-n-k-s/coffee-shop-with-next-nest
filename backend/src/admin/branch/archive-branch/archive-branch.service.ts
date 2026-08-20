import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';

import { Model } from 'mongoose';

import {
  Branch,
  BranchDocument,
  BranchStatus,
  BranchType,
} from '../schemas/branch.schema';

import { ArchiveBranchResponseDto } from './archive-branch.dto';

@Injectable()
export class ArchiveBranchService {
  constructor(
    @InjectModel(Branch.name)
    private readonly branchModel: Model<BranchDocument>,
  ) {}

  async archive(branchId: string): Promise<ArchiveBranchResponseDto> {
    /*
     * ==========================================
     * 1. FIND BRANCH
     * ==========================================
     */

    const branch = await this.branchModel.findById(branchId).exec();

    /*
     * Branch id is valid Mongo ObjectId,
     * but no branch exists with this id.
     */

    if (!branch) {
      throw new NotFoundException('Branch does not exist.');
    }

    /*
     * ==========================================
     * 2. CHECK IF ALREADY ARCHIVED
     * ==========================================
     */

    if (branch.status === BranchStatus.ARCHIVED) {
      throw new ConflictException('Branch is already archived.');
    }

    /*
     * ==========================================
     * 3. MAIN BRANCH CANNOT BE ARCHIVED
     * ==========================================
     *
     * Current Branch Management UI does not
     * provide an Archive action for Main.
     */

    if (branch.type === BranchType.MAIN) {
      throw new BadRequestException('Main branch cannot be archived.');
    }

    /*
     * ==========================================
     * 4. BAKERY CANNOT BE ARCHIVED
     * ==========================================
     *
     * Current Branch Management UI also does
     * not provide an Archive action for Bakery.
     */

    if (branch.type === BranchType.BAKERY) {
      throw new BadRequestException('Bakery branch cannot be archived.');
    }

    /*
     * ==========================================
     * 5. ARCHIVE BRANCH ATOMICALLY
     * ==========================================
     *
     * We include:
     *
     * status = active
     * type = regular
     *
     * in the update condition.
     *
     * This protects against the branch being
     * modified between the earlier read and
     * this update.
     */

    const archivedAt = new Date();

    const archivedBranch = await this.branchModel
      .findOneAndUpdate(
        {
          _id: branch._id,

          type: BranchType.REGULAR,

          status: BranchStatus.ACTIVE,
        },
        {
          $set: {
            status: BranchStatus.ARCHIVED,

            archivedAt,
          },
        },
        {
          new: true,
        },
      )
      .exec();

    /*
     * This would normally only happen if
     * another request changed the branch
     * between our read and update.
     */

    if (!archivedBranch) {
      throw new ConflictException(
        'Branch could not be archived because its status changed. Please try again.',
      );
    }

    /*
     * ==========================================
     * 6. RETURN CLEAN API RESPONSE
     * ==========================================
     */

    return {
      id: archivedBranch._id.toString(),

      name: archivedBranch.name,

      type: archivedBranch.type,

      address: archivedBranch.address,

      timezone: archivedBranch.timezone,

      openTime: archivedBranch.openTime,

      closeTime: archivedBranch.closeTime,

      maxChefs: archivedBranch.maxChefs,

      kitchenBusyThreshold: archivedBranch.kitchenBusyThreshold,

      status: archivedBranch.status,

      managerId: archivedBranch.managerId?.toString() ?? null,

      archivedAt: archivedBranch.archivedAt ?? archivedAt,

      createdAt: archivedBranch.createdAt,

      updatedAt: archivedBranch.updatedAt,
    };
  }
}
