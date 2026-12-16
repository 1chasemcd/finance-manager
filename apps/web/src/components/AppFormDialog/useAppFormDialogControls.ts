import type { UseMutationResult } from "@tanstack/react-query";
import { useState } from "react";

type CreateMutation<T> = () => UseMutationResult<unknown, Error, T>;
type UpdateMutation<T> = () => UseMutationResult<unknown, Error, { id: number; json: T }>;
type DeleteMutation = () => UseMutationResult<void, Error, number>;

type AppDialogFormStatus = "closed" | "editing" | "adding";

export interface AppFormDialogControls<TOutput, TInput = TOutput> {
  close: () => void;
  status: AppDialogFormStatus;
  currentId: number | undefined;
  currentFormValues: Partial<TInput>;
  createMutation?: CreateMutation<TOutput> | undefined;
  updateMutation?: UpdateMutation<TOutput> | undefined;
  deleteMutation?: DeleteMutation | undefined;
}

export function useAppFormDialogControls<TOutput, TInput = TOutput>(options: {
  createMutation: CreateMutation<TOutput>;
}): {
  openAdd: (values?: Partial<TInput>) => void;
  controls: AppFormDialogControls<TOutput, TInput>;
};
export function useAppFormDialogControls<TOutput, TInput = TOutput>(options: {
  updateMutation: UpdateMutation<TOutput>;
  deleteMutation?: DeleteMutation;
}): {
  openEdit: (values: TInput & { id: number }) => void;
  controls: AppFormDialogControls<TOutput, TInput>;
};
export function useAppFormDialogControls<TOutput, TInput = TOutput>(options: {
  createMutation: CreateMutation<TOutput>;
  updateMutation: UpdateMutation<TOutput>;
  deleteMutation: DeleteMutation;
}): {
  openAdd: (values?: Partial<TInput>) => void;
  openEdit: (values: TInput & { id: number }) => void;
  controls: AppFormDialogControls<TOutput, TInput>;
};
export function useAppFormDialogControls<TOutput, TInput = TOutput>(options: {
  createMutation?: CreateMutation<TOutput>;
  updateMutation?: UpdateMutation<TOutput>;
  deleteMutation?: DeleteMutation;
}): {
  openAdd?: (values?: Partial<TInput>) => void;
  openEdit?: (values: TInput & { id: number }) => void;
  controls: AppFormDialogControls<TOutput, TInput>;
} {
  const [currentId, setCurrentId] = useState<number>();
  const [currentFormValues, setCurrentFormValues] = useState<Partial<TInput>>({});
  const [status, setStatus] = useState<AppDialogFormStatus>("closed");

  return {
    openAdd: (values) => {
      if (values) setCurrentFormValues(values);
      setStatus("adding");
    },
    openEdit: ({ id, ...values }) => {
      setCurrentId(id);
      setCurrentFormValues(values as TInput);
      setStatus("editing");
    },
    controls: {
      close: () => {
        setStatus("closed");
      },
      currentId,
      currentFormValues,
      status,
      ...options,
    },
  };
}
