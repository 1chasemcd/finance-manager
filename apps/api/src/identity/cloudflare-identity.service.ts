import type { Logger } from "@/core/logger";
import { err, ok } from "@finapp/result";
import type { Context } from "hono";
import { createRemoteJWKSet, jwtVerify, type RemoteJWKSet } from "jose";
import type { IdentityService } from "./identity-service";

const CF_ACCESS_JWT_ASSERTION = "Cf-Access-Jwt-Assertion";

interface CfIdentityBindings {
  POLICY_AUD: string;
  TEAM_DOMAIN: string;
}

export class CloudflareIdentityService implements IdentityService {
  private jwks: RemoteJWKSet | undefined;
  constructor(private readonly logger: Logger) {}

  async extractSubjectFromContext(c: Context<{ Bindings: CfIdentityBindings }>) {
    try {
      const jwt = c.req.header(CF_ACCESS_JWT_ASSERTION);
      if (!jwt) return err();
      const url = new URL(`${c.env.TEAM_DOMAIN}/cdn-cgi/access/certs`);
      this.jwks ??= createRemoteJWKSet(url);

      const { payload } = await jwtVerify(jwt, this.jwks, {
        issuer: c.env.TEAM_DOMAIN,
        audience: c.env.POLICY_AUD,
      });

      if (!payload.sub) return err();

      return ok(payload.sub);
    } catch (e) {
      this.logger.warn("JWT verification failure", {
        error: e instanceof Error ? e.message : String(e),
      });
      return err();
    }
  }

  async retrieveIdentity(c: Context<{ Bindings: CfIdentityBindings }>) {
    const jwt = c.req.header(CF_ACCESS_JWT_ASSERTION);
    if (!jwt) return err();

    const url = `${c.env.TEAM_DOMAIN}/cdn-cgi/access/get-identity`;

    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          Cookie: `CF_Authorization=${jwt}`,
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        this.logger.error("Cloudflare identity endpoint error response", {
          status: response.status,
          response: await response.text(),
        });
        return err();
      }

      const data = await response.json();
      return ok(data as CloudflareAccessIdentity);
    } catch (e) {
      this.logger.error("Cloudflare identity endpoint failure", {
        error: e instanceof Error ? e.message : String(e),
      });
      return err();
    }
  }
}
