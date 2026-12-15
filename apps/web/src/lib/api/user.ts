import { useQuery } from "@tanstack/react-query";
import { api, handleResponse } from ".";
import type { InferResponseType } from "@finapp/client";

export const userQueryKey = ["user"] as const;

export type User = InferResponseType<typeof api.user.$get>[number];

export function useQueryUsers({ enabled }: { enabled: boolean }) {
  return useQuery({
    enabled,
    queryKey: userQueryKey,
    queryFn: () => handleResponse(api.user.$get()),
  });
}
