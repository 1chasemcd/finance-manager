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
import z from "zod";
import { ApiError } from "./api/error";

interface UseAppFormProps<
  TFieldValues extends FieldValues,
  TTransformedValues extends FieldValues,
> extends Omit<UseFormProps<TFieldValues, unknown, TTransformedValues>, "resolver"> {
  schema: z.ZodType<TTransformedValues, TFieldValues>;
  noHelperText?: boolean;
}

interface AdditionalRegisterReturn {
  error: boolean;
  helperText: string | undefined;
  label: string;
}

type NumberKeys<T> = {
  [K in keyof T]: T[K] extends number | null | undefined ? K : never;
};

interface RegisterAutocompleteReturn<
  TFieldValues extends FieldValues,
  TTransformedValues,
  TFieldName extends FieldPath<NumberKeys<TFieldValues>>,
> extends AdditionalRegisterReturn {
  name: TFieldName;
  control: Control<TFieldValues, unknown, TTransformedValues>;
}

interface UseAppFormReturn<
  TFieldValues extends FieldValues,
  TTransformedValues extends FieldValues,
> extends Omit<UseFormReturn<TFieldValues, unknown, TTransformedValues>, "register"> {
  register: <TFieldName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>>(
    name: TFieldName,
    options?: RegisterOptions<TFieldValues, TFieldName>,
  ) => UseFormRegisterReturn<TFieldName> & AdditionalRegisterReturn;
  registerAC: <TFieldName extends FieldPath<NumberKeys<TFieldValues>>>(
    name: TFieldName,
  ) => RegisterAutocompleteReturn<TFieldValues, TTransformedValues, TFieldName>;
}

function isFieldRequired(schema: z.ZodType, fieldName: string): boolean {
  let checking = schema;
  if (checking instanceof z.ZodPipe && checking.in instanceof z.ZodObject) checking = checking.in;
  if (!(checking instanceof z.ZodObject)) return false;
  const field = checking.shape[fieldName] as z.ZodType;
  if (field.safeParse(undefined).success || field.safeParse("").success) return false;
  return true;
}

function isNumber(schema: z.ZodType, fieldName: string): boolean {
  let checking = schema;
  if (checking instanceof z.ZodPipe && checking.in instanceof z.ZodObject) checking = checking.in;
  if (!(checking instanceof z.ZodObject)) return false;
  let field = checking.shape[fieldName] as z.ZodType;
  if (field instanceof z.ZodOptional) field = field.unwrap() as z.ZodType;
  return field instanceof z.ZodNumber;
}

export function useAppForm<
  TFieldValues extends FieldValues,
  TTransformedValues extends FieldValues = TFieldValues,
>({
  schema,
  noHelperText,
  ...props
}: UseAppFormProps<TFieldValues, TTransformedValues>): UseAppFormReturn<
  TFieldValues,
  TTransformedValues
> {
  const { register, ...useFormResult } = useForm<TFieldValues, unknown, TTransformedValues>({
    resolver: zodResolver(schema),
    ...props,
  });
  const buildAdditional = (name: string) => ({
    error: !!useFormResult.formState.errors[name],
    helperText: noHelperText
      ? undefined
      : ((useFormResult.formState.errors[name]?.message ?? " ") as string),
    label: camelCaseToWords(name),
    required: isFieldRequired(schema, name),
    autoComplete: "off",
  });
  return {
    register: (name, options) => {
      options ??= {};
      if (isNumber(schema, name))
        options.setValueAs ??= (value: string) => (value === "" ? undefined : Number(value));

      return {
        ...register(name, options),
        ...buildAdditional(name),
        ...(isNumber(schema, name) ? { type: "number" } : {}),
      };
    },
    registerAC: (name) => {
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
