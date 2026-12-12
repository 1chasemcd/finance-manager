import { invariant } from "./helpers";
import { type Result } from "./result";

const DEFAULT = "Default";
const OK = "Ok";

function isFunction(f: unknown): f is (data: unknown) => unknown {
  return typeof f === "function" && f.length <= 1;
}

interface TaggedError {
  _tag: string;
}

type TagHandler<T extends TaggedError> = { [E in T["_tag"]]: (data: T & { _tag: E }) => unknown };

export function match<
  DataType,
  ErrorType extends string,
  CaseType extends
    | Record<ErrorType, unknown>
    | (Partial<Record<ErrorType, unknown>> & Record<typeof DEFAULT, unknown>),
  OkReturnType,
>(
  result: Result<DataType, ErrorType>,
  cases: CaseType & {
    Ok:
      ((data: DataType) => OkReturnType) | Exclude<OkReturnType, (data: DataType) => OkReturnType>;
  } & Record<Exclude<keyof CaseType, typeof OK | typeof DEFAULT | ErrorType>, never>,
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
  CaseType extends
    | TagHandler<ErrorType>
    | (Partial<TagHandler<ErrorType>> & Record<typeof DEFAULT, (err: ErrorType) => unknown>),
  OkReturnType,
>(
  result: Result<DataType, ErrorType>,
  cases: CaseType & {
    Ok: (data: DataType) => OkReturnType;
  } & Record<Exclude<keyof CaseType, typeof OK | typeof DEFAULT | ErrorType["_tag"]>, never>,
): ReturnType<NonNullable<CaseType[keyof CaseType]>> | OkReturnType;
export function match<DataType, ErrorType, OkReturnType, DefaultReturnType>(
  result: Result<DataType, ErrorType>,
  cases: { Ok: OkReturnType; Default: DefaultReturnType },
): OkReturnType | DefaultReturnType;
export function match<DataType, ErrorType extends TaggedError | string | void>(
  result: Result<DataType, ErrorType>,
  cases: Record<string, unknown>,
) {
  if (result.isOk) {
    invariant(OK in cases, "Case 'Ok' not handled");
    if (isFunction(cases[OK])) return cases[OK](result.data);
    return cases[OK];
  }

  const err = result.error as ErrorType;
  let selection: unknown;

  if (typeof err === "string") {
    if (err in cases) selection = cases[err];
    else if (DEFAULT in cases) selection = cases[DEFAULT];
    else missingCase(err);
  } else if (typeof err === "object" && "_tag" in err) {
    if (err._tag in cases) selection = cases[err._tag];
    else if (DEFAULT in cases) selection = cases[DEFAULT];
    else missingCase(err._tag);
  } else if (err == null && "Err" in cases) selection = cases["Err"];
  else if (DEFAULT in cases) selection = cases[DEFAULT];
  else throw Error(`Error '${JSON.stringify(err)}' cannot be matched`);

  if (isFunction(selection)) return selection(err);
  return selection;
}

function missingCase(caseValue: string) {
  throw Error(`Case '${caseValue}' not handled`);
}
