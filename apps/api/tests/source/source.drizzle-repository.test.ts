import { describe, expect, it } from "vitest";
import { unwrap } from "../test-utils/unwrap";
import { createD1DataHarness } from "../test-utils/d1-data-harness";

async function setup() {
  const {
    repos: { sources, fileFormats },
    seeds: { seedSource, seedFileFormat, seedUser },
  } = await createD1DataHarness();

  return { sut: sources, fileFormats, seedSource, seedFileFormat, seedUser };
}
describe("SourceDrizzleRepository.byId", () => {
  it("returns source with specified id", async () => {
    const { sut, seedFileFormat, seedUser, seedSource } = await setup();
    const fileFormat = await seedFileFormat();
    const user = await seedUser();
    const source = await seedSource({ user, fileFormat });

    expect(await sut.byId(source.id)).toEqual({
      id: source.id,
      name: source.name,
      archived: false,
      ownerId: user.id,
      fileFormatId: fileFormat.id,
    });
  });

  it("returns undefined when source is not within request group", async () => {
    const { sut } = await setup();
    const { seedSource: seedSourceInOtherGroup } = await setup();
    const created = await seedSourceInOtherGroup();

    expect(await sut.byId(created.id)).toBeUndefined();
  });

  it("returns undefined for an unknown groupId and id", async () => {
    const { sut } = await setup();
    expect(await sut.byId(-1)).toBeUndefined();
  });
});

describe("SourceDrizzleRepository.all", () => {
  it("returns empty array when there are no sources", async () => {
    const { sut } = await setup();

    expect(await sut.all()).toEqual([]);
  });

  it("does not include sources from other group", async () => {
    const { sut } = await setup();
    const { seedSource: seedSourceInOtherGroup } = await setup();

    await seedSourceInOtherGroup();
    expect(await sut.all()).toEqual([]);
  });

  it("returns all sources for given groupId", async () => {
    const { sut, seedSource } = await setup();
    const s1 = await seedSource();
    const s2 = await seedSource();

    expect((await sut.all()).sort()).toEqual([s1, s2].sort());
  });
});

describe("SourceDrizzleRepository.create", () => {
  it("adds source to db and returns same source", async () => {
    const { sut, seedFileFormat, seedUser } = await setup();
    const name = "Bob WF Checking";

    const owner = await seedUser();
    const fileFormat = await seedFileFormat();

    const returned = await unwrap(
      sut.create({
        name,
        ownerId: owner.id,
        fileFormatId: fileFormat.id,
      }),
    );

    const created = await sut.byId(returned.id);

    expect(returned.id).greaterThan(0);

    expect(returned).toEqual({
      id: returned.id,
      name,
      ownerId: owner.id,
      fileFormatId: fileFormat.id,
      archived: false,
    });

    expect(created).toEqual(returned);
  });

  it("returns err when group and owner group do not match", async () => {
    const { sut } = await setup();
    const { seedUser: seedUserInOtherGroup } = await setup();
    const owner = await seedUserInOtherGroup();
    const result = await sut.create({ name: "Test", ownerId: owner.id });

    expect(result.isErr).toBe(true);
  });

  it("returns err when group and file format group do not match", async () => {
    const { sut, seedUser } = await setup();
    const { seedFileFormat: seedFileFormatInOtherGroup } = await setup();
    const owner = await seedUser();
    const fileFormat = await seedFileFormatInOtherGroup();

    const result = await sut.create({
      name: "Test",
      ownerId: owner.id,
      fileFormatId: fileFormat.id,
    });

    expect(result.isErr).toBe(true);
  });

  it("returns err when name is duplicate", async () => {
    const { sut, seedSource } = await setup();
    const existing = await seedSource();

    const result = await sut.create({
      name: existing.name,
      ownerId: existing.ownerId,
    });

    expect(result.isErr).toBe(true);
  });
});

describe("SourceDrizzleRepository.update", () => {
  it("updates source", async () => {
    const { sut, seedSource, seedUser, seedFileFormat } = await setup();
    const name = "Alice WF Checking";

    const owner = await seedUser();
    const fileFormat = await seedFileFormat();
    const source = await seedSource();

    const result = await sut.update(source.id, {
      name,
      ownerId: owner.id,
      fileFormatId: fileFormat.id,
      archived: true,
    });

    expect(result.isOk).toBe(true);

    const updated = await sut.byId(source.id);

    expect(updated).toEqual({
      id: source.id,
      name,
      ownerId: owner.id,
      fileFormatId: fileFormat.id,
      archived: true,
    });
  });

  it("returns err when name is duplicate", async () => {
    const { sut, seedSource } = await setup();
    const existing = await seedSource();
    const toUpdate = await seedSource();

    const result = await sut.update(toUpdate.id, {
      name: existing.name,
      ownerId: existing.ownerId,
      fileFormatId: existing.fileFormatId,
      archived: false,
    });

    expect(result.isErr).toBe(true);
  });
});

describe("SourceDrizzleRepository.delete", () => {
  it("removes source", async () => {
    const { sut, seedSource } = await setup();
    const source = await seedSource();

    const result = await sut.delete(source.id);

    expect(result.isOk).toBe(true);

    const list = await sut.all();

    expect(list).toEqual([]);
  });
});
