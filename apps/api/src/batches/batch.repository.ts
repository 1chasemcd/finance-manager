import type { Batch, CreateBatchInput } from "./batch.types";
import type { Result } from "@finapp/result";

export interface BatchRepository {
  byId(groupId: number, id: number): Promise<Batch | undefined>;
  all(groupId: number): Promise<Batch[]>;
  create(groupId: number, input: CreateBatchInput): Promise<Result<Batch>>;
}
