import { zodResolver } from "@hookform/resolvers/zod";
import {
  useForm,
  type Control,
  type FieldPath,
  type FieldValues,
  type RegisterOptions,
  type UseFormProps,
  type UseFormRegisterReturn,
  type UseFormReturn,
  type UseFormSetError,
} from "react-hook-form";
import type z from "zod";
import { ApiError } from "./api/error";

interface UseAppFormProps<
  TFieldValues extends FieldValues,
  TContext,
  TTransformedValues extends FieldValues,
> extends Omit<UseFormProps<TFieldValues, TContext, TTransformedValues>, "resolver"> {
  schema: z.ZodType<TTransformedValues, TFieldValues>;
}

interface AdditionalRegisterReturn {
  error: boolean;
  helperText: string;
  label: string;
}

type NumberKeys<T> = {
  [K in keyof T]: T[K] extends number | null | undefined ? K : never;
};

interface RegisterAutocompleteReturn<
  TFieldValues extends FieldValues,
  TContext,
  TTransformedValues,
  TFieldName extends FieldPath<NumberKeys<TFieldValues>>,
> extends AdditionalRegisterReturn {
  name: TFieldName;
  control: Control<TFieldValues, TContext, TTransformedValues>;
}

interface UseAppFormReturn<
  TFieldValues extends FieldValues,
  TContext,
  TTransformedValues extends FieldValues,
> extends Omit<UseFormReturn<TFieldValues, TContext, TTransformedValues>, "register"> {
  register: <TFieldName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>>(
    name: TFieldName,
    options?: RegisterOptions<TFieldValues, TFieldName>,
  ) => UseFormRegisterReturn<TFieldName> & AdditionalRegisterReturn;
  registerAutocomplete: <TFieldName extends FieldPath<NumberKeys<TFieldValues>>>(
    name: TFieldName,
  ) => RegisterAutocompleteReturn<TFieldValues, TContext, TTransformedValues, TFieldName>;
}

export function useAppForm<
  TFieldValues extends FieldValues,
  TContext,
  TTransformedValues extends FieldValues = TFieldValues,
>({
  schema,
  ...props
}: UseAppFormProps<TFieldValues, TContext, TTransformedValues>): UseAppFormReturn<
  TFieldValues,
  TContext,
  TTransformedValues
> {
  const { register, ...useFormResult } = useForm<TFieldValues, TContext, TTransformedValues>({
    resolver: zodResolver(schema),
    ...props,
  });
  const buildAdditional = (name: string) => ({
    error: !!useFormResult.formState.errors[name],
    helperText: (useFormResult.formState.errors[name]?.message ?? " ") as string,
    label: camelCaseToWords(name),
  });
  return {
    register: (name, options) => {
      return {
        ...register(name, options),
        ...buildAdditional(name),
      };
    },
    registerAutocomplete: (name) => {
      return {
        name,
        control: useFormResult.control,
        ...buildAdditional(name),
        label: camelCaseToWords(name).replace(/\sId$/, ""),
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

function camelCaseToWords(str: string): string {
  return str
    .replace(/([A-Z])/g, " $1")
    .trim()
    .replace(/^./, (char) => char.toUpperCase());
}
