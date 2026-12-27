import type { BatchRepository } from "./batch.repository";

export class BatchService {
  constructor(private readonly batchs: BatchRepository) {}

  all() {
    return this.batchs.all();
  }
}
