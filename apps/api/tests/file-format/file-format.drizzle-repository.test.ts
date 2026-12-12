import { describe, expect, it } from "vitest";
import { unwrap, unwrapError } from "../test-utils/unwrap";
import { createD1DataHarness } from "../test-utils/d1-data-harness";

async function setup() {
  const {
    repos: { fileFormats },
    seeds: { seedFileFormat, seedSource },
  } = await createD1DataHarness();

  return { sut: fileFormats, seedFileFormat, seedSource };
}

describe("FileFormatDrizzleRepository.byId", () => {
  it("returns file format with specified id", async () => {
    const { sut, seedFileFormat } = await setup();

    const fileFormat = await seedFileFormat();

    expect(await sut.byId(fileFormat.id)).toEqual({
      id: fileFormat.id,
      name: fileFormat.name,
      skipRows: 0,
      rowPattern: null,
      dateIndex: 0,
      summaryIndex: 0,
      amountIndex: 0,
      dateFormat: null,
      positiveIsSpending: false,
    });
  });

  it("returns undefined for unknown id", async () => {
    const { sut } = await setup();
    expect(await sut.byId(-1)).toBe(undefined);
  });
});

describe("FileFormatDrizzleRepository.all", () => {
  it("returns all file formats", async () => {
    const { sut, seedFileFormat } = await setup();
    const fileFormat = await seedFileFormat();

    expect(await sut.all()).toEqual([
      {
        id: fileFormat.id,
        name: fileFormat.name,
        skipRows: 0,
        rowPattern: null,
        dateIndex: 0,
        summaryIndex: 0,
        amountIndex: 0,
        dateFormat: null,
        positiveIsSpending: false,
      },
    ]);
  });

  it("returns empty when none exist", async () => {
    const { sut } = await setup();
    expect(await sut.all()).toEqual([]);
  });
});

describe("FileFormatDrizzleRepository.create", () => {
  it("creates file format", async () => {
    const { sut } = await setup();
    const fileFormatData = {
      name: "Test",
      skipRows: 1,
      rowPattern: "xxx",
      dateIndex: 1,
      summaryIndex: 2,
      amountIndex: 3,
      dateFormat: "mmddyyyy",
      positiveIsSpending: true,
    };

    const returned = await unwrap(sut.create(fileFormatData));
    const created = await sut.byId(returned.id);

    expect(returned).toEqual({ id: returned.id, ...fileFormatData });
    expect(returned).toEqual(created);
  });

  it("returns DuplicateNameErr when duplicate name is used", async () => {
    const { sut, seedFileFormat } = await setup();
    const fileFormatData = {
      skipRows: 1,
      rowPattern: "xxx",
      dateIndex: 1,
      summaryIndex: 2,
      amountIndex: 3,
      dateFormat: "mmddyyyy",
      positiveIsSpending: true,
    };

    const existing = await seedFileFormat();
    const result = await unwrapError(sut.create({ name: existing.name, ...fileFormatData }));
    expect(result).toEqual("DuplicateNameErr");
  });
});

describe("FileFormatDrizzleRepository.update", () => {
  it("updates file format", async () => {
    const { sut, seedFileFormat } = await setup();

    const fileFormatData = {
      name: "Test",
      skipRows: 1,
      rowPattern: "xxx",
      dateIndex: 1,
      summaryIndex: 2,
      amountIndex: 3,
      dateFormat: "mmddyyyy",
      positiveIsSpending: true,
    };
    const fileFormat = await seedFileFormat();

    await unwrap(sut.update(fileFormat.id, fileFormatData));
    const updated = await sut.byId(fileFormat.id);

    expect(updated).toEqual({ id: fileFormat.id, ...fileFormatData });
  });

  it("returns DuplicateNameErr when duplicate name is used", async () => {
    const { sut, seedFileFormat } = await setup();

    const existing = await seedFileFormat();
    const { id, ...toUpdate } = await seedFileFormat();
    const result = await unwrapError(sut.update(id, { ...toUpdate, name: existing.name }));
    expect(result).toEqual("DuplicateNameErr");
  });

  it("returns InvalidOperationErr when file format not found", async () => {
    const { sut, seedFileFormat } = await setup();
    const { id, ...data } = await seedFileFormat();
    const result = await unwrapError(sut.update(-1, data));
    expect(result).toEqual("InvalidOperationErr");
  });
});

describe("FileFormatDrizzleRepository.delete", () => {
  it("deletes file format", async () => {
    const { sut, seedFileFormat } = await setup();
    const fileFormat = await seedFileFormat();

    await unwrap(sut.delete(fileFormat.id));
    const result = await sut.all();

    expect(result).toEqual([]);
  });

  it("returns err when file format not found", async () => {
    const { sut } = await setup();
    const result = await sut.delete(-1);
    expect(result.isErr).toEqual(true);
  });
});
