import { Injectable } from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';

import { Model, Types } from 'mongoose';

import { Branch, BranchDocument } from '../schemas/branch.schema';

import { User, UserDocument } from '../../../users/schemas/user.schema';

import {
  BranchManagerResponseDto,
  ListBranchItemResponseDto,
  ListBranchesResponseDto,
} from './list-branches.dto';

@Injectable()
export class ListBranchesService {
  constructor(
    @InjectModel(Branch.name)
    private readonly branchModel: Model<BranchDocument>,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async findAll(): Promise<ListBranchesResponseDto> {
    /*
     * ==========================================
     * 1. GET ALL BRANCHES
     * ==========================================
     */

    const branches = await this.branchModel
      .find()
      .sort({
        createdAt: -1,
      })
      .exec();

    /*
     * ==========================================
     * 2. COLLECT MANAGER IDS
     * ==========================================
     *
     * We collect all manager IDs first so that
     * we can fetch managers in ONE Mongo query.
     *
     * This avoids making one user query for
     * every branch.
     */

    const managerIds: Types.ObjectId[] = [];

    for (const branch of branches) {
      if (branch.managerId) {
        managerIds.push(branch.managerId);
      }
    }

    /*
     * ==========================================
     * 3. GET MANAGERS
     * ==========================================
     */

    const managers =
      managerIds.length > 0
        ? await this.userModel
            .find({
              _id: {
                $in: managerIds,
              },
            })
            .exec()
        : [];

    /*
     * ==========================================
     * 4. CREATE MANAGER LOOKUP MAP
     * ==========================================
     */

    const managerMap = new Map<string, BranchManagerResponseDto>();

    for (const manager of managers) {
      managerMap.set(manager._id.toString(), {
        id: manager._id.toString(),

        name: manager.name,

        email: manager.email,

        role: manager.role,

        isActive: manager.isActive,
      });
    }

    /*
     * ==========================================
     * 5. FORMAT BRANCH RESPONSE
     * ==========================================
     */

    const branchResponses: ListBranchItemResponseDto[] = branches.map(
      (branch): ListBranchItemResponseDto => {
        let manager: BranchManagerResponseDto | null = null;

        if (branch.managerId) {
          manager = managerMap.get(branch.managerId.toString()) ?? null;
        }

        return {
          id: branch._id.toString(),

          name: branch.name,

          type: branch.type,

          address: branch.address,

          timezone: branch.timezone,

          openTime: branch.openTime,

          closeTime: branch.closeTime,

          maxChefs: branch.maxChefs,

          kitchenBusyThreshold: branch.kitchenBusyThreshold,

          status: branch.status,

          manager,

          archivedAt: branch.archivedAt,

          createdAt: branch.createdAt,

          updatedAt: branch.updatedAt,
        };
      },
    );

    /*
     * ==========================================
     * 6. RETURN RESULT
     * ==========================================
     */

    return {
      total: branchResponses.length,

      branches: branchResponses,
    };
  }
}
