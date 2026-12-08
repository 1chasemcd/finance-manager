import { describe, expect, it } from "vitest";
import { createContainer, reserve } from "../src";

type MathService = ReturnType<typeof createMathService>;
function createMathService(startingValue: Readonly<number>) {
  let value = startingValue;
  return {
    addToValue: (number: number) => (value += number),
    getValue: () => value,
  };
}

type AdvancedMathService = ReturnType<typeof createAdvancedMathService>;
function createAdvancedMathService(mathService: MathService) {
  return {
    multiplyValue: (times: number) => mathService.addToValue(mathService.getValue() * (times - 1)),
  };
}

let trackedServiceCounter: number;
type TrackedService = ReturnType<typeof createTrackedService>;
function createTrackedService() {
  trackedServiceCounter++;
  return { doNothing: () => 0 };
}

function createDependentService(trackedService: TrackedService) {
  return { doNothing2: () => trackedService.doNothing() };
}

describe("createContainer", () => {
  it("wires dependencies", () => {
    createContainer<{ startingValue: number }>()
      .add("math", ({ b }) => createMathService(b.startingValue))
      .add("advancedMath", ({ s }) => createAdvancedMathService(s.math()))
      .run({ startingValue: 5 }, (services) => {
        services.advancedMath().multiplyValue(5);
        expect(services.math().getValue()).toBe(25);
      });
  });

  it("isolates runs", () => {
    const container = createContainer().add("math", () => createMathService(5));

    container.run({}, (services) => {
      services.math().addToValue(1);
      expect(services.math().getValue()).toBe(6);
    });

    container.run({}, (services) => {
      expect(services.math().getValue()).toBe(5);
    });
  });

  it("caches dependencies", () => {
    trackedServiceCounter = 0;
    createContainer()
      .add("tracked", () => createTrackedService())
      .add("depends", ({ s }) => createDependentService(s.tracked()))
      .run({}, (services) => {
        services.depends().doNothing2();
        services.tracked().doNothing();
      });

    expect(trackedServiceCounter).toBe(1);
  });

  it("rebuilds dependencies in separate runs", () => {
    trackedServiceCounter = 0;
    const container = createContainer().add("tracked", () => createTrackedService());
    container.run({}, (services) => {
      services.tracked().doNothing();
    });
    container.run({}, (services) => {
      services.tracked().doNothing();
    });

    expect(trackedServiceCounter).toBe(2);
  });

  it("throws when adding the same dependency again", () => {
    const container = createContainer();
    container.add("a", () => "a");
    expect(() => container.add("a", () => "b")).toThrow("Key 'a' is already registered");
  });

  it("throws on reserve after add", () => {
    const container = createContainer();
    container.add("a", () => "a");
    expect(() => container.add("a", reserve<string>())).toThrow("Key 'a' is already registered");
  });

  it("throws when circular dependency is detected", () => {
    const container = createContainer()
      .add("a", ({ s }) => "a" + (s as { c: () => string }).c())
      .add("b", ({ s }) => "b" + s.a())
      .add("c", ({ s }) => "c" + s.b());

    container.run({}, (services) => {
      expect(() => services.a()).toThrow("Circular dependency detected: a -> c -> b -> a");
    });
  });

  it("reserves dependencies", () => {
    const container = createContainer<{ startingValue: number }>()
      .add("math", ({ b }) => createMathService(b.startingValue))
      .add("advancedMath", reserve<AdvancedMathService>());

    container.add("advancedMath", ({ s }) => createAdvancedMathService(s.math()));

    container.run({ startingValue: 5 }, (services) => {
      services.advancedMath()?.multiplyValue(5);
      expect(services.math().getValue()).toBe(25);
    });
  });

  it("default undefiend for reserved but not added", () => {
    const container = createContainer().add("service", reserve<string>());

    container.run({}, (services) => {
      expect(services.service()).toBe(undefined);
    });
  });
});
