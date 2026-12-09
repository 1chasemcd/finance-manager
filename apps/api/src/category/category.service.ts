import type { Category } from "./category.types";
import { err, ok, type Result } from "@finapp/result";
import type { CategoryRepository } from "./category.repository";
import type { WriteCategoryRequest } from "@finapp/schema";

type NotFound = "NotFound";
type Conflict = "Conflict";

export class CategoryService {
  constructor(private readonly categories: CategoryRepository) {}

  all(): Promise<Category[]> {
    return this.categories.all();
  }

  async update(
    id: number,
    request: WriteCategoryRequest,
  ): Promise<Result<Category, NotFound | Conflict>> {
    const toUpdate = await this.categories.byId(id);
    if (!toUpdate) return err("NotFound");

    const result = await this.categories.update(id, request);
    if (result.isErr) return err("Conflict");

    return ok({ id, ...request });
  }
}
