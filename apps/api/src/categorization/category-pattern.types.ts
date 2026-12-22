import z from "zod";

export const createCategoryPatternSchema = z.object({
  pattern: z.string().nonempty().max(100),
  categoryId: z.int(),
});

export type CategoryPatternToCreate = z.output<typeof createCategoryPatternSchema>;

export interface CategoryPattern {
  id: number;
  pattern: string;
  categoryId: number;
}

export type DuplicatePatternErr = "DuplicatePatternErr";
