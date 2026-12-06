import type { Services } from "@/container";
import type { IdentityService } from "@/identity/identity-service";
import { Hono } from "hono";

interface AppVariables {
  services: Services;
  identity: IdentityService;
}

export interface AppEnv {
  Bindings: WorkerBindings;
  Variables: AppVariables;
}

export default function router(): Hono<AppEnv> {
  return new Hono<AppEnv>();
}
