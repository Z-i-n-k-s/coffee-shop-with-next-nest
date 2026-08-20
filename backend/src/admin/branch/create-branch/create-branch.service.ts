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

import { CreateBranchDto, CreateBranchResponseDto } from './create-branch.dto';

@Injectable()
export class CreateBranchService {
  constructor(
    @InjectModel(Branch.name)
    private readonly branchModel: Model<BranchDocument>,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async create(dto: CreateBranchDto): Promise<CreateBranchResponseDto> {
    /*
     * ==========================================
     * 1. NORMALIZE INPUT
     * ==========================================
     */

    const normalizedBranchName = dto.name.trim();

    const normalizedAddress = dto.address.trim();

    const normalizedTimezone = dto.timezone.trim();

    /*
     * ==========================================
     * 2. VALIDATE TIMEZONE
     * ==========================================
     */

    this.validateTimezone(normalizedTimezone);

    /*
     * ==========================================
     * 3. VALIDATE OPERATING HOURS
     * ==========================================
     */

    this.validateOperatingHours(dto.openTime, dto.closeTime);

    /*
     * ==========================================
     * 4. CHECK DUPLICATE ACTIVE BRANCH NAME
     * ==========================================
     *
     * This query uses the same collation as
     * the MongoDB unique index.
     *
     * These are considered the same:
     *
     * Dhanmondi Branch
     * dhanmondi branch
     * DHANMONDI BRANCH
     */

    const existingBranch = await this.branchModel
      .findOne({
        name: normalizedBranchName,

        status: BranchStatus.ACTIVE,
      })
      .collation({
        locale: 'en',
        strength: 2,
      })
      .exec();

    if (existingBranch) {
      throw new ConflictException(
        'An active branch with this name already exists.',
      );
    }

    /*
     * ==========================================
     * 5. MAIN BRANCH VALIDATION
     * ==========================================
     *
     * Only one active main branch
     * is allowed.
     */

    if (dto.type === BranchType.MAIN) {
      const existingMainBranch = await this.branchModel.exists({
        type: BranchType.MAIN,

        status: BranchStatus.ACTIVE,
      });

      if (existingMainBranch) {
        throw new ConflictException('An active main branch already exists.');
      }

      /*
       * Current project rule:
       *
       * Main branch does not have
       * a branch manager assigned.
       */

      if (dto.managerId) {
        throw new BadRequestException(
          'The main branch cannot have a manager assigned.',
        );
      }
    }

    /*
     * ==========================================
     * 6. MANAGER VALIDATION
     * ==========================================
     *
     * TEMPORARY MONGODB VERSION:
     *
     * Your current User schema does not yet
     * contain the complete final roles such as:
     *
     * BRANCH_MANAGER
     * BAKERY_MANAGER
     *
     * Therefore right now we check:
     *
     * 1. managerId is valid Mongo ObjectId
     *    -> checked by DTO
     *
     * 2. user exists
     *
     * 3. user is active
     */

    let managerObjectId: Types.ObjectId | null = null;

    if (dto.managerId) {
      const manager = await this.userModel.findById(dto.managerId).exec();

      if (!manager) {
        throw new NotFoundException('Selected manager does not exist.');
      }

      if (!manager.isActive) {
        throw new BadRequestException(
          'Selected manager must be an active user.',
        );
      }

      managerObjectId = manager._id;
    }

    /*
     * ==========================================
     * 7. CREATE BRANCH
     * ==========================================
     *
     * The service-level duplicate check above
     * gives us a clean response.
     *
     * The MongoDB unique index provides the
     * second level of protection.
     */

    let branch: BranchDocument;

    try {
      branch = await this.branchModel.create({
        name: normalizedBranchName,

        type: dto.type,

        address: normalizedAddress,

        timezone: normalizedTimezone,

        openTime: dto.openTime,

        closeTime: dto.closeTime,

        maxChefs: dto.maxChefs,

        kitchenBusyThreshold: dto.kitchenBusyThreshold,

        status: BranchStatus.ACTIVE,

        managerId: managerObjectId,

        archivedAt: null,
      });
    } catch (error: unknown) {
      /*
       * MongoDB duplicate key error.
       *
       * Error code 11000 means the unique
       * index rejected a duplicate value.
       */

      if (this.isMongoDuplicateKeyError(error)) {
        throw new ConflictException(
          'An active branch with this name already exists.',
        );
      }

      throw error;
    }

    /*
     * ==========================================
     * 8. FORMAT RESPONSE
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

    /*
     * Current business rule:
     *
     * Closing time must be later
     * on the same day.
     */

    if (openMinutes >= closeMinutes) {
      throw new BadRequestException('closeTime must be later than openTime.');
    }
  }

  /*
   * ==========================================
   * CONVERT HH:mm → MINUTES
   * ==========================================
   */

  private timeToMinutes(value: string): number {
    const [hours, minutes] = value.split(':').map(Number);

    return hours * 60 + minutes;
  }

  /*
   * ==========================================
   * MONGODB DUPLICATE ERROR CHECK
   * ==========================================
   *
   * Keeps error typed as unknown instead
   * of using any.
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
