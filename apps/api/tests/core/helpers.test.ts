import { describe, expect, it } from "vitest";
import { normalizeProp } from "@/core/helpers";

describe("normalizeProp", () => {
  it("sets undefined properties to null", () => {
    const obj: { value?: string | null } = {};

    normalizeProp(obj, "value");

    expect(obj.value).toBeNull();
  });

  it("sets empty string properties to null", () => {
    const obj: { value?: string | null } = { value: "" };

    normalizeProp(obj, "value");

    expect(obj.value).toBeNull();
  });

  it("leaves existing values untouched", () => {
    const obj: { value?: string | null } = { value: "hello" };

    normalizeProp(obj, "value");

    expect(obj.value).toBe("hello");
  });
});
