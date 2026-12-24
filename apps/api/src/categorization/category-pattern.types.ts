export interface CategoryPattern {
  id: number;
  pattern: string;
  categoryId: number;
}

export type CategoryPatternToCreate = Omit<CategoryPattern, "id">;

export type DuplicatePatternErr = "DuplicatePatternErr";
