import type { FieldValues } from "react-hook-form";
import type z from "zod";

export type FormSchema = z.ZodType & {
  _zod: {
    input: FieldValues;
    output: FieldValues;
  };
};

export * from "./useAppForm";
export * from "./useFormDialogContext";
export * from "./useFormDialogCreateOpener";
export * from "./useFormDialogUpdateOpener";
