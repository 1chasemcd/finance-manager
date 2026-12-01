import type { CategoryDetail, Category } from "./category.types";
import type { CurrentUser } from "@/identity/current-user";
import { err, ok, type Result } from "@finapp/result";
import type { CategoryRepository } from "./category.repository";
import type { CreateCategoryRequest, UpdateCategoryRequest } from "@finapp/schema";
import type { TransactionRepository } from "@/transactions/transaction.repository";
import { normalizeProp } from "@/core/helpers";

type NotFound = "NotFound";
type Conflict = "Conflict";

export class CategoryService {
  constructor(
    private readonly categories: CategoryRepository,
    private readonly transactions: TransactionRepository,
    private readonly currentUser: CurrentUser,
  ) {}

  all(): Promise<Category[]> {
    const { groupId } = this.currentUser.require();
    return this.categories.all(groupId);
  }

  async get(id: number): Promise<CategoryDetail | undefined> {
    const { groupId } = this.currentUser.require();
    const result = await this.categories.byId(groupId, id);
    return result && { ...result, canDelete: await this.canDelete(result.id) };
  }

  create(request: CreateCategoryRequest): Promise<Result<Category>> {
    normalizeProp(request, "description");
    const { groupId } = this.currentUser.require();
    return this.categories.create(groupId, request);
  }

  async update(
    id: number,
    request: UpdateCategoryRequest,
  ): Promise<Result<Category, NotFound | Conflict>> {
    normalizeProp(request, "description");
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

    const canDelete = await this.canDelete(id);
    if (!canDelete) return err("Conflict");

    const result = await this.categories.delete(groupId, id);
    if (result.isErr) return err("Conflict");
    return result;
  }

  private async canDelete(id: number): Promise<boolean> {
    const { groupId } = this.currentUser.require();
    const transactions = await this.transactions.search(groupId, { categoryId: id });
    return transactions.length === 0;
  }
}
