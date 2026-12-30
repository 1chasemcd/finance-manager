import type { UseMutationResult } from "@tanstack/react-query";
import type { FormDialogOpener } from "./useFormDialogContext";
import type z from "zod";
import type { FormSchema } from ".";

type UseCreateMutation<T> = () => UseMutationResult<unknown, Error, T>;

type AddMeta<T> = { isAdd?: true } extends T ? T : never;

interface UseFormDialogAddBaseProps<TSchema extends FormSchema, TSubmission, TMeta> {
  open: FormDialogOpener<TSchema, AddMeta<TMeta>>;
  title: string;
  useCreate: UseCreateMutation<TSubmission>;
  startingValues?: Partial<z.input<TSchema>>;
}

interface UseFormDialogAddProps<
  TSchema extends FormSchema,
  TMeta,
> extends UseFormDialogAddBaseProps<TSchema, z.output<TSchema>, TMeta> {
  transform?: never;
}

interface UseFormDialogAddWithTransformProps<
  TSchema extends FormSchema,
  TSubmission,
  TMeta,
> extends UseFormDialogAddBaseProps<TSchema, TSubmission, TMeta> {
  transform: (arg: z.output<TSchema>) => TSubmission;
}

export function useFormDialogAdd<TSchema extends FormSchema, TSubmission, TMeta>({
  title,
  useCreate,
  open,
  startingValues,
  transform,
}:
  | UseFormDialogAddProps<TSchema, TMeta>
  | UseFormDialogAddWithTransformProps<TSchema, TSubmission, TMeta>) {
  const createMutation = useCreate();
  return () =>
    open({
      title,
      onSave: (d) =>
        createMutation
          .mutateAsync((transform ? transform(d) : d) as TSubmission & z.output<TSchema>)
          .then(() => undefined),
      values: startingValues ?? {},
      meta: { isAdd: true } as AddMeta<TMeta>,
    });
}
