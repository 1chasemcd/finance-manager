import { createApiClient } from "@finapp/client";

export const api = createApiClient("/").api;

export function ensureOk<
  T extends {
    ok: boolean;
    status: number;
  },
>(res: T): asserts res is T & { ok: true; status: number } {
  if (!res.ok) throw new Error(`Request failed with status ${res.status.toString()}`);
}
