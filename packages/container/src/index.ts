import { AsyncLocalStorage } from "node:async_hooks";

const reserved = Symbol("reserved");

interface Reservation<S> {
  readonly [reserved]: true;
  __type?: S;
}

export function reserve<S>(): Reservation<S> {
  return { [reserved]: true };
}

function isReservation(value: unknown): value is Reservation<unknown> {
  return typeof value === "object" && value !== null && reserved in value;
}

export type Services<Mapping> = {
  [K in keyof Mapping]: () => Mapping[K];
};

export type ServicesType<
  T extends Container<unknown, Record<string, unknown>, Record<string, unknown>>,
> = T extends Container<unknown, infer A, infer R> ? Readonly<Services<A & R>> : never;

interface ServiceContext<Bindings, Services> {
  b: Bindings;
  s: Services;
}

export interface Container<
  Bindings,
  Added extends Record<string, unknown>,
  Reserved extends Record<string, unknown>,
> {
  add<K extends string, S>(
    key: K extends keyof Added ? never : K,
    reservation: Reservation<S>,
  ): Container<Bindings, Added, Reserved & Record<K, S | undefined>>;
  add<K extends string, S>(
    key: K extends keyof Added ? never : K,
    service:
      | ((
          context: ServiceContext<Bindings, Services<Added>>,
        ) => K extends keyof Reserved ? Reserved[K] : S)
      | (() => K extends keyof Reserved ? Reserved[K] : S),
  ): Container<Bindings, Added & Record<K, S>, Omit<Reserved, K>>;

  run<T>(context: Bindings, callback: (services: Readonly<Services<Added & Reserved>>) => T): T;
}

class AppContainer<
  Bindings,
  Added extends Record<string, unknown>,
  Reserved extends Record<string, unknown>,
> implements Container<Bindings, Added, Reserved> {
  readonly #contextStore = new AsyncLocalStorage<
    ServiceContext<Bindings, Record<string, unknown>> & {
      resolving: string[];
    }
  >();
  readonly #reservedKeys = new Set<string>();
  readonly #services = Object.create(null) as Record<string, () => unknown>;

  add<K extends string, S>(
    key: K extends keyof Added ? never : K,
    reservation: Reservation<S>,
  ): Container<Bindings, Added, Reserved & Record<K, S | undefined>>;
  add<K extends string, S>(
    key: K extends keyof Added ? never : K,
    service:
      | ((
          context: ServiceContext<Bindings, Services<Added>>,
        ) => K extends keyof Reserved ? Reserved[K] : S)
      | (() => K extends keyof Reserved ? Reserved[K] : S),
  ): Container<Bindings, Added & Record<K, S>, Omit<Reserved, K>>;
  add<K extends string, S>(
    key: K,
    value: Reservation<S> | ((context: ServiceContext<Bindings, Services<Added>>) => S),
  ) {
    if (key in this.#services && !this.#reservedKeys.has(key))
      throw Error(`Key '${key}' is already registered`);
    this.#reservedKeys.delete(key);

    if (isReservation(value)) {
      this.#reservedKeys.add(key);
      this.#services[key] = () => undefined;
      return this as Container<Bindings, Added & Record<K, S>, Omit<Reserved, K>>;
    }
    const service = value;

    this.#services[key] = () => {
      const contextStore = this.#getContextStore();
      if (key in contextStore.s) return contextStore.s[key];

      if (contextStore.resolving.includes(key)) {
        const chain = [...contextStore.resolving, key].join(" -> ");
        throw Error(`Circular dependency detected: ${chain}`);
      }

      contextStore.resolving.push(key);
      try {
        contextStore.s[key] = service({
          b: contextStore.b,
          s: this.#services as Services<Added>,
        });
        return contextStore.s[key];
      } finally {
        contextStore.resolving.pop();
      }
    };
    return this as Container<Bindings, Added, Reserved & Record<K, S | undefined>>;
  }

  run<T>(bindings: Bindings, callback: (services: Readonly<Services<Added & Reserved>>) => T) {
    return this.#contextStore.run({ b: bindings, s: {}, resolving: [] }, () =>
      callback(this.#services as Services<Added & Reserved>),
    );
  }

  #getContextStore() {
    const store = this.#contextStore.getStore();
    if (!store) throw Error("Not running within container context");
    return store;
  }
}

export function createContainer<Bindings>() {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  return new AppContainer<Bindings, {}, {}>();
}
