import { createApp } from "./app";
import { container } from "./container";
import { DevIdentityService } from "./identity/dev-identity.service";
import users from "./dev-users.json";

container.add("identityService", () => new DevIdentityService(users));
const app = createApp();

export type AppType = typeof app;
export default app.fetch;
