import type { CategoryPattern, DuplicatePattern } from "./category-pattern.types";
import { type Result } from "@finapp/result";
import type { CategoryPatternRepository } from "./category-pattern.repository";
import type { WriteCategoryPatternRequest } from "@finapp/schema";

export class CategoryPatternService {
  constructor(private readonly categoryPatterns: CategoryPatternRepository) {}

  all(): Promise<CategoryPattern[]> {
    return this.categoryPatterns.all();
  }

  create(request: WriteCategoryPatternRequest): Promise<Result<CategoryPattern, DuplicatePattern>> {
    return this.categoryPatterns.create(request);
  }

  async delete(id: number): Promise<void> {
    return this.categoryPatterns.delete(id);
  }
}
