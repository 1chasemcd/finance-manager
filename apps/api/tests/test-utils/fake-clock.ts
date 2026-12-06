export interface FakeClock {
  readonly currentTime: () => Temporal.Instant;
  advance(duration: Temporal.DurationLike): void;
}

export function createFakeClock(start: Temporal.Instant): FakeClock {
  let now = start;
  return {
    currentTime: () => now,
    advance(duration: Temporal.DurationLike): void {
      now = now.add(Temporal.Duration.from(duration));
    },
  };
}
