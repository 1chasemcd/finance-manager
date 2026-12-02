import type { Category } from "./category.types";
import type { CurrentUser } from "@/identity/current-user";
import { err, ok, type Result } from "@finapp/result";
import type { CategoryRepository } from "./category.repository";
import type { WriteCategoryRequest } from "@finapp/schema";

type NotFound = "NotFound";
type Conflict = "Conflict";

export class CategoryService {
  constructor(
    private readonly categories: CategoryRepository,
    private readonly currentUser: CurrentUser,
  ) {}

  all(): Promise<Category[]> {
    const { groupId } = this.currentUser.require();
    return this.categories.all(groupId);
  }

  get(id: number): Promise<Category | undefined> {
    const { groupId } = this.currentUser.require();
    return this.categories.byId(groupId, id);
  }

  create(request: WriteCategoryRequest): Promise<Result<Category>> {
    const { groupId } = this.currentUser.require();
    return this.categories.create(groupId, request);
  }

  async update(
    id: number,
    request: WriteCategoryRequest,
  ): Promise<Result<Category, NotFound | Conflict>> {
    const { groupId } = this.currentUser.require();

    const toUpdate = await this.categories.byId(groupId, id);
    if (!toUpdate) return err("NotFound");

    const result = await this.categories.update(groupId, id, request);
    if (result.isErr) return err("Conflict");

    return ok({ id, ...request });
  }

  async delete(id: number): Promise<Result<void, NotFound | Conflict>> {
    const { groupId } = this.currentUser.require();

    const toDelete = await this.categories.byId(groupId, id);
    if (!toDelete) return err("NotFound");

    const result = await this.categories.delete(groupId, id);
    if (result.isErr) return err("Conflict");
    return result;
  }
}
