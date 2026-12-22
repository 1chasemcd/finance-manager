import type { CategoryPatternRepository } from "./category-pattern.repository";
import type { CategoryPatternToCreate } from "./category-pattern.types";

export class CategoryPatternService {
  constructor(private readonly categoryPatterns: CategoryPatternRepository) {}

  all() {
    return this.categoryPatterns.all();
  }

  create(categoryPattern: CategoryPatternToCreate) {
    return this.categoryPatterns.create(categoryPattern);
  }

  async delete(id: number) {
    return this.categoryPatterns.delete(id);
  }
}
