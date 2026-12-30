import z from "zod";

export function isFieldRequired(schema: z.ZodType, fieldName: string): boolean {
  let checking = schema;
  if (checking instanceof z.ZodPipe && checking.in instanceof z.ZodObject) checking = checking.in;
  if (!(checking instanceof z.ZodObject)) return false;
  const field = checking.shape[fieldName] as z.ZodType;
  if (field.safeParse(undefined).success || field.safeParse("").success) return false;
  return true;
}

export function isNumber(schema: z.ZodType, fieldName: string): boolean {
  let checking = schema;
  if (checking instanceof z.ZodPipe && checking.in instanceof z.ZodObject) checking = checking.in;
  if (!(checking instanceof z.ZodObject)) return false;
  let field = checking.shape[fieldName] as z.ZodType;
  if (field instanceof z.ZodOptional) field = field.unwrap() as z.ZodType;
  return field instanceof z.ZodNumber;
}
