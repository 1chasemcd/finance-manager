import z from "zod";

export const writeCategoryPatternSchema = z.object({
  pattern: z.string().nonempty().max(100),
  categoryId: z.int(),
});

export type WriteCategoryPatternRequest = z.infer<typeof writeCategoryPatternSchema>;
