import type { UseMutationResult } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import type z from "zod";
import type { FormSchema } from "./form";

type CreateMutation<T> = () => UseMutationResult<unknown, Error, T>;
type UpdateMutation<T> = () => UseMutationResult<unknown, Error, { id: number; json: T }>;
type DeleteMutation = () => UseMutationResult<void, Error, number>;

type AppDialogFormMode = "edit" | "add";

export interface AppFormDialogControls<TSchema extends FormSchema> {
  close: () => void;
  mode: AppDialogFormMode;
  open: boolean;
  currentId: number | null;
  currentFormValues: Partial<z.input<TSchema>>;
  createMutation?: CreateMutation<z.output<TSchema>> | undefined;
  updateMutation?: UpdateMutation<z.output<TSchema>> | undefined;
  deleteMutation?: DeleteMutation | undefined;
}

export function useAppFormDialogControls<TSchema extends FormSchema>(options: {
  createMutation: CreateMutation<z.output<TSchema>>;
}): {
  openAdd: (values?: Partial<z.input<TSchema>>) => void;
  controls: AppFormDialogControls<TSchema>;
};
export function useAppFormDialogControls<TSchema extends FormSchema>(options: {
  updateMutation: UpdateMutation<z.output<TSchema>>;
  deleteMutation?: DeleteMutation;
}): {
  openEdit: (values: z.input<TSchema> & { id: number }) => void;
  controls: AppFormDialogControls<TSchema>;
};
export function useAppFormDialogControls<TSchema extends FormSchema>(options: {
  createMutation: CreateMutation<z.output<TSchema>>;
  updateMutation: UpdateMutation<z.output<TSchema>>;
  deleteMutation: DeleteMutation;
}): {
  openAdd: (values?: Partial<z.input<TSchema>>) => void;
  openEdit: (values: z.input<TSchema> & { id: number }) => void;
  controls: AppFormDialogControls<TSchema>;
};
export function useAppFormDialogControls<TSchema extends FormSchema>(options: {
  createMutation?: CreateMutation<z.output<TSchema>>;
  updateMutation?: UpdateMutation<z.output<TSchema>>;
  deleteMutation?: DeleteMutation;
}): {
  openAdd?: (values?: Partial<z.input<TSchema>>) => void;
  openEdit?: (values: z.input<TSchema> & { id: number }) => void;
  controls: AppFormDialogControls<TSchema>;
} {
  const [currentId, setCurrentId] = useState<number | null>(null);
  const mode = useMemo(() => (currentId === null ? "add" : "edit"), [currentId]);
  const [currentFormValues, setCurrentFormValues] = useState<Partial<z.input<TSchema>>>({});
  const [open, setOpen] = useState(false);

  return {
    openAdd: (values) => {
      setCurrentId(null);
      if (values) setCurrentFormValues(values);
      setOpen(true);
    },
    openEdit: ({ id, ...values }) => {
      setCurrentId(id);
      setCurrentFormValues(values as z.input<TSchema>);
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
