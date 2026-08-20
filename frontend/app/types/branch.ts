export type BranchType = "main" | "regular" | "bakery";

export type BranchStatus = "active" | "archived";

export interface BranchManager {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
}

export interface Branch {
  id: string;

  name: string;

  type: BranchType;

  address: string;

  timezone: string;

  openTime: string;

  closeTime: string;

  maxChefs: number;

  kitchenBusyThreshold: number;

  status: BranchStatus;

  manager: BranchManager | null;

  managerId?: string | null;

  archivedAt: string | null;

  createdAt?: string;

  updatedAt?: string;
}

export interface BranchListResponse {
  total: number;

  branches: Branch[];
}

export interface CreateBranchPayload {
  name: string;

  type: BranchType;

  address: string;

  timezone: string;

  openTime: string;

  closeTime: string;

  maxChefs: number;

  kitchenBusyThreshold: number;

  managerId?: string;
}

export interface UpdateBranchPayload {
  name?: string;

  type?: BranchType;

  address?: string;

  timezone?: string;

  openTime?: string;

  closeTime?: string;

  maxChefs?: number;

  kitchenBusyThreshold?: number;

  managerId?: string | null;
}
