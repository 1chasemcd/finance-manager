import { useQuery } from "@tanstack/react-query";
import { api, handleResponse, type AppQueryOptions } from ".";
import type { InferResponseType } from "@finapp/client";

export const budgetQueryKey = ["budget"] as const;

export type Budget = InferResponseType<typeof api.budget.$get>[number];

export function useQueryBudgets(options?: AppQueryOptions<Budget>) {
  return useQuery({
    ...options,
    queryKey: budgetQueryKey,
    queryFn: () => handleResponse(api.budget.$get()),
  });
}
