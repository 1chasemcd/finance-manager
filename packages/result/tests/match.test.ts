import { describe, expect, it } from "vitest";
import { err, match, ok, type Result } from "../src/index";

interface Err1 {
  _tag: "Err1";
  data1: number;
  data2: string;
}
interface Err2 {
  _tag: "Err2";
  data: string;
}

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

  it("matches Ok case when result is Ok and default is provided", () => {
    const result: Result<string, "Error1" | "Error2"> = ok("");
    const output = match(result, {
      Ok: () => "good",
      Default: 1,
    });

    expect(output).toBe("good");
  });

  it("matches Default case when result is Err and default is provided", () => {
    const result: Result<string, "Error1" | "Error2"> = err("Error1");
    const output = match(result, {
      Ok: "good",
      Default: 1,
    });

    expect(output).toBe(1);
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

  it("matches callback ok with tagged errors and default", () => {
    const result = ok("ok") as Result<string, Err1 | Err2>;

    const output = match(result, {
      Ok: (d) => d,
      Default: (e) => e._tag,
    });

    expect(output).toBe("ok");
  });

  it("matches callback default with tagged errors and default", () => {
    const result = err({ _tag: "Err1" }) as Result<string, Err1 | Err2>;

    const output = match(result, {
      Ok: (d) => d,
      Default: (e) => e._tag,
    });

    expect(output).toBe("Err1");
  });

  it("matches callback Err2 before defailt with tagged errors", () => {
    const result = err({ _tag: "Err2" }) as Result<string, Err1 | Err2>;

    const output = match(result, {
      Ok: (d) => d,
      Err2: () => "err2",
      Default: () => "default",
    });

    expect(output).toBe("err2");
  });

  it("matches Ok for generic err with ok and default", () => {
    const result = ok("good") as Result<string, { test: "data" }>;

    const output = match(result, {
      Ok: "ok",
      Default: "default",
    });

    expect(output).toBe("ok");
  });

  it("matches Default for generic err with ok and default", () => {
    const result = err({ test: "data" }) as Result<string, { test: string }>;

    const output = match(result, {
      Ok: "ok",
      Default: "default",
    });

    expect(output).toBe("default");
  });
  it("throws when error is not string or tagged", () => {
    const result = err({}) as unknown as Result<string>;

    expect(() =>
      match(result, {
        Ok: (d) => d,
        Err: "",
      }),
    ).toThrow("Error '{}' cannot be matched");
  });

  it("throws when string error case is not handled", () => {
    const result = err("Err2") as unknown as Result<string, "Err1">;

    expect(() =>
      match(result, {
        Ok: "",
        Err1: "",
      }),
    ).toThrow("Case 'Err2' not handled");
  });

  it("throws when tagged error case is not handled", () => {
    const result = err({ _tag: "Err2" }) as unknown as Result<string, { _tag: "Err1" }>;

    expect(() =>
      match(result, {
        Ok: () => "",
        Err1: () => "",
      }),
    ).toThrow("Case 'Err2' not handled");
  });

  it("throws when default error case is not handled", () => {
    const result = err() as unknown as Result<string, Err1>;

    expect(() =>
      match(result, {
        Ok: () => "",
        Err1: () => "",
      }),
    ).toThrow("Error 'undefined' cannot be matched");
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
    ).toThrow("Case 'Ok' not handled");
  });
});
