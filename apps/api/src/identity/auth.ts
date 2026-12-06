import type { User } from "@/users/user.types";
import { err, type Result } from "@finapp/result";
import type { Context } from "hono";
import type { IdentityService } from "./cloudflare-identity.service";
import type { UserService } from "@/users/user.service";

const CF_ACCESS_JWT_ASSERTION = "Cf-Access-Jwt-Assertion";

export type Authenticator<Env extends object> = (
  c: Context<
    {
      Bindings: Env;
    },
    string
  >,
) => Promise<Result<User>>;

export async function authenticator(
  c: Context<
    {
      Bindings: Cloudflare.ProdEnv;
      Variables: { identifyService: IdentityService; userService: UserService };
    },
    string
  >,
): Promise<Result<User>> {
  const jwt = c.req.header(CF_ACCESS_JWT_ASSERTION);
  if (!jwt) return err();
  const payload = await c.get("identifyService").jwtVerify(jwt, c.env);
  if (payload.isErr) return err();

  const user = await c.get("userService").getUser(payload.data.sub);

  if (user.isOk) {
    return user;
  }

  const cfIdentity = await c.get("identifyService").getIdentity(jwt, c.env);
  if (cfIdentity.isErr) return err();
  if (!cfIdentity.data.email) return err();

  const onboarded = await c.get("userService").onboardUser({
    sub: payload.data.sub,
    email: cfIdentity.data.email,
    name: cfIdentity.data.name,
  });

  if (onboarded.isOk) return onboarded;
  else return c.get("userService").getUser(payload.data.sub);
}
