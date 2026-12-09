import type { CategoryPattern } from "./category-pattern.types";
import { err, type Result } from "@finapp/result";
import type { CategoryPatternRepository } from "./category-pattern.repository";
import type { WriteCategoryPatternRequest } from "@finapp/schema";

type NotFound = "NotFound";

export class CategoryPatternService {
  constructor(private readonly categoryPatterns: CategoryPatternRepository) {}

  all(): Promise<CategoryPattern[]> {
    return this.categoryPatterns.all();
  }

  create(request: WriteCategoryPatternRequest): Promise<Result<CategoryPattern>> {
    return this.categoryPatterns.create(request);
  }

  async delete(id: number): Promise<Result<void, NotFound>> {
    const result = await this.categoryPatterns.delete(id);
    if (result.isErr) return err("NotFound");
    return result;
  }
}
