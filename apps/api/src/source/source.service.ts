import { ok } from "@finapp/result";
import type { SourceRepository } from "./source.repository";
import type { SourceToWrite } from "./source.types";

export class SourceService {
  constructor(private readonly sources: SourceRepository) {}

  all() {
    return this.sources.all();
  }

  get(id: number) {
    return this.sources.byId(id);
  }

  create(source: SourceToWrite) {
    return this.sources.create(source);
  }

  async update(id: number, source: SourceToWrite) {
    const result = await this.sources.update(id, source);
    if (result.isErr) return result;
    return ok({ id, ...source });
  }

  delete(id: number) {
    return this.sources.delete(id);
  }
}
