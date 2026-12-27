import { afterAll, afterEach } from "vitest";
import { clearMockD1, disposeMockD1 } from "./test-utils/mock-d1";

afterEach(async () => {
  await clearMockD1();
});

afterAll(async () => {
  await disposeMockD1();
});
