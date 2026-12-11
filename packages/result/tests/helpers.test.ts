import { describe, expect, expectTypeOf, it } from "vitest";
import { Err, Ok, err, invariant, isResult, match, ok, type Result } from "../src/index";

interface Err1 {
  _tag: "Err1";
  data1: number;
  data2: string;
}
interface Err2 {
  _tag: "Err2";
  data: string;
}

describe("ok", () => {
  it("wraps the value in an Ok", () => {
    const result = ok(42);

    expect(result.isOk).toBe(true);
    expect(result.isErr).toBe(false);
    expect(result.data).toBe(42);
    expect(result).toBeInstanceOf(Ok);
  });

  it("creates an Ok<void> when called without a value", () => {
    const result = ok();

    expect(result.isOk).toBe(true);
    expect(result.data).toBeUndefined();
    expectTypeOf(result).toEqualTypeOf<Ok<void>>();
  });

  it("treats an explicit undefined like an empty call", () => {
    expect(ok(undefined).data).toBeUndefined();
    expectTypeOf(ok(undefined)).toEqualTypeOf<Ok<undefined>>();
  });

  it("keeps the type of the wrapped value", () => {
    expectTypeOf(ok(1)).toEqualTypeOf<Ok<number>>();
    expectTypeOf(ok("x")).toEqualTypeOf<Ok<string>>();
  });
});

describe("err", () => {
  it("wraps the value in an Err", () => {
    const result = err(42);

    expect(result.isOk).toBe(false);
    expect(result.isErr).toBe(true);
    expect(result.error).toBe(42);
    expect(result).toBeInstanceOf(Err);
  });

  it("creates an Err<void> when called without a value", () => {
    const result = err();

    expect(result.isOk).toBe(false);
    expect(result.error).toBeUndefined();
    expectTypeOf(result).toEqualTypeOf<Err<void>>();
  });

  it("treats an explicit undefined like an empty call", () => {
    expect(err(undefined).error).toBeUndefined();
    expectTypeOf(err(undefined)).toEqualTypeOf<Err<undefined>>();
  });

  it("keeps the type of the wrapped value", () => {
    expectTypeOf(err(1)).toEqualTypeOf<Err<number>>();
    expectTypeOf(err("x")).toEqualTypeOf<Err<string>>();
  });
});

describe("isResult", () => {
  it("recognises Ok and Err values", () => {
    expect(isResult(ok(1))).toBe(true);
    expect(isResult(err("Boom"))).toBe(true);
    expect(isResult(new Ok(1))).toBe(true);
    expect(isResult(new Err("Boom"))).toBe(true);
  });

  it("rejects lookalikes and unrelated values", () => {
    expect(isResult({ isOk: true, isErr: false })).toBe(false);
    expect(isResult({ _ok: true, data: 1 })).toBe(false);
    expect(isResult(null)).toBe(false);
    expect(isResult(undefined)).toBe(false);
    expect(isResult("ok")).toBe(false);
    expect(isResult(0)).toBe(false);
    expect(isResult([ok(1)])).toBe(false);
    expect(isResult(() => ok(1))).toBe(false);
  });
});

describe("invariant", () => {
  it("passes for an Ok result", () => {
    expect(() => {
      invariant(ok(1));
    }).not.toThrow();
    expect(() => {
      invariant(ok(1), "unused message");
    }).not.toThrow();
  });

  it("passes for an Ok holding a falsy value", () => {
    expect(() => {
      invariant(ok(false));
    }).not.toThrow();
  });

  it("throws the message for an Err result", () => {
    expect(() => {
      invariant(err("Boom"), "boom required");
    }).toThrow("boom required");
    expect(() => {
      invariant(new Err("boom"), "boom required");
    }).toThrow("boom required");
  });

  it("falls back to the stringified error when no message is given", () => {
    expect(() => {
      invariant(err("Boom"));
    }).toThrow('{"_ok":false,"error":"Boom"}');
    expect(() => {
      invariant(new Err("boom"));
    }).toThrow('{"_ok":false,"error":"boom"}');
  });

  it("throws the message for a falsy condition", () => {
    for (const value of [undefined, null, 0, "", false, Number.NaN]) {
      expect(() => {
        invariant(value, "value required");
      }).toThrow("value required");
    }
  });

  it("passes for a truthy condition", () => {
    expect(() => {
      invariant("present", "required");
    }).not.toThrow();
  });

  it("narrows a Result to Ok", () => {
    const result: Result<number, string> = ok(1);

    invariant(result);

    expectTypeOf(result).toEqualTypeOf<Ok<number>>();
    expect(result.data).toBe(1);
  });

  it("narrows a truthy condition", () => {
    const value: string | null = "present";

    invariant(value, "value required");

    expectTypeOf(value).toEqualTypeOf<string>();
    expect(value).toBe("present");
  });
});

