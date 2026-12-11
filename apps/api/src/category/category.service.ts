import type { Category, DuplicateName } from "./category.types";
import { ok, type Result } from "@finapp/result";
import type { CategoryRepository } from "./category.repository";
import type { WriteCategoryRequest } from "@finapp/schema";

export class CategoryService {
  constructor(private readonly categories: CategoryRepository) {}

  all(): Promise<Category[]> {
    return this.categories.all();
  }

  async update(
    id: number,
    request: WriteCategoryRequest,
  ): Promise<Result<Category, DuplicateName>> {
    const result = await this.categories.update(id, request);
    if (result.isErr) return result;

    return ok({ id, ...request });
  }
}
