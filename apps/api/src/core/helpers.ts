type NullableKeys<T> = {
  [K in keyof T]-?: undefined extends T[K] ? K : never;
}[keyof T];

export function normalizeProp<T extends object, K extends keyof T & NullableKeys<T>>(
  obj: T,
  key: K,
): asserts obj is T & { [P in K]-?: Exclude<T[P], undefined> | null } {
  if (obj[key] === undefined || obj[key] == "") {
    Object.assign(obj, { [key]: null });
  }
}

export function required<T>(value: T | null | undefined) {
  if (value == null) throw Error("Required value cannot be null or undefined.");
  return value;
}

export function never(...params: unknown[]): never {
  throw Error(`Unreachable code should not be executed. Got '${JSON.stringify(params)}'`);
}
