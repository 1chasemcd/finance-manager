import { useQuery } from "@tanstack/react-query";
import { api, handleResponse, type AppQueryOptions } from ".";
import type { InferResponseType } from "@finapp/client";

export const userQueryKey = ["user"] as const;

export type User = InferResponseType<typeof api.user.$get>[number];

export function useQueryUsers(options?: AppQueryOptions<User>) {
  return useQuery({
    ...options,
    queryKey: userQueryKey,
    queryFn: () => handleResponse(api.user.$get()),
  });
}
