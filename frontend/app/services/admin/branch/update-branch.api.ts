import { apiRequest } from "../../api";

import type { Branch, BranchType } from "./list-branches.api";

export interface UpdateBranchPayload {
  name?: string;

  type?: BranchType;

  address?: string;

  timezone?: string;

  openTime?: string;

  closeTime?: string;

  maxChefs?: number;

  kitchenBusyThreshold?: number;

  /*
   * undefined
   * → do not change manager
   *
   * string
   * → assign manager
   *
   * null
   * → remove manager
   */
  managerId?: string | null;
}

export async function updateBranch(
  branchId: string,
  payload: UpdateBranchPayload,
): Promise<Branch> {
  return apiRequest<Branch>(`/branches/${branchId}`, {
    method: "PATCH",

    body: JSON.stringify(payload),
  });
}
