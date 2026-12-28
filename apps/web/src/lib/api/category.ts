import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, handleResponse, type AppQueryOptions } from ".";
import type { InferRequestType, InferResponseType } from "@finapp/client";

export const categoryQueryKey = ["category"] as const;

type CategoryToCreate = InferRequestType<typeof api.category.$post>["json"];
type CategoryToUpdate = InferRequestType<(typeof api.category)[":id"]["$put"]>["json"];
export type Category = InferResponseType<typeof api.category.$get>[number];

export function useQueryCategories(options?: AppQueryOptions<Category>) {
  return useQuery({
    ...options,
    queryKey: categoryQueryKey,
    queryFn: () => handleResponse(api.category.$get()),
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (json: CategoryToCreate) => handleResponse(api.category.$post({ json })),
    onSuccess: async (data) => {
      await queryClient.cancelQueries({ queryKey: categoryQueryKey });
      queryClient.setQueryData([...categoryQueryKey, data.id], { canDelete: true, ...data });
      queryClient.setQueryData(categoryQueryKey, (old: Category[] | undefined) =>
        old ? [...old, data] : old,
      );
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, json }: { id: number; json: CategoryToUpdate }) =>
      handleResponse(api.category[":id"].$put({ param: { id: id.toString() }, json })),
    onSuccess: async (data) => {
      await queryClient.cancelQueries({ queryKey: categoryQueryKey });

      queryClient.setQueryData([...categoryQueryKey, data.id], (old: Category | undefined) =>
        old ? { ...old, ...data } : undefined,
      );
      queryClient.setQueryData(categoryQueryKey, (old: Category[] | undefined) =>
        old ? old.map((cat) => (cat.id === data.id ? data : cat)) : old,
      );
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      handleResponse(api.category[":id"].$delete({ param: { id: id.toString() } })),
    onSuccess: async (_, id) => {
      await queryClient.cancelQueries({ queryKey: categoryQueryKey });
      queryClient.removeQueries({ queryKey: [...categoryQueryKey, id] });
      queryClient.setQueryData(categoryQueryKey, (old: Category[] | undefined) =>
        old ? old.filter((cat) => cat.id !== id) : old,
      );
    },
  });
}