describe("match", () => {
  it("matches Ok case when result is ok", () => {
    const result: Result<string> = ok("success");
    const output = match(result, {
      Ok: "ok",
      Err: 123,
    });

    expect(output).toBe("ok");
  });

  it("matches Err case when result is an Err", () => {
    const result: Result<string> = err();
    const output = match(result, {
      Ok: 123,
      Err: "err",
    });

    expect(output).toBe("err");
  });

  it("invokes callback Ok case when result is ok", () => {
    interface MyData {
      stuff: string;
    }
    const result: Result<MyData> = ok({ stuff: "ok" });
    const output = match(result, {
      Ok: (x) => x.stuff,
      Err: 1,
    });

    expect(output).toBe("ok");
  });

  it("matches Error1 case when result is Error1", () => {
    const result: Result<string, "Error1" | "Error2"> = err("Error1");
    const output = match(result, {
      Ok: "good",
      Error1: 1,
      Error2: 2,
    });

    expect(output).toBe(1);
  });

  it("matches Error2 case when result is Error2", () => {
    const result: Result<string, "Error1" | "Error2"> = err("Error2");
    const output = match(result, {
      Ok: "good",
      Error1: 1,
      Error2: 2,
    });

    expect(output).toBe(2);
  });

  it("matches callback ok with tagged errors", () => {
    const result = ok("ok") as Result<string, Err1 | Err2>;

    const output = match(result, {
      Ok: (d) => d,
      Err1: (e) => e.data1,
      Err2: (e) => e.data,
    });

    expect(output).toBe("ok");
  });

  it("matches callback err with tagged errors", () => {
    const result = err({ _tag: "Err1", data1: 5, data2: "" }) as Result<string, Err1 | Err2>;

    const output = match(result, {
      Ok: (d) => d,
      Err1: (e) => e.data1,
      Err2: (e) => e.data,
    });

    expect(output).toBe(5);
  });

  it("throws when error is not string or tagged", () => {
    const result = err({}) as unknown as Result<string>;

    expect(() =>
      match(result, {
        Ok: (d) => d,
        Err: "",
      }),
    ).toThrow("Expected error to be a string or have a '_tag'");
  });

  it("throws when string error case is not handled", () => {
    const result = err("Err2") as unknown as Result<string, "Err1">;

    expect(() =>
      match(result, {
        Ok: "",
        Err1: "",
      }),
    ).toThrow("case 'Err2' not handled");
  });

  it("throws when tagged error case is not handled", () => {
    const result = err({ _tag: "Err2" }) as unknown as Result<string, { _tag: "Err1" }>;

    expect(() =>
      match(result, {
        Ok: () => "",
        Err1: () => "",
      }),
    ).toThrow("case 'Err2' not handled");
  });

  it("throws when default error case is not handled", () => {
    const result = err() as unknown as Result<string, Err1>;

    expect(() =>
      match(result, {
        Ok: () => "",
        Err1: () => "",
      }),
    ).toThrow("case 'Err' not handled");
  });

  it("throws when ok case is not handled", () => {
    const result = ok() as unknown as Result<string>;

    expect(() =>
      match(result, {
        Err: "",
      } as {
        Ok: string;
        Err: string;
      }),
    ).toThrow("case 'Ok' not handled");
  });

  it("throws when tagged error case is not a function", () => {
    const result = err({ _tag: "Err1" }) as unknown as Result<string, Err1>;

    expect(() =>
      match(result, {
        Ok: () => "",
        Err1: "",
      } as unknown as { Ok: () => string; Err1: () => string }),
    ).toThrow("case 'Err1' should be a function");
  });
});
