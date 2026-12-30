import type { UseMutationResult } from "@tanstack/react-query";
import type z from "zod";
import type { FormSchema } from "../form";
import type { FormDialogBehavior } from ".";

type CreateMutation<T> = UseMutationResult<unknown, Error, T>;

type AddBehaviorProps<Schema extends FormSchema, Submission> = {
  title: string;
} & (
  | { createMutation: CreateMutation<z.output<Schema>>; transform?: never }
  | {
      createMutation: CreateMutation<Submission>;
      transform: (data: z.output<Schema>) => Submission;
    }
);

export function addBehavior<Schema extends FormSchema, Submission = Schema>({
  title,
  createMutation,
  transform,
}: AddBehaviorProps<Schema, Submission>): FormDialogBehavior<
  Schema,
  { isAdd: true },
  { openAdd: () => void }
> {
  return {
    attach: ({ setConfig, setMeta, setIsOpen }) => ({
      openAdd: () => {
        setConfig({
          title,
          onSave: async (data) => {
            await (transform
              ? createMutation.mutateAsync(transform(data))
              : createMutation.mutateAsync(data));
          },
        });
        setMeta({ isAdd: true });
        setIsOpen(true);
      },
    }),
  };
}
