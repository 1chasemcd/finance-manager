import { z } from "zod";

export const idSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const plainDateSchema = z.string().transform((value, ctx) => {
  try {
    return Temporal.PlainDate.from(value);
  } catch {
    ctx.addIssue({
      code: "custom",
      message: "Invalid date",
    });
    return z.NEVER;
  }
});
