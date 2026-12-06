export interface MockClock {
  readonly currentTime: () => Temporal.Instant;
  advance(duration: Temporal.DurationLike): void;
}

export function createMockClock(start: Temporal.Instant): MockClock {
  let now = start;
  return {
    currentTime: () => now,
    advance(duration: Temporal.DurationLike): void {
      now = now.add(duration);
    },
  };
}
