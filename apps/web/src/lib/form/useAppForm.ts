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
import { isFieldRequired, isNumber } from "./utils";

interface UseAppFormProps<TSchema extends FormSchema> extends Omit<
  UseFormProps<z.input<TSchema>, unknown, z.output<TSchema>>,
  "resolver"
> {
  schema: TSchema;
  noHelperText?: boolean;
}

interface UseAppFormRegisterReturn<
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
  ) => UseAppFormRegisterReturn<TSchema, TFieldName>;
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
