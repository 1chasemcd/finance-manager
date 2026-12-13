import { afterEach, describe, expect, it, vi } from "vitest";
import { createMockJwtIssuer } from "../test-utils/mock-jwt-issuer";
import { createMockCloudflareAccess } from "../test-utils/mock-cloudflare-access";
import { createMockFetch } from "../test-utils/mock-fetch";
import { createMockLogger } from "../test-utils/mock-logger";
import { CloudflareIdentityService } from "@/identity/cloudflare-identity.service";
import { Context } from "hono";
import { unwrap } from "../test-utils/unwrap";

const TEAM_DOMAIN = "https://myapp.cloudflareaccess.com";
const POLICY_AUD = "policy-aud-123";
const CF_ACCESS_JWT_ASSERTION = "Cf-Access-Jwt-Assertion";

async function setup() {
  const jwtIssuer = await createMockJwtIssuer(TEAM_DOMAIN, POLICY_AUD);
  const cfAccess = createMockCloudflareAccess(jwtIssuer);
  const mockFetch = createMockFetch();
  const logger = createMockLogger();
  cfAccess.registerMocks(mockFetch, TEAM_DOMAIN);

  return { logger, jwtIssuer, cfAccess, sut: new CloudflareIdentityService(logger) };
}

function createContext(jwt: string | null, policyAud: string = POLICY_AUD) {
  const headers = jwt ? [[CF_ACCESS_JWT_ASSERTION, jwt]] : [];
  const request = new Request("https://example.com", { headers });
  return new Context<{
    Bindings: {
      POLICY_AUD: string;
      TEAM_DOMAIN: string;
    };
  }>(request, { env: { POLICY_AUD: policyAud, TEAM_DOMAIN } });
}

afterEach(() => {
  vi.resetAllMocks();
});

describe("CloudflareIdentityService.getSubject", () => {
  it("returns the subject when jwt is valid", async () => {
    const { sut, jwtIssuer } = await setup();
    const sub = "sub-123";
    const jwt = await jwtIssuer.signToken({ sub });
    const context = createContext(jwt);

    const result = await unwrap(sut.getSubject(context));

    expect(result).toBe(sub);
  });

  it("returns err when jwt not included in request header", async () => {
    const { sut } = await setup();
    const context = createContext(null);
    const result = await sut.getSubject(context);

    expect(result.isErr).toBe(true);
  });

  it("returns err and logs when audience does not match expected", async () => {
    const { sut, logger, jwtIssuer } = await setup();
    const sub = "sub-123";
    const jwt = await jwtIssuer.signToken({ sub });
    const context = createContext(jwt, "imposter-aud");

    const result = await sut.getSubject(context);

    expect(result.isErr).toBe(true);
    expect(logger.calls[0]).toEqual({
      context: {
        error: 'unexpected "aud" claim value',
      },
      level: "warn",
      message: "JWT verification failure",
    });
  });
});

describe("CloudflareIdentityService.retrieveIdentity", () => {
  it("returns identity from access based on sub", async () => {
    const { sut, jwtIssuer, cfAccess } = await setup();
    const sub = "sub-123";
    const identity = { email: "test@example.com", name: "User Name" };

    cfAccess.setupIdentity(sub, identity);
    const jwt = await jwtIssuer.signToken({ sub });
    const context = createContext(jwt);

    const result = await unwrap(sut.retrieveIdentity(context));
    expect(result).toEqual(identity);
  });

  it("returns err when sub is not provided", async () => {
    const { sut, cfAccess } = await setup();
    const sub = "sub-123";
    const identity = { email: "test@example.com", name: "User Name" };

    cfAccess.setupIdentity(sub, identity);
    const context = createContext(null);

    const result = await sut.retrieveIdentity(context);
    expect(result.isErr).toBe(true);
  });

  it("returns err and logs when identity does not exist for sub", async () => {
    const { sut, logger, jwtIssuer } = await setup();
    const sub = "sub-123";

    const jwt = await jwtIssuer.signToken({ sub });
    const context = createContext(jwt);

    const result = await sut.retrieveIdentity(context);
    expect(result.isErr).toBe(true);
    expect(logger.calls[0]?.message).toEqual("Cloudflare identity endpoint error response");
  });
});
