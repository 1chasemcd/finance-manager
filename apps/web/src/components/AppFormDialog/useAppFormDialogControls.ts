import type { UseMutationResult } from "@tanstack/react-query";
import { useState } from "react";
import type { FieldValues } from "react-hook-form";

interface UseAppFormDialogProps<TInput extends FieldValues, TOutput extends FieldValues = TInput> {
  createMutation?: () => UseMutationResult<
    unknown,
    Error,
    {
      json: TOutput;
    }
  >;
  updateMutation?: () => UseMutationResult<
    unknown,
    Error,
    {
      id: number;
      json: TOutput;
    }
  >;
  deleteMutation?: () => UseMutationResult<void, Error, number>;
}

type AppDialogFormStatus = "closed" | "editing" | "adding";

export interface AppFormDialogControls<
  TInput extends FieldValues,
  TOutput extends FieldValues = TInput,
> {
  close: () => void;
  currentId: number | undefined;
  currentFormValues: T | undefined;
  status: AppDialogFormStatus;
  createMutation:
    | (() => UseMutationResult<
        unknown,
        Error,
        {
          json: T;
        }
      >)
    | undefined;
  updateMutation:
    | (() => UseMutationResult<
        unknown,
        Error,
        {
          id: number;
          json: T;
        }
      >)
    | undefined;
  deleteMutation: (() => UseMutationResult<void, Error, number>) | undefined;
}

export function useAppFormDialogControls<T>(
  props: Omit<UseAppFormDialogProps<T>, "updateMutation" | "deleteMutation">,
): {
  openAdd: (values?: T) => void;
  controls: AppFormDialogControls<T>;
};
export function useAppFormDialogControls<T>(
  props: Omit<UseAppFormDialogProps<T>, "createMutation">,
): {
  openEdit: (values: T & { id: number }) => void;
  controls: AppFormDialogControls<T>;
};
export function useAppFormDialogControls<T>({
  createMutation,
  updateMutation,
  deleteMutation,
}: UseAppFormDialogProps<T>): {
  openAdd?: (values?: T) => void;
  openEdit?: (values: T & { id: number }) => void;
  controls: AppFormDialogControls<T>;
} {
  const [currentId, setCurrentId] = useState<number>();
  const [currentFormValues, setCurrentFormValues] = useState<T>();
  const [status, setStatus] = useState<AppDialogFormStatus>("closed");

  return {
    openAdd: (values) => {
      if (values) setCurrentFormValues(values);
      setStatus("adding");
    },
    openEdit: ({ id, ...values }) => {
      setCurrentId(id);
      setCurrentFormValues(values as T);
      setStatus("editing");
    },
    controls: {
      close: () => {
        setStatus("closed");
      },
      currentId,
      currentFormValues,
      status,
      createMutation,
      updateMutation,
      deleteMutation,
    },
  };
}
