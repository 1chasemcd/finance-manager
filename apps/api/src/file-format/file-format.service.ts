import type { FileFormat } from "./file-format.types";
import { ok } from "@finapp/result";
import type { FileFormatRepository } from "./file-format.repository";
import type { WriteFileFormatRequest } from "@finapp/schema";

export class FileFormatService {
  constructor(private readonly fileFormats: FileFormatRepository) {}

  all(): Promise<FileFormat[]> {
    return this.fileFormats.all();
  }

  create(request: WriteFileFormatRequest) {
    return this.fileFormats.create(request);
  }

  async update(id: number, request: WriteFileFormatRequest) {
    const result = await this.fileFormats.update(id, request);
    if (result.isErr) return result;

    return ok({ id, ...request });
  }

  delete(id: number) {
    return this.fileFormats.delete(id);
  }
}
