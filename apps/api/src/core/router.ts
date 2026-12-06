import type { Services } from "@/container";
import { Hono } from "hono";

// interface AppVariables {
//   services: Services;
// }

export interface AppEnv {
  Bindings: WorkerBindings;
  Variables: Services;
}

export default function router(): Hono<AppEnv> {
  return new Hono<AppEnv>();
}
