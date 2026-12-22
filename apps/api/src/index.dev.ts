import { createApp } from "./app";
import { container } from "./container";
import { DevIdentityService } from "./identity/dev-identity.service";
import users from "./dev-users.json";
import config from "@finapp/zod-config";
import z from "zod";

z.config(config);

container.add("identityService", () => new DevIdentityService(users));
const app = createApp();
export default app;
