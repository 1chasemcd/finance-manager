import z from "zod";

export const writeCategorySchema = z.object({
  name: z.string().nonempty().max(100),
});

export const writeCategoryPatternSchema = z.object({
  pattern: z.string().nonempty().max(100),
  categoryId: z.int(),
});
