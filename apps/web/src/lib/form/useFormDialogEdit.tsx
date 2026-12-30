import type { UseMutationResult } from "@tanstack/react-query";
import type { FormDialogOpener } from "./useFormDialogContext";
import type z from "zod";
import { ConfirmationButton } from "@/components/ConfirmationButton";
import type { FormSchema } from ".";

type UseUpdateMutation<T> = () => UseMutationResult<unknown, Error, { id: number; json: T }>;
type UseDeleteMutation = () => UseMutationResult<void, Error, number>;

type OpenerWithEditMeta<TSchema extends FormSchema, TMeta> = {
  isEdit?: true;
} extends TMeta
  ? FormDialogOpener<TSchema, TMeta>
  : never;

interface UseFormDialogEditBaseProps<TSchema extends FormSchema, TSubmission, TMeta> {
  open: OpenerWithEditMeta<TSchema, TMeta>;
  title: string;
  useUpdate: UseUpdateMutation<TSubmission>;
  useDelete?: UseDeleteMutation;
}

interface UseFormDialogEditProps<
  TSchema extends FormSchema,
  TMeta,
> extends UseFormDialogEditBaseProps<TSchema, z.output<TSchema>, TMeta> {
  transform?: never;
}

interface UseFormDialogEditWithTransformProps<
  TSchema extends FormSchema,
  TSubmission,
  TMeta,
> extends UseFormDialogEditBaseProps<TSchema, TSubmission, TMeta> {
  transform: (arg: z.output<TSchema>) => TSubmission;
}

export function useFormDialogEdit<TSchema extends FormSchema, TSubmission, TMeta>({
  open,
  title,
  useUpdate,
  useDelete,
  transform,
}:
  | UseFormDialogEditProps<TSchema, TMeta>
  | UseFormDialogEditWithTransformProps<TSchema, TSubmission, TMeta>) {
  const updateMutation = useUpdate();
  const deleteMutation = useDelete?.();
  return ({ id, ...values }: { id: number } & z.input<TSchema>) =>
    open({
      title,
      onSave: (d) =>
        updateMutation
          .mutateAsync({
            id,
            json: (transform ? transform(d) : d) as TSubmission & z.output<TSchema>,
          })
          .then(() => undefined),
      actions: ({ handleClose }) =>
        deleteMutation && (
          <ConfirmationButton onClick={() => deleteMutation.mutate(id, { onSuccess: handleClose })}>
            Delete
          </ConfirmationButton>
        ),
      values: values as Partial<z.input<TSchema>>,
      meta: { isEdit: true } as TMeta,
    });
}
