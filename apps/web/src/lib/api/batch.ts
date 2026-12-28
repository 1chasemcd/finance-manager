import { useQuery } from "@tanstack/react-query";
import { api, handleResponse, type AppQueryOptions } from ".";
import type { InferResponseType } from "@finapp/client";

export const batchQueryKey = ["batch"] as const;

export type Batch = InferResponseType<typeof api.batch.$get>[number];

export function useQueryBatchs(options?: AppQueryOptions<Batch>) {
  return useQuery({
    ...options,
    queryKey: batchQueryKey,
    queryFn: () => handleResponse(api.batch.$get()),
  });
}
