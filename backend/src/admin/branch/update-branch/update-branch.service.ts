import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';

import { Model, Types } from 'mongoose';

import { User, UserDocument } from '../../../users/schemas/user.schema';

import {
  Branch,
  BranchDocument,
  BranchStatus,
  BranchType,
} from '../schemas/branch.schema';

import { UpdateBranchDto, UpdateBranchResponseDto } from './update-branch.dto';

@Injectable()
export class UpdateBranchService {
  constructor(
    @InjectModel(Branch.name)
    private readonly branchModel: Model<BranchDocument>,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async update(
    branchId: string,
    dto: UpdateBranchDto,
  ): Promise<UpdateBranchResponseDto> {
    /*
     * ==========================================
     * 1. REQUIRE AT LEAST ONE FIELD
     * ==========================================
     */

    if (Object.keys(dto).length === 0) {
      throw new BadRequestException(
        'At least one field must be provided for update.',
      );
    }

    /*
     * ==========================================
     * 2. FIND EXISTING BRANCH
     * ==========================================
     */

    const branch = await this.branchModel.findById(branchId).exec();

    if (!branch) {
      throw new NotFoundException('Branch does not exist.');
    }

    /*
     * ==========================================
     * 3. DON'T EDIT ARCHIVED BRANCH
     * ==========================================
     *
     * Archived branches are historical
     * records in the current flow.
     */

    if (branch.status === BranchStatus.ARCHIVED) {
      throw new ConflictException('Archived branch cannot be updated.');
    }

    /*
     * ==========================================
     * 4. CALCULATE FINAL VALUES
     * ==========================================
     *
     * This is especially important for
     * validation when only one field is sent.
     */

    const finalType = dto.type ?? branch.type;

    const finalOpenTime = dto.openTime ?? branch.openTime;

    const finalCloseTime = dto.closeTime ?? branch.closeTime;

    /*
     * ==========================================
     * 5. VALIDATE TIMEZONE
     * ==========================================
     */

    if (dto.timezone !== undefined) {
      this.validateTimezone(dto.timezone.trim());
    }

    /*
     * ==========================================
     * 6. VALIDATE OPERATING HOURS
     * ==========================================
     *
     * Example:
     *
     * Existing:
     * 08:00 - 22:00
     *
     * Request:
     * {
     *   "openTime": "23:00"
     * }
     *
     * Final result would be:
     * 23:00 - 22:00
     *
     * so it must be rejected.
     */

    this.validateOperatingHours(finalOpenTime, finalCloseTime);

    /*
     * ==========================================
     * 7. CHECK DUPLICATE ACTIVE NAME
     * ==========================================
     */

    if (dto.name !== undefined) {
      const normalizedName = dto.name.trim();

      const existingBranchWithName = await this.branchModel
        .findOne({
          _id: {
            $ne: branch._id,
          },

          name: normalizedName,

          status: BranchStatus.ACTIVE,
        })
        .collation({
          locale: 'en',

          strength: 2,
        })
        .exec();

      if (existingBranchWithName) {
        throw new ConflictException(
          'Another active branch with this name already exists.',
        );
      }
    }

    /*
     * ==========================================
     * 8. MAIN BRANCH VALIDATION
     * ==========================================
     *
     * If the branch is being changed to MAIN,
     * make sure another active MAIN does not
     * already exist.
     */

    if (finalType === BranchType.MAIN) {
      const anotherMainBranch = await this.branchModel
        .findOne({
          _id: {
            $ne: branch._id,
          },

          type: BranchType.MAIN,

          status: BranchStatus.ACTIVE,
        })
        .exec();

      if (anotherMainBranch) {
        throw new ConflictException(
          'Another active main branch already exists.',
        );
      }
    }

    /*
     * ==========================================
     * 9. DETERMINE FINAL MANAGER
     * ==========================================
     */

    let finalManagerId: Types.ObjectId | null = branch.managerId ?? null;

    /*
     * Important distinction:
     *
     * undefined
     * → user did not send managerId
     * → keep existing manager
     *
     * null
     * → explicitly remove manager
     *
     * string
     * → assign/change manager
     */

    if (dto.managerId !== undefined) {
      if (dto.managerId === null) {
        finalManagerId = null;
      } else {
        const manager = await this.userModel.findById(dto.managerId).exec();

        if (!manager) {
          throw new NotFoundException('Selected manager does not exist.');
        }

        if (!manager.isActive) {
          throw new BadRequestException(
            'Selected manager must be an active user.',
          );
        }

        finalManagerId = manager._id;
      }
    }

    /*
     * ==========================================
     * 10. MAIN BRANCH MANAGER RULE
     * ==========================================
     *
     * Current project implementation:
     *
     * MAIN branch has no manager.
     */

    if (finalType === BranchType.MAIN && finalManagerId !== null) {
      throw new BadRequestException(
        'Main branch cannot have a manager assigned. Set managerId to null.',
      );
    }

    /*
     * ==========================================
     * 11. APPLY CHANGES
     * ==========================================
     */

    if (dto.name !== undefined) {
      branch.name = dto.name.trim();
    }

    if (dto.type !== undefined) {
      branch.type = dto.type;
    }

    if (dto.address !== undefined) {
      branch.address = dto.address.trim();
    }

    if (dto.timezone !== undefined) {
      branch.timezone = dto.timezone.trim();
    }

    if (dto.openTime !== undefined) {
      branch.openTime = dto.openTime;
    }

    if (dto.closeTime !== undefined) {
      branch.closeTime = dto.closeTime;
    }

    if (dto.maxChefs !== undefined) {
      branch.maxChefs = dto.maxChefs;
    }

    if (dto.kitchenBusyThreshold !== undefined) {
      branch.kitchenBusyThreshold = dto.kitchenBusyThreshold;
    }

    if (dto.managerId !== undefined) {
      branch.managerId = finalManagerId;
    }

    /*
     * ==========================================
     * 12. SAVE TO MONGODB
     * ==========================================
     */

    try {
      await branch.save();
    } catch (error: unknown) {
      /*
       * Protect against the unique active
       * branch-name index.
       */

      if (this.isMongoDuplicateKeyError(error)) {
        throw new ConflictException(
          'Another active branch with this name already exists.',
        );
      }

      throw error;
    }

    /*
     * ==========================================
     * 13. RETURN UPDATED BRANCH
     * ==========================================
     */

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

      managerId: branch.managerId?.toString() ?? null,

      archivedAt: branch.archivedAt,

      createdAt: branch.createdAt,

      updatedAt: branch.updatedAt,
    };
  }

