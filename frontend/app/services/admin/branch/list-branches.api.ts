import { apiRequest } from "../../api";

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

  managerId?: string | null;

  manager?: BranchManager | null;

  archivedAt: string | null;

  createdAt?: string;

  updatedAt?: string;
}

export interface ListBranchesResponse {
  total: number;

  branches: Branch[];
}

export async function listBranches(): Promise<ListBranchesResponse> {
  return apiRequest<ListBranchesResponse>("/branches", {
    method: "GET",
  });
}
