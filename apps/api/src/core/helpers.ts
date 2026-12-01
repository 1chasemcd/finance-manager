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
