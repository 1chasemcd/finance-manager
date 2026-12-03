export interface FakeClock {
  readonly currentTime: () => Temporal.Instant;
  advance(duration: Temporal.Duration): void;
}

export function createFakeClock(start: Temporal.Instant): FakeClock {
  let now = start;
  return {
    currentTime: () => now,
    advance(duration: Temporal.Duration): void {
      now = now.add(duration);
    },
  };
}
