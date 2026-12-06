import { describe, expect, it, vi } from "vitest";
import { unwrap, unwrapError } from "../test-utils/unwrap";
import { CloudflareIdentityService } from "@/identity/cloudflare-identity.service";
import { createMockCloudflareAccess } from "../test-utils/mock-cloudflare-access";
import { createMockFetch } from "../test-utils/mock-fetch";
import { createMockLogger, type MockLogger } from "../test-utils/mock-logger";
import { createMockJwtIssuer } from "../test-utils/mock-jwt-issuer";

const TEAM_DOMAIN = "https://team.example.test";
const POLICY_AUD = "policy-aud-123";
const env = { TEAM_DOMAIN, POLICY_AUD };

async function setup() {
  const mockFetch = createMockFetch();
  const issuer = await createMockJwtIssuer(TEAM_DOMAIN, POLICY_AUD);
  const access = createMockCloudflareAccess(issuer);
  const certsFn = vi.fn(access.certs);
  const getIdentityFn = vi.fn(access.getIdentity);
  mockFetch.register(`${TEAM_DOMAIN}/cdn-cgi/access/certs`, certsFn);
  mockFetch.register(`${TEAM_DOMAIN}/cdn-cgi/access/get-identity`, getIdentityFn);
  const logger: MockLogger = createMockLogger();
  const identity = new CloudflareIdentityService(logger);

  return {
    issuer,
    access,
    certsFn,
    getIdentityFn,
    identity,
    mockFetch,
    logger,
  };
}

describe("CloudflareIdentityService.getIdentity", () => {
  it("returns the identity payload from the Access API", async () => {
    const { issuer, access, identity, getIdentityFn } = await setup();

    const sub = "user";
    const token = await issuer.signToken({ sub });
    access.setupIdentity(sub, { email: "jane@example.com", name: "Jane Doe" });
    const result = unwrap(await identity.getIdentity(token, env));

    expect(result).toEqual({ email: "jane@example.com", name: "Jane Doe" });
    expect(getIdentityFn).toHaveBeenCalledOnce();
  });

  it("keeps a payload with only optional fields", async () => {
    const { issuer, access, identity } = await setup();

    const sub = "user";
    const token = await issuer.signToken({ sub });
    access.setupIdentity(sub, {});
    const result = unwrap(await identity.getIdentity(token, env));
    expect(result).toEqual({});
  });

  it("returns err when the identity endpoint cannot find the specified token", async () => {
    const { identity } = await setup();

    const result = await identity.getIdentity("unknown-token", env);
    expect(result.isErr).toBe(true);
  });

  it("logs an error when the identity endpoint returns invalid JSON", async () => {
    const { identity, mockFetch, logger } = await setup();
    mockFetch.register(`${TEAM_DOMAIN}/cdn-cgi/access/get-identity`, () => new Response("nope"));

    const result = await identity.getIdentity("some-token", env);
    expect(result.isErr).toBe(true);
    expect(logger.calls).toEqual([
      expect.objectContaining({
        level: "error",
        message: "Cloudflare identity endpoint failure",
      }),
    ]);
  });

  it("logs an error when the identity endpoint fetch fails", async () => {
    const { identity, mockFetch, logger } = await setup();
    mockFetch.register(`${TEAM_DOMAIN}/cdn-cgi/access/get-identity`, () => {
      throw new TypeError("fetch failed");
    });

    const result = await identity.getIdentity("some-token", env);
    expect(result.isErr).toBe(true);
    expect(logger.calls).toEqual([
      expect.objectContaining({
        level: "error",
        message: "Cloudflare identity endpoint failure",
        context: { error: "fetch failed" },
      }),
    ]);
  });

  it("logs when the identity endpoint returns a non-ok response", async () => {
    const { identity, mockFetch, logger } = await setup();
    mockFetch.register(
      `${TEAM_DOMAIN}/cdn-cgi/access/get-identity`,
      () => new Response("not found", { status: 404 }),
    );

    const result = await identity.getIdentity("some-token", env);
    expect(result.isErr).toBe(true);
    expect(logger.calls).toEqual([
      expect.objectContaining({
        level: "error",
        message: "Cloudflare identity endpoint error response",
      }),
    ]);
  });
});

describe("CloudflareIdentityService.jwtVerify", () => {
  it("verifies a token issued by the team domain", async () => {
    const { issuer, identity } = await setup();

    const sub = "user";
    const token = await issuer.signToken({ sub });
    const payload = unwrap(await identity.jwtVerify(token, env));

    expect(payload.sub).toBe(sub);
    expect(payload.iss).toBe(TEAM_DOMAIN);
    expect(payload.aud).toBe(POLICY_AUD);
  });

  it("verifies subsequent tokens without refetching the JWKS", async () => {
    const { issuer, identity, certsFn } = await setup();

    const token = await issuer.signToken({ sub: "test" });
    await identity.jwtVerify(token, env);
    await identity.jwtVerify(token, env);

    expect(certsFn).toHaveBeenCalledOnce();
  });

  it("rejects a token with the wrong audience", async () => {
    const { issuer, identity } = await setup();

    const token = await issuer.signToken({ sub: "test", aud: "other-aud" });

    expect((await identity.jwtVerify(token, env)).isErr).toBe(true);
  });

  it("rejects a token with the wrong issuer", async () => {
    const { issuer, identity } = await setup();

    const token = await issuer.signToken({ sub: "test", iss: "http://malicious-issuer.com" });

    expect((await identity.jwtVerify(token, env)).isErr).toBe(true);
  });

  it("rejects an expired token", async () => {
    const { issuer, identity } = await setup();

    const token = await issuer.signToken({
      sub: "user-1",
      exp: Math.floor(Temporal.Now.instant().epochMilliseconds / 1000) - 60,
    });

    expect((await identity.jwtVerify(token, env)).isErr).toBe(true);
  });

  it("rejects a malformed token", async () => {
    const { identity } = await setup();

    expect((await identity.jwtVerify("not-a-jwt", env)).isErr).toBe(true);
  });

  it("rejects a token signed with a key that is not in the JWKS", async () => {
    const { identity } = await setup();

    const rogueIssuer = await createMockJwtIssuer(TEAM_DOMAIN, POLICY_AUD);
    const token = await rogueIssuer.signToken({ sub: "user-1" });

    expect((await identity.jwtVerify(token, env)).isErr).toBe(true);
  });

  it("logs a warning when verification fails", async () => {
    const { identity, logger } = await setup();

    unwrapError(await identity.jwtVerify("not-a-jwt", env));

    expect(logger.calls).toHaveLength(1);
    expect(logger.calls[0]?.level).toBe("warn");
    expect(logger.calls[0]?.message).toBe("JWT verification failure");
    expect(logger.calls[0]?.context["error"]).toBeTypeOf("string");
  });

  it("does not log when verification succeeds", async () => {
    const { issuer, identity, logger } = await setup();

    const token = await issuer.signToken({ sub: "user-1" });
    unwrap(await identity.jwtVerify(token, env));

    expect(logger.calls).toHaveLength(0);
  });
});
