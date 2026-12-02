import z from "zod";

export const writeCategorySchema = z.object({
  name: z.string().nonempty().max(100),
});

export type WriteCategoryRequest = z.infer<typeof writeCategorySchema>;
