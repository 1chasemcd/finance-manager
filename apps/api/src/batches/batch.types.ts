export interface Batch {
  id: number;
  userId: number;
  createdAt: Temporal.Instant;
  type: "upload" | "manual";
}

export interface CreateBatchInput {
  userId: number;
  createdAt: Temporal.Instant;
  type: "upload" | "manual";
}
