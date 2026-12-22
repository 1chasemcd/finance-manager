import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, handleResponse, type AppQueryOptions } from ".";
import type { InferRequestType, InferResponseType } from "@finapp/client";

export const sourceQueryKey = ["source"] as const;

export type SourceToWrite = InferRequestType<typeof api.source.$post>["json"];
export type Source = InferResponseType<typeof api.source.$get>[number];

export function useQuerySources(options?: AppQueryOptions<Source>) {
  return useQuery({
    ...options,
    queryKey: sourceQueryKey,
    queryFn: () => handleResponse(api.source.$get()),
  });
}

export function useCreateSource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (json: SourceToWrite) => handleResponse(api.source.$post({ json })),
    onSuccess: async (data) => {
      await queryClient.cancelQueries({ queryKey: sourceQueryKey });
      queryClient.setQueryData([...sourceQueryKey, data.id], { canDelete: true, ...data });
      queryClient.setQueryData(sourceQueryKey, (old: Source[] | undefined) =>
        old ? [...old, data] : old,
      );
    },
  });
}

export function useUpdateSource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, json }: { id: number; json: SourceToWrite }) =>
      handleResponse(api.source[":id"].$put({ param: { id: id.toString() }, json })),
    onSuccess: async (data) => {
      await queryClient.cancelQueries({ queryKey: sourceQueryKey });

      queryClient.setQueryData([...sourceQueryKey, data.id], (old: Source | undefined) =>
        old ? { ...old, ...data } : undefined,
      );
      queryClient.setQueryData(sourceQueryKey, (old: Source[] | undefined) =>
        old ? old.map((cat) => (cat.id === data.id ? data : cat)) : old,
      );
    },
  });
}

export function useDeleteSource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      handleResponse(api.source[":id"].$delete({ param: { id: id.toString() } })),
    onSuccess: async (_, id) => {
      await queryClient.cancelQueries({ queryKey: sourceQueryKey });
      queryClient.removeQueries({ queryKey: [...sourceQueryKey, id] });
      queryClient.setQueryData(sourceQueryKey, (old: Source[] | undefined) =>
        old ? old.filter((cat) => cat.id !== id) : old,
      );
    },
  });
}
