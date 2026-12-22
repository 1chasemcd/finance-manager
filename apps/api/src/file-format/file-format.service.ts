import type { FileFormat, FileFormatToWrite } from "./file-format.types";
import { ok } from "@finapp/result";
import type { FileFormatRepository } from "./file-format.repository";

export class FileFormatService {
  constructor(private readonly fileFormats: FileFormatRepository) {}

  all(): Promise<FileFormat[]> {
    return this.fileFormats.all();
  }

  create(fileFormat: FileFormatToWrite) {
    return this.fileFormats.create(fileFormat);
  }

  async update(id: number, fileFormat: FileFormatToWrite) {
    const result = await this.fileFormats.update(id, fileFormat);
    if (result.isErr) return result;

    return ok({ id, ...fileFormat });
  }

  delete(id: number) {
    return this.fileFormats.delete(id);
  }
}
