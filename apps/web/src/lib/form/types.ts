import type { FieldValues } from "react-hook-form";
import type z from "zod";

export type FormSchema = z.ZodType & {
  _zod: {
    input: FieldValues;
    output: FieldValues;
  };
};
