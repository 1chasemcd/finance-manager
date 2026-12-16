import type { UseMutationResult } from "@tanstack/react-query";
import { useState } from "react";

type CreateMutation<T> = () => UseMutationResult<unknown, Error, T>;
type UpdateMutation<T> = () => UseMutationResult<unknown, Error, { id: number; json: T }>;
type DeleteMutation = () => UseMutationResult<void, Error, number>;

type AppDialogFormStatus = "closed" | "editing" | "adding";

export interface AppFormDialogControls<TFieldValues, TTransformedValues = TFieldValues> {
  close: () => void;
  status: AppDialogFormStatus;
  currentId: number | undefined;
  currentFormValues: TFieldValues | undefined;
  createMutation?: CreateMutation<TTransformedValues> | undefined;
  updateMutation?: UpdateMutation<TTransformedValues> | undefined;
  deleteMutation?: DeleteMutation | undefined;
}

export function useAppFormDialogControls<TFieldValues, TTransformedValues = TFieldValues>(options: {
  createMutation: CreateMutation<TTransformedValues>;
}): {
  openAdd: (values?: TFieldValues) => void;
  controls: AppFormDialogControls<TFieldValues, TTransformedValues>;
};
export function useAppFormDialogControls<TFieldValues, TTransformedValues = TFieldValues>(options: {
  updateMutation: UpdateMutation<TTransformedValues>;
  deleteMutation?: DeleteMutation;
}): {
  openEdit: (values: TFieldValues & { id: number }) => void;
  controls: AppFormDialogControls<TFieldValues, TTransformedValues>;
};
export function useAppFormDialogControls<TFieldValues, TTransformedValues = TFieldValues>(options: {
  createMutation: CreateMutation<TTransformedValues>;
  updateMutation: UpdateMutation<TTransformedValues>;
  deleteMutation: DeleteMutation;
}): {
  openAdd: (values?: TFieldValues) => void;
  openEdit: (values: TFieldValues & { id: number }) => void;
  controls: AppFormDialogControls<TFieldValues, TTransformedValues>;
};
export function useAppFormDialogControls<TFieldValues, TTransformedValues = TFieldValues>(options: {
  createMutation?: CreateMutation<TTransformedValues>;
  updateMutation?: UpdateMutation<TTransformedValues>;
  deleteMutation?: DeleteMutation;
}): {
  openAdd?: (values?: TFieldValues) => void;
  openEdit?: (values: TFieldValues & { id: number }) => void;
  controls: AppFormDialogControls<TFieldValues, TTransformedValues>;
} {
  const [currentId, setCurrentId] = useState<number>();
  const [currentFormValues, setCurrentFormValues] = useState<TFieldValues>();
  const [status, setStatus] = useState<AppDialogFormStatus>("closed");

  return {
    openAdd: (values) => {
      if (values) setCurrentFormValues(values);
      setStatus("adding");
    },
    openEdit: ({ id, ...values }) => {
      setCurrentId(id);
      setCurrentFormValues(values as TFieldValues);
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
