import { apiRequest } from "../../api";

export type BranchType = "main" | "regular" | "bakery";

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

export interface CreateBranchResponse {
  id: string;

  name: string;

  type: BranchType;

  address: string;

  timezone: string;

  openTime: string;

  closeTime: string;

  maxChefs: number;

  kitchenBusyThreshold: number;

  status: "active" | "archived";

  managerId: string | null;

  archivedAt: string | null;

  createdAt?: string;

  updatedAt?: string;
}

export async function createBranch(
  payload: CreateBranchPayload,
): Promise<CreateBranchResponse> {
  return apiRequest<CreateBranchResponse>("/branches", {
    method: "POST",

    body: JSON.stringify(payload),
  });
}
