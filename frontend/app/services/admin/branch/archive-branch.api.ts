import { apiRequest } from "../../api";

import type { Branch } from "./list-branches.api";

export async function archiveBranch(branchId: string): Promise<Branch> {
  return apiRequest<Branch>(`/branches/${branchId}/archive`, {
    method: "PATCH",
  });
}
