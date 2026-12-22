import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, handleResponse, type AppQueryOptions } from ".";
import type { InferRequestType, InferResponseType } from "@finapp/client";

export const fileFormatQueryKey = ["fileFormat"] as const;

type FileFormatToWrite = InferRequestType<typeof api.fileformat.$post>["json"];
export type FileFormat = InferResponseType<typeof api.fileformat.$get>[number];

export function useQueryFileFormats(options?: AppQueryOptions<FileFormat>) {
  return useQuery({
    ...options,
    queryKey: fileFormatQueryKey,
    queryFn: () => handleResponse(api.fileformat.$get()),
  });
}

export function useCreateFileFormat() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (json: FileFormatToWrite) => handleResponse(api.fileformat.$post({ json })),
    onSuccess: async (data) => {
      await queryClient.cancelQueries({ queryKey: fileFormatQueryKey });
      queryClient.setQueryData([...fileFormatQueryKey, data.id], { canDelete: true, ...data });
      queryClient.setQueryData(fileFormatQueryKey, (old: FileFormat[] | undefined) =>
        old ? [...old, data] : old,
      );
    },
  });
}

export function useUpdateFileFormat() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, json }: { id: number; json: FileFormatToWrite }) =>
      handleResponse(api.fileformat[":id"].$put({ param: { id: id.toString() }, json })),
    onSuccess: async (data) => {
      await queryClient.cancelQueries({ queryKey: fileFormatQueryKey });

      queryClient.setQueryData([...fileFormatQueryKey, data.id], (old: FileFormat | undefined) =>
        old ? { ...old, ...data } : undefined,
      );
      queryClient.setQueryData(fileFormatQueryKey, (old: FileFormat[] | undefined) =>
        old ? old.map((cat) => (cat.id === data.id ? data : cat)) : old,
      );
    },
  });
}

export function useDeleteFileFormat() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      handleResponse(api.fileformat[":id"].$delete({ param: { id: id.toString() } })),
    onSuccess: async (_, id) => {
      await queryClient.cancelQueries({ queryKey: fileFormatQueryKey });
      queryClient.removeQueries({ queryKey: [...fileFormatQueryKey, id] });
      queryClient.setQueryData(fileFormatQueryKey, (old: FileFormat[] | undefined) =>
        old ? old.filter((cat) => cat.id !== id) : old,
      );
    },
  });
}
