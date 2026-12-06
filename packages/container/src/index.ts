/* eslint-disable @typescript-eslint/no-empty-object-type */
import { AsyncLocalStorage } from "node:async_hooks";

export type Services<Mapping> = {
  [K in keyof Mapping]: () => Mapping[K];
};

export type ServicesType<
  T extends Container<unknown, Record<string, unknown>, Record<string, unknown>>,
> = T extends Container<unknown, infer A, infer R> ? Readonly<Services<A & R>> : never;

export interface Container<
  Context,
  Added extends Record<string, unknown>,
  Reserved extends Record<string, unknown>,
> {
  add<K extends string, S>(
    key: K extends keyof Added ? never : K,
    service:
      | (({
          c,
          s,
        }: {
          c: Context;
          s: Services<Added>;
        }) => K extends keyof Reserved ? Reserved[K] : S)
      | (() => K extends keyof Reserved ? Reserved[K] : S),
  ): Container<Context, Added & Record<K, S>, Omit<Reserved, K>>;

  reserve<K extends string, S>(
    key: K extends keyof Added & Reserved ? never : K,
  ): Container<Context, Added, Reserved & Record<K, S | undefined>>;

  run<T>(context: Context, callback: (services: Readonly<Services<Added & Reserved>>) => T): T;
}

class AppContainer<
  Context,
  Added extends Record<string, unknown>,
  Reserved extends Record<string, unknown>,
> implements Container<Context, Added, Reserved> {
  private readonly cache = new AsyncLocalStorage<{
    c: Context;
    s: Record<string, unknown>;
    resolving: string[];
  }>();
  private readonly reservedKeys = new Set<string>();

  constructor(private readonly services: Services<Added & Reserved>) {}

  add<K extends string, S>(
    key: K extends keyof Added ? never : K,
    service:
      | (({
          c,
          s,
        }: {
          c: Context;
          s: Services<Added>;
        }) => K extends keyof Reserved ? Reserved[K] : S)
      | (() => K extends keyof Reserved ? Reserved[K] : S),
  ) {
    if (key in this.services && !this.reservedKeys.has(key))
      throw Error(`Key ${key} is already registered`);
    this.reservedKeys.delete(key);

    this.services[key] = () => {
      const cacheStore = this.cacheStore;
      if (key in cacheStore.s) return cacheStore.s[key] as (Added & Reserved)[typeof key];

      if (cacheStore.resolving.includes(key)) {
        const chain = [...cacheStore.resolving, key].join(" -> ");
        throw Error(`Circular dependency detected: ${chain}`);
      }

      cacheStore.resolving.push(key);
      try {
        cacheStore.s[key] = service({
          c: cacheStore.c,
          s: this.services,
        });
        return cacheStore.s[key] as (Added & Reserved)[typeof key];
      } finally {
        cacheStore.resolving.pop();
      }
    };
    return this as Container<Context, Added & Record<K, S>, Omit<Reserved, K>>;
  }

  reserve<K extends string, S>(key: K extends keyof Added & Reserved ? never : K) {
    this.reservedKeys.add(key);
    this.services[key] = () => undefined as (Added & Reserved)[typeof key];
    return this as Container<Context, Added, Reserved & Record<K, S | undefined>>;
  }

  run<T>(context: Context, callback: (services: Readonly<Services<Added & Reserved>>) => T) {
    return this.cache.run({ c: context, s: {}, resolving: [] }, () => callback(this.services));
  }

  private get cacheStore() {
    const store = this.cache.getStore();
    if (!store) throw Error("Not running within container context");
    return store;
  }
}

export function createContainer<Context>(): Container<Context, {}, {}> {
  return new AppContainer(Object.create(null) as {});
}
