export interface Batch {
  id: number;
  counter: number;
  userId: number;
  createdAt: Temporal.Instant;
  type: "upload" | "manual";
}

export interface BatchToCreate {
  userId: number;
  type: "upload" | "manual";
}
