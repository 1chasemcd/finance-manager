import { createApp } from "./app";
import { container } from "./container";
import { CloudflareIdentityService } from "./identity/cloudflare-identity.service";

container.add("identityService", ({ s }) => new CloudflareIdentityService(s.logger()));
const app = createApp();

export type AppType = typeof app;
export default app.fetch;
