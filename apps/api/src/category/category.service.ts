import { ok } from "@finapp/result";
import type { CategoryRepository } from "./category.repository";
import type { CategoryToWrite } from "./category.types";

export class CategoryService {
  constructor(private readonly categories: CategoryRepository) {}

  all() {
    return this.categories.all();
  }

  create(category: CategoryToWrite) {
    return this.categories.create(category);
  }

  async update(id: number, category: CategoryToWrite) {
    const result = await this.categories.update(id, category);
    if (result.isErr) return result;

    return ok({ id, ...category });
  }

  delete(id: number) {
    return this.categories.delete(id);
  }
}
