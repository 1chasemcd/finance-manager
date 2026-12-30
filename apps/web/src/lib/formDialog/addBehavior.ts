import type { UseMutationResult } from "@tanstack/react-query";
import type z from "zod";
import type { FormSchema } from "../form";
import type { FormDialogBehavior } from ".";

type CreateMutation<T> = UseMutationResult<unknown, Error, T>;
type Transform<Schema extends FormSchema, Submission> = (data: z.output<Schema>) => Submission;

type AddBehaviorReturn<Schema extends FormSchema> = FormDialogBehavior<
  Schema,
  { isAdd: true },
  { openAdd: () => void }
>;

export function addBehavior<Schema extends FormSchema>(
  mutation: CreateMutation<z.output<Schema>>,
): AddBehaviorReturn<Schema>;
export function addBehavior<Schema extends FormSchema, Submission>(
  mutation: CreateMutation<Submission>,
  options: { transform: Transform<Schema, Submission> },
): AddBehaviorReturn<Schema>;
export function addBehavior<Schema extends FormSchema, Submission>(
  mutation: CreateMutation<z.output<Schema> | Submission>,
  options?: { transform: Transform<Schema, Submission> },
): AddBehaviorReturn<Schema> {
  return {
    attach: ({ setConfig, setMeta, setIsOpen }) => ({
      openAdd: () => {
        setConfig({
          onSave: async (data) => {
            await (options?.transform
              ? mutation.mutateAsync(options.transform(data))
              : mutation.mutateAsync(data));
          },
        });
        setMeta({ isAdd: true });
        setIsOpen(true);
      },
    }),
  };
}
