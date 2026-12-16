import type { UseMutationResult } from "@tanstack/react-query";
import { useMemo, useState } from "react";

type CreateMutation<T> = () => UseMutationResult<unknown, Error, T>;
type UpdateMutation<T> = () => UseMutationResult<unknown, Error, { id: number; json: T }>;
type DeleteMutation = () => UseMutationResult<void, Error, number>;

type AppDialogFormMode = "edit" | "add";

export interface AppFormDialogControls<TOutput, TInput = TOutput> {
  close: () => void;
  mode: AppDialogFormMode;
  open: boolean;
  currentId: number | null;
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
  const [currentId, setCurrentId] = useState<number | null>(null);
  const mode = useMemo(() => (currentId === null ? "add" : "edit"), [currentId]);
  const [currentFormValues, setCurrentFormValues] = useState<Partial<TInput>>({});
  const [open, setOpen] = useState(false);

  return {
    openAdd: (values) => {
      setCurrentId(null);
      if (values) setCurrentFormValues(values);
      setOpen(true);
    },
    openEdit: ({ id, ...values }) => {
      setCurrentId(id);
      setCurrentFormValues(values as TInput);
      setOpen(true);
    },
    controls: {
      close: () => {
        setOpen(false);
      },
      mode,
      open,
      currentId,
      currentFormValues,
      ...options,
    },
  };
}
