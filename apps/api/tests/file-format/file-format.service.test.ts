import { describe, expect, it } from "vitest";
import { unwrap } from "../test-utils/unwrap";
import { createInMemoryDataHarness } from "../test-utils/inmemory-data-harness";
import { FileFormatService } from "@/file-format/file-format.service";
import type { WriteFileFormatRequest } from "@finapp/schema";

function setup() {
  const {
    repos: { fileFormats },
    seeds: { seedFileFormat },
  } = createInMemoryDataHarness();

  return { sut: new FileFormatService(fileFormats), seedFileFormat };
}

describe("FileFormatService.all", () => {
  it("returns all file formats for given groupId", async () => {
    const { sut, seedFileFormat } = setup();
    const f1 = await seedFileFormat();
    const f2 = await seedFileFormat();

    const result = await sut.all();

    expect(result).toHaveLength(2);
    expect(result).toContainEqual(f1);
    expect(result).toContainEqual(f2);
  });
});

describe("FileFormatService.create", () => {
  it("adds file format to db and returns same file format", async () => {
    const data = {
      name: "Test File Format",
      positiveIsSpending: true,
      rowPattern: "123",
      skipRows: 2,
      summaryIndex: 1,
      dateIndex: 2,
      amountIndex: 3,
      dateFormat: "yyyymmdd",
    };

    const { sut } = setup();

    const returned = await unwrap(sut.create(data));

    expect(returned.id).greaterThan(0);
    expect(returned).toEqual({
      id: returned.id,
      ...data,
    });

    const [created] = await sut.all();
    expect(created).toEqual(returned);
  });

  it("defaults rowPattern and dateFormat to null when omitted", async () => {
    const { sut } = setup();

    const returned = await unwrap(
      sut.create({
        name: "Test File Format",
        positiveIsSpending: true,
        skipRows: 0,
        summaryIndex: 0,
        dateIndex: 0,
        amountIndex: 0,
      }),
    );

    expect(returned.rowPattern).toBeNull();
    expect(returned.dateFormat).toBeNull();
  });
});

describe("FileFormatService.update", () => {
  it("updates file format", async () => {
    const data = {
      name: "Test File Format",
      positiveIsSpending: true,
      rowPattern: "123",
      skipRows: 2,
      summaryIndex: 1,
      dateIndex: 2,
      amountIndex: 3,
      dateFormat: "yyyymmdd",
    };

    const { sut, seedFileFormat } = setup();
    const fileFormat = await seedFileFormat();

    const result = await unwrap(sut.update(fileFormat.id, data));
    expect(result).toEqual({
      id: fileFormat.id,
      ...data,
    });

    const [updated] = await sut.all();
    expect(updated).toEqual({
      id: fileFormat.id,
      ...data,
    });
  });

  it("returns NotFound when file format does not exist", async () => {
    const { sut } = setup();

    const result = await sut.update(-1, {} as WriteFileFormatRequest);

    expect(result.isErr && result.error).toBe("NotFound");
  });
});

describe("FileFormatService.delete", () => {
  it("removes file format", async () => {
    const { sut, seedFileFormat } = setup();
    const fileFormat = await seedFileFormat();

    const result = await sut.delete(fileFormat.id);
    expect(result.isOk).toBe(true);

    expect(await sut.all()).toEqual([]);
  });

  it("returns NotFound when file format does not exist", async () => {
    const { sut } = setup();

    const result = await sut.delete(-1);
    expect(result.isErr && result.error).toBe("NotFound");
  });
});
