import z from "zod";

export const categoryTypeOptions = ["residual", "estimate", "observed"] as const;

export const createCategorySchema = z.object({
  name: z.string().nonempty().max(100),
  type: z.enum(categoryTypeOptions),
});

export const updateCategorySchema = z
  .object({
    name: z.string().nonempty().max(100),
    type: z.enum(categoryTypeOptions),
  })
  .transform(({ type, ...rest }) => rest);

export const writeCategoryPatternSchema = z.object({
  pattern: z.string().nonempty().max(100),
  categoryId: z.int(),
});
