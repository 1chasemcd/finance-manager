import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ensureOk } from ".";
import type { CreateSourceRequest, UpdateSourceRequest } from "@finapp/schema";

export const sourceQueryKey = ["source"] as const;

type QuerySourcesResponse = Awaited<ReturnType<typeof api.source.$get>>;
export type Source = Awaited<
  ReturnType<Extract<QuerySourcesResponse, { status: 200 }>["json"]>
>[number];

type QuerySourceResponse = Awaited<ReturnType<(typeof api.source)[":id"]["$get"]>>;
type SourceDetail = Awaited<ReturnType<Extract<QuerySourceResponse, { status: 200 }>["json"]>>;

export function useQuerySources() {
  return useQuery({
    queryKey: sourceQueryKey,
    queryFn: async () => {
      const res = await api.source.$get();
      ensureOk(res);
      return await res.json();
    },
  });
}

export function useQuerySource(id: number | null | undefined) {
  return useQuery({
    queryKey: [...sourceQueryKey, id],
    queryFn: async () => {
      const res = await api.source[":id"].$get({ param: { id: (id ?? 0).toString() } });
      ensureOk(res);
      return await res.json();
    },
    enabled: id != null,
  });
}

export function useCreateSource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (json: CreateSourceRequest) => {
      const res = await api.source.$post({ json });
      ensureOk(res);
      return res.json();
    },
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
    mutationFn: async ({ id, json }: { id: number; json: UpdateSourceRequest }) => {
      const res = await api.source[":id"].$put({ param: { id: id.toString() }, json });
      ensureOk(res);
      return res.json();
    },
    onSuccess: async (data) => {
      await queryClient.cancelQueries({ queryKey: sourceQueryKey });

      queryClient.setQueryData([...sourceQueryKey, data.id], (old: SourceDetail | undefined) =>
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
    mutationFn: async (id: number) => {
      const res = await api.source[":id"].$delete({ param: { id: id.toString() } });
      ensureOk(res);
    },
    onSuccess: async (_, id) => {
      await queryClient.cancelQueries({ queryKey: sourceQueryKey });
      queryClient.removeQueries({ queryKey: [...sourceQueryKey, id] });
      queryClient.setQueryData(sourceQueryKey, (old: Source[] | undefined) =>
        old ? old.filter((cat) => cat.id !== id) : old,
      );
    },
  });
}
