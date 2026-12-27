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

export type Schema = z.ZodType & {
  _zod: {
    input: FieldValues;
    output: FieldValues;
  };
};

interface UseAppFormProps<TSchema extends Schema> extends Omit<
  UseFormProps<z.input<TSchema>, unknown, z.output<TSchema>>,
  "resolver"
> {
  schema: TSchema;
  noHelperText?: boolean;
}

interface AdditionalRegisterReturn {
  error: boolean;
  helperText?: string | undefined;
  label: string;
}

type NumberKeys<T> = {
  [K in keyof T]: T[K] extends number | null | undefined ? K : never;
};

interface RegisterAutocompleteReturn<
  TSchema extends Schema,
  TFieldName extends FieldPath<NumberKeys<z.input<TSchema>>>,
> extends AdditionalRegisterReturn {
  name: TFieldName;
  control: Control<z.input<TSchema>, unknown, z.output<TSchema>>;
}

interface RegisterDateReturn<
  TSchema extends Schema,
  TFieldName extends FieldPath<z.input<TSchema>>,
> extends AdditionalRegisterReturn {
  name: TFieldName;
  control: Control<z.input<TSchema>, unknown, z.output<TSchema>>;
}

interface UseAppFormReturn<TSchema extends Schema> extends Omit<
  UseFormReturn<z.input<TSchema>, unknown, z.output<TSchema>>,
  "register"
> {
  register: <TFieldName extends FieldPath<z.input<TSchema>> = FieldPath<z.input<TSchema>>>(
    name: TFieldName,
    options?: RegisterOptions<z.input<TSchema>, TFieldName>,
  ) => UseFormRegisterReturn<TFieldName> & AdditionalRegisterReturn;
  registerAC: <TFieldName extends FieldPath<NumberKeys<z.input<TSchema>>>>(
    name: TFieldName,
  ) => RegisterAutocompleteReturn<TSchema, TFieldName>;
  registerDate: <TFieldName extends FieldPath<z.input<TSchema>> = FieldPath<z.input<TSchema>>>(
    name: TFieldName,
    options?: RegisterOptions<z.input<TSchema>, TFieldName>,
  ) => RegisterDateReturn<TSchema, TFieldName>;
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

export function useAppForm<TSchema extends Schema>({
  schema,
  noHelperText,
  ...props
}: UseAppFormProps<TSchema>): UseAppFormReturn<TSchema> {
  const { register, ...useFormResult } = useForm<z.input<TSchema>, unknown, z.output<TSchema>>({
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
    registerDate: (name) => {
      return {
        name,
        control: useFormResult.control,
        ...buildAdditional(name),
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
