import { zodResolver } from "@hookform/resolvers/zod";
import {
  useForm,
  type Control,
  type FieldPath,
  type RegisterOptions,
  type UseFormProps,
  type UseFormRegisterReturn,
  type UseFormReturn,
} from "react-hook-form";
import z from "zod";
import { formatFieldName } from "../ui/formatFieldName";
import type { FormSchema } from ".";

interface UseAppFormProps<TSchema extends FormSchema> extends Omit<
  UseFormProps<z.input<TSchema>, unknown, z.output<TSchema>>,
  "resolver"
> {
  schema: TSchema;
  noHelperText?: boolean;
}

interface AppRegisterReturn<
  TSchema extends FormSchema,
  TFieldName extends FieldPath<z.input<TSchema>>,
> extends UseFormRegisterReturn<TFieldName> {
  control: Control<z.input<TSchema>, unknown, z.output<TSchema>>;
  error: boolean;
  helperText?: string | undefined;
  label: string;
}

interface UseAppFormReturn<TSchema extends FormSchema> extends Omit<
  UseFormReturn<z.input<TSchema>, unknown, z.output<TSchema>>,
  "register"
> {
  register: <TFieldName extends FieldPath<z.input<TSchema>>>(
    name: TFieldName,
    options?: RegisterOptions<z.input<TSchema>, TFieldName>,
  ) => AppRegisterReturn<TSchema, TFieldName>;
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

export function useAppForm<TSchema extends FormSchema>({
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
    label: formatFieldName(name),
    required: isFieldRequired(schema, name),
    autoComplete: "off",
  });

  return {
    register: (name, options) => {
      options ??= {};
      if (isNumber(schema, name))
        options.setValueAs ??= (value: string) => (value === "" ? undefined : Number(value));
      return {
        control: useFormResult.control,
        ...register(name, options),
        ...buildAdditional(name),
        ...(isNumber(schema, name) ? { type: "number" } : {}),
      };
    },
    ...useFormResult,
  };
}
