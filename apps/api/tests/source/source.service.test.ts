import { describe, expect, it } from "vitest";
import { unwrap } from "../test-utils/unwrap";
import { createInMemoryDataHarness } from "../test-utils/inmemory-data-harness";
import { SourceService } from "@/source/source.service";

function setup() {
  const {
    repos: { sources, fileFormats },
    seeds: { seedSource, seedFileFormat, seedUser },
  } = createInMemoryDataHarness();

  return { sut: new SourceService(sources), fileFormats, seedSource, seedFileFormat, seedUser };
}

describe("SourceService.get", () => {
  it("returns source with specified id", async () => {
    const { sut, seedFileFormat, seedSource, seedUser } = setup();
    const user = await seedUser();
    const fileFormat = await seedFileFormat();
    const source = await seedSource({ fileFormat, user });

    expect(await sut.get(source.id)).toEqual({
      fileFormatId: fileFormat.id,
      id: source.id,
      name: source.name,
      ownerId: user.id,
      archived: false,
    });
  });

  it("returns undefined for an unknown id", async () => {
    const { sut } = setup();
    expect(await sut.get(-1)).toBeUndefined();
  });
});

describe("SourceService.all", () => {
  it("returns all sources for given groupId", async () => {
    const { sut, seedSource } = setup();
    const s1 = await seedSource();
    const s2 = await seedSource();

    const result = await sut.all();

    expect(result).toHaveLength(2);
    expect(result).toContainEqual(s1);
    expect(result).toContainEqual(s2);
  });

  it("returns empty array when there are no sources", async () => {
    const { sut } = setup();
    expect(await sut.all()).toEqual([]);
  });
});

describe("SourceService.create", () => {
  it("adds source to db and returns same source", async () => {
    const { sut, seedFileFormat, seedUser } = setup();
    const name = "Bob WF Checking";

    const owner = await seedUser();
    const fileFormat = await seedFileFormat();

    const returned = await unwrap(
      sut.create({
        name,
        ownerId: owner.id,
        fileFormatId: fileFormat.id,
        archived: false,
      }),
    );

    expect(returned.id).greaterThan(0);
    expect(returned).toEqual({
      id: returned.id,
      name,
      archived: false,
      fileFormatId: fileFormat.id,
      ownerId: owner.id,
    });

    const created = await sut.get(returned.id);
    expect(created).toEqual(returned);
  });

  it("defaults fileFormatId to null when omitted", async () => {
    const { sut, seedUser } = setup();
    const owner = await seedUser();

    const returned = await unwrap(
      sut.create({ name: "Checking", fileFormatId: null, ownerId: owner.id, archived: false }),
    );

    expect(returned.fileFormatId).toBeNull();
  });
});

describe("SourceService.update", () => {
  it("updates source", async () => {
    const { sut, seedFileFormat, seedSource, seedUser } = setup();

    const otherUser = await seedUser();
    const fileFormat = await seedFileFormat();
    const source = await seedSource();

    const result = await unwrap(
      sut.update(source.id, {
        name: "Alice WF Checking",
        ownerId: otherUser.id,
        fileFormatId: fileFormat.id,
        archived: true,
      }),
    );

    expect(result).toEqual({
      id: source.id,
      name: "Alice WF Checking",
      ownerId: otherUser.id,
      fileFormatId: fileFormat.id,
      archived: true,
    });

    const updated = await sut.get(source.id);

    expect(updated).toEqual({
      id: source.id,
      name: "Alice WF Checking",
      ownerId: otherUser.id,
      fileFormatId: fileFormat.id,
      archived: true,
    });
  });

  it("returns err when source does not exist", async () => {
    const { sut, seedUser } = setup();
    const user = await seedUser();

    const result = await sut.update(-1, {
      name: "Test",
      ownerId: user.id,
      fileFormatId: null,
      archived: false,
    });

    expect(result.isErr).toBe(true);
  });
});

describe("SourceService.delete", () => {
  it("removes source", async () => {
    const { sut, seedSource } = setup();
    const source = await seedSource();

    const result = await sut.delete(source.id);
    expect(result.isOk).toBe(true);

    const list = await sut.all();
    expect(list).toEqual([]);
  });

  it("returns err when source does not exist", async () => {
    const { sut } = setup();

    const result = await sut.delete(-1);
    expect(result.isErr).toBe(true);
  });
});