  /*
   * ==========================================
   * TIMEZONE VALIDATION
   * ==========================================
   */

  private validateTimezone(timezone: string): void {
    try {
      new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
      }).format(new Date());
    } catch {
      throw new BadRequestException(
        'Invalid timezone. Use a valid IANA timezone such as Asia/Dhaka.',
      );
    }
  }

  /*
   * ==========================================
   * OPERATING HOURS VALIDATION
   * ==========================================
   */

  private validateOperatingHours(openTime: string, closeTime: string): void {
    const openMinutes = this.timeToMinutes(openTime);

    const closeMinutes = this.timeToMinutes(closeTime);

    if (openMinutes >= closeMinutes) {
      throw new BadRequestException('closeTime must be later than openTime.');
    }
  }

  /*
   * ==========================================
   * HH:mm → MINUTES
   * ==========================================
   */

  private timeToMinutes(value: string): number {
    const [hours, minutes] = value.split(':').map(Number);

    return hours * 60 + minutes;
  }

  /*
   * ==========================================
   * MONGO DUPLICATE KEY CHECK
   * ==========================================
   */

  private isMongoDuplicateKeyError(error: unknown): boolean {
    if (typeof error !== 'object' || error === null) {
      return false;
    }

    if (!('code' in error)) {
      return false;
    }

    return error.code === 11000;
  }
}
