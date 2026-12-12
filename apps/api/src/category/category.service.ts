import { ok } from "@finapp/result";
import type { CategoryRepository } from "./category.repository";
import type { WriteCategoryRequest } from "@finapp/schema";

export class CategoryService {
  constructor(private readonly categories: CategoryRepository) {}

  all() {
    return this.categories.all();
  }

  async update(id: number, request: WriteCategoryRequest) {
    const result = await this.categories.update(id, request);
    if (result.isErr) return result;

    return ok({ id, ...request });
  }
}
