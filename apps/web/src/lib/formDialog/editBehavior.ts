import type { UseMutationResult } from "@tanstack/react-query";
import type z from "zod";
import type { FormSchema } from "../form";
import type { FormDialogBehavior } from ".";

type UpdateMutation<T> = UseMutationResult<unknown, Error, { id: number; json: T }>;
type Transform<Schema extends FormSchema, Submission> = (data: z.output<Schema>) => Submission;

type EditBehaviorReturn<Schema extends FormSchema> = FormDialogBehavior<
  Schema,
  { isEdit: true },
  { openEdit: (row: { id: number } & z.input<Schema>) => void }
>;

export function editBehavior<Schema extends FormSchema>(
  mutation: UpdateMutation<z.output<Schema>>,
): EditBehaviorReturn<Schema>;
export function editBehavior<Schema extends FormSchema, Submission>(
  mutation: UpdateMutation<Submission>,
  options: { transform: Transform<Schema, Submission> },
): EditBehaviorReturn<Schema>;
export function editBehavior<Schema extends FormSchema, Submission>(
  mutation: UpdateMutation<z.output<Schema> | Submission>,
  options?: { transform: Transform<Schema, Submission> },
): EditBehaviorReturn<Schema> {
  return {
    attach: ({ setConfig, setMeta, setIsOpen }) => ({
      openEdit: ({ id, ...values }) => {
        setConfig({
          values: values as Partial<z.input<Schema>>,
          onSave: async (json) => {
            await (options?.transform
              ? mutation.mutateAsync({ id, json: options.transform(json) })
              : mutation.mutateAsync({ id, json }));
          },
        });
        setMeta({ isEdit: true });
        setIsOpen(true);
      },
    }),
  };
}
