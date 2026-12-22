import { createApp } from "./app";
import { container } from "./container";
import { CloudflareIdentityService } from "./identity/cloudflare-identity.service";
import config from "@finapp/zod-config";
import z from "zod";

z.config(config);

container.add("identityService", ({ s }) => new CloudflareIdentityService(s.logger()));
const app = createApp();

export type AppType = typeof app;
export default app;
