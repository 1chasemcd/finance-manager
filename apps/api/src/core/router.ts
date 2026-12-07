import type { Services } from "@/container";
import { Hono } from "hono";

export interface AppEnv {
  Bindings: WorkerBindings;
  Variables: Services;
}

export default function router() {
  return new Hono<AppEnv>();
}
