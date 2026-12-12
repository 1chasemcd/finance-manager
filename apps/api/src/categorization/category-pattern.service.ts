import type { CategoryPatternRepository } from "./category-pattern.repository";
import type { WriteCategoryPatternRequest } from "@finapp/schema";

export class CategoryPatternService {
  constructor(private readonly categoryPatterns: CategoryPatternRepository) {}

  all() {
    return this.categoryPatterns.all();
  }

  create(request: WriteCategoryPatternRequest) {
    return this.categoryPatterns.create(request);
  }

  async delete(id: number) {
    return this.categoryPatterns.delete(id);
  }
}
