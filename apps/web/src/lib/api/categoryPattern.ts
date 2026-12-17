import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, handleResponse } from ".";
import type { WriteCategoryPatternRequest } from "@finapp/schema";
import type { InferResponseType } from "@finapp/client";

export const categoryPatternQueryKey = ["categoryPattern"] as const;

export type CategoryPattern = InferResponseType<typeof api.categorypattern.$get>[number];

export function useQueryCategoryPatterns() {
  return useQuery({
    queryKey: categoryPatternQueryKey,
    queryFn: () => handleResponse(api.categorypattern.$get()),
  });
}

export function useCreateCategoryPattern() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (json: WriteCategoryPatternRequest) =>
      handleResponse(api.categorypattern.$post({ json })),
    onSuccess: async (data) => {
      await queryClient.cancelQueries({ queryKey: categoryPatternQueryKey });
      queryClient.setQueryData([...categoryPatternQueryKey, data.id], { canDelete: true, ...data });
      queryClient.setQueryData(categoryPatternQueryKey, (old: CategoryPattern[] | undefined) =>
        old ? [...old, data] : old,
      );
    },
  });
}

export function useDeleteCategoryPattern() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      handleResponse(api.categorypattern[":id"].$delete({ param: { id: id.toString() } })),
    onSuccess: async (_, id) => {
      await queryClient.cancelQueries({ queryKey: categoryPatternQueryKey });
      queryClient.removeQueries({ queryKey: [...categoryPatternQueryKey, id] });
      queryClient.setQueryData(categoryPatternQueryKey, (old: CategoryPattern[] | undefined) =>
        old ? old.filter((cat) => cat.id !== id) : old,
      );
    },
  });
}
