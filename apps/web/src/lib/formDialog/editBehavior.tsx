import type { UseMutationResult } from "@tanstack/react-query";
import type z from "zod";
import type { FormSchema } from "../form";
import { ConfirmationButton } from "@/components/ConfirmationButton";
import type { FormDialogBehavior } from ".";

type UpdateMutation<T> = UseMutationResult<unknown, Error, { id: number; json: T }>;
type DeleteMutation = UseMutationResult<unknown, Error, number>;

type EditBehaviorProps<Schema extends FormSchema, Submission> = {
  title: string;
  deleteMutation?: DeleteMutation;
} & (
  | { updateMutation: UpdateMutation<z.output<Schema>>; transform?: never }
  | {
      updateMutation: UpdateMutation<Submission>;
      transform: (data: z.output<Schema>) => Submission;
    }
);

export function editBehavior<Schema extends FormSchema, Submission>({
  title,
  updateMutation,
  deleteMutation,
  transform,
}: EditBehaviorProps<Schema, Submission>): FormDialogBehavior<
  Schema,
  { isEdit: true },
  { openEdit: (row: { id: number } & z.input<Schema>) => void }
> {
  return {
    attach: ({ setConfig, setMeta, setIsOpen }) => ({
      openEdit: ({ id, ...values }) => {
        setConfig({
          title,
          values: values as Partial<z.input<Schema>>,
          onSave: async (json) => {
            await (transform
              ? updateMutation.mutateAsync({ id, json: transform(json) })
              : updateMutation.mutateAsync({ id, json }));
          },
          actions: (
            <ConfirmationButton
              onClick={() => deleteMutation?.mutate(id, { onSuccess: () => setIsOpen(false) })}
            >
              Delete
            </ConfirmationButton>
          ),
        });
        setMeta({ isEdit: true });
        setIsOpen(true);
      },
    }),
  };
}
