import type { Result } from "@finapp/result";
import type { Category } from "./category.types";
import type { WriteCategoryRequest } from "@finapp/schema";

export interface CategoryRepository {
  all(groupId: number): Promise<Category[]>;
  byId(groupId: number, id: number): Promise<Category | undefined>;
  create(groupId: number, input: WriteCategoryRequest): Promise<Result<Category>>;
  update(groupId: number, id: number, input: WriteCategoryRequest): Promise<Result>;
  delete(groupId: number, id: number): Promise<Result>;
}
