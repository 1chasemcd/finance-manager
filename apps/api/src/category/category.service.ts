import { ok } from "@finapp/result";
import type { CategoryRepository } from "./category.repository";
import type { CategoryToCreate, CategoryToUpdate } from "./category.types";
import { invalidOperationErr } from "@/core/invalid-operation";

export class CategoryService {
  constructor(private readonly categories: CategoryRepository) {}

  all() {
    return this.categories.all();
  }

  create(category: CategoryToCreate) {
    return this.categories.create(category);
  }

  async update(id: number, category: CategoryToUpdate) {
    const result = await this.categories.update(id, category);
    if (result.isErr) return result;
    const updated = await this.categories.byId(id);
    return updated ? ok(updated) : invalidOperationErr();
  }

  delete(id: number) {
    return this.categories.delete(id);
  }
}
