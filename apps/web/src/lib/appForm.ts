import { zodResolver } from "@hookform/resolvers/zod";
import {
  useForm,
  type FieldPath,
  type FieldValues,
  type UseFormProps,
  type UseFormReturn,
  type UseFormSetError,
} from "react-hook-form";
import type z from "zod";
import { ApiError } from "./api/error";

type UseAppFormProps<TInput extends FieldValues, TContext, TOutput extends FieldValues> = Omit<
  UseFormProps<TInput, TContext, TOutput>,
  "resolver"
> & {
  schema: z.ZodType<TOutput, TInput>;
};

function camelCaseToWords(str: string): string {
  return str
    .replace(/([A-Z])/g, " $1")
    .trim()
    .replace(/^./, (char) => char.toUpperCase());
}
export function useAppForm<
  TInput extends FieldValues,
  TContext,
  TOutput extends FieldValues = TInput,
>({
  schema,
  ...props
}: UseAppFormProps<TInput, TContext, TOutput>): UseFormReturn<TInput, TContext, TOutput> {
  const { register, ...useFormResult } = useForm<TInput, TContext, TOutput>({
    resolver: zodResolver(schema),
    ...props,
  });
  return {
    register: (name, ...params) => {
      return {
        ...register(name, ...params),
        error: !!useFormResult.formState.errors[name],
        helperText: useFormResult.formState.errors[name]?.message ?? " ",
        label: camelCaseToWords(name),
      };
    },
    ...useFormResult,
  };
}

export function applyProblemDetailIssues<T extends FieldValues>(
  error: Error,
  form: { setError: UseFormSetError<T> },
) {
  if (!(error instanceof ApiError)) return;
  const appliedFields = new Set<string>();

  for (const issue of error.problem.issues ?? []) {
    const path = issue.path.join(".");

    if (!path) {
      form.setError("root.server", {
        type: "server",
        message: issue.message,
      });
      continue;
    }

    if (appliedFields.has(path)) continue;
    appliedFields.add(path);
    form.setError(path as FieldPath<T>, {
      type: "server",
      message: issue.message,
    });
  }
}
