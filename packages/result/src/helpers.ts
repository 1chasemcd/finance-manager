import { Err, Ok } from "./result";
import type { Result } from "./result";

export function ok<const T>(data: T): Ok<T>;
export function ok(): Ok<void>;
export function ok<T>(data?: T): Ok<T> | Ok<void> {
  return arguments.length === 0 ? new Ok(undefined) : new Ok(data as T);
}

export function err<const T>(data: T): Err<T>;
export function err(): Err<void>;
export function err<T>(data?: T): Err<T> | Err<void> {
  return arguments.length === 0 ? new Err(undefined) : new Err(data as T);
}

export function invariant<T, E>(result: Result<T, E>, message?: string): asserts result is Ok<T>;
export function invariant(condition: unknown, message: string): asserts condition;
export function invariant(value: unknown, message?: string) {
  if (!value) throw new Error(message);
  if (isResult(value) && value.isErr) throw new Error(message ?? value.toString());
}

export function isResult<T, E>(value: unknown): value is Result<T, E> {
  return value instanceof Ok || value instanceof Err;
}

function isFunction(f: unknown): f is (data: unknown) => unknown {
  return typeof f === "function" && f.length <= 1;
}

interface TaggedError {
  _tag: string;
}

export function match<
  DataType,
  ErrorType extends string,
  CaseType extends Record<ErrorType, unknown>,
  OkReturnType,
>(
  result: Result<DataType, ErrorType>,
  cases: CaseType & {
    Ok:
      ((data: DataType) => OkReturnType) | Exclude<OkReturnType, (data: DataType) => OkReturnType>;
  } & Record<Exclude<keyof CaseType, "Ok" | ErrorType>, never>,
): Exclude<CaseType[keyof CaseType] | OkReturnType, (data: DataType) => OkReturnType>;
export function match<DataType, OkReturnType, ErrorReturnType>(
  result: Result<DataType>,
  cases: {
    Ok:
      ((data: DataType) => OkReturnType) | Exclude<OkReturnType, (data: DataType) => OkReturnType>;
    Err: ErrorReturnType;
  },
): Exclude<OkReturnType, (data: DataType) => OkReturnType> | ErrorReturnType;
export function match<
  DataType,
  ErrorType extends TaggedError,
  CaseType extends { [E in ErrorType["_tag"]]: (data: ErrorType & { _tag: E }) => unknown },
  OkReturnType,
>(
  result: Result<DataType, ErrorType>,
  cases: CaseType & {
    Ok: (data: DataType) => OkReturnType;
  } & Record<Exclude<keyof CaseType, "Ok" | ErrorType["_tag"]>, never>,
): ReturnType<CaseType[keyof CaseType]> | OkReturnType;
export function match<DataType, ErrorType extends TaggedError | string | void>(
  result: Result<DataType, ErrorType>,
  cases: Record<string, unknown>,
) {
  if (result.isOk) {
    invariant("Ok" in cases, "case 'Ok' not handled");
    if (isFunction(cases["Ok"])) return cases["Ok"](result.data);
    return cases["Ok"];
  }

  const err = result.error as ErrorType;
  if (typeof err === "string") {
    invariant(err in cases, `case '${err}' not handled`);
    return cases[err];
  } else if (typeof err === "object" && "_tag" in err) {
    invariant(err._tag in cases, `case '${err._tag}' not handled`);
    const tagCase = cases[err._tag];
    invariant(isFunction(tagCase), `case '${err._tag}' should be a function`);
    return tagCase(err);
  } else if (err === undefined) {
    invariant("Err" in cases, "case 'Err' not handled");
    return cases["Err"];
  }

  throw Error(`Expected error to be a string or have a '_tag', got ${JSON.stringify(err)}`);
}
