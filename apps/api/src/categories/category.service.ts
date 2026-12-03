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
}
