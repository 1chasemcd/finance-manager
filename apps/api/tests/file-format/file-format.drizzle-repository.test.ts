import { describe, expect, it } from "vitest";
import { unwrap } from "../test-utils/unwrap";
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
});

describe("FileFormatDrizzleRepository.delete", () => {
  it("deletes file format", async () => {
    const { sut, seedFileFormat } = await setup();
    const fileFormat = await seedFileFormat();

    await unwrap(sut.delete(fileFormat.id));
    const result = await sut.all();

    expect(result).toEqual([]);
  });
});
