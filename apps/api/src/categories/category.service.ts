import type { Category } from "./category.types";
import { err, ok, type Result } from "@finapp/result";
import type { CategoryRepository } from "./category.repository";
import type { WriteCategoryRequest } from "@finapp/schema";
import type { User } from "@/users/user.types";

type NotFound = "NotFound";
type Conflict = "Conflict";

export class CategoryService {
  constructor(
    private readonly categories: CategoryRepository,
    private readonly currentUser: User,
  ) {}

  all(): Promise<Category[]> {
    const { groupId } = this.currentUser;
    return this.categories.all(groupId);
  }

  async update(
    id: number,
    request: WriteCategoryRequest,
  ): Promise<Result<Category, NotFound | Conflict>> {
    const { groupId } = this.currentUser;

    const toUpdate = await this.categories.byId(groupId, id);
    if (!toUpdate) return err("NotFound");

    const result = await this.categories.update(groupId, id, request);
    if (result.isErr) return err("Conflict");

    return ok({ id, ...request });
  }
}
