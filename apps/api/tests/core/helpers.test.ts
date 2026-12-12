import { describe, expect, it } from "vitest";
import { never, normalizeProp, required } from "@/core/helpers";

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

describe("required", () => {
  it("throws for null", () => {
    expect(() => required(null)).toThrow();
  });

  it("throws for undefined", () => {
    expect(() => required(undefined)).toThrow();
  });

  it("does not throw for defined", () => {
    expect(() => required(0)).not.toThrow();
  });
});

describe("never", () => {
  it("throws when called", () => {
    expect(() => never()).toThrow();
  });
});
