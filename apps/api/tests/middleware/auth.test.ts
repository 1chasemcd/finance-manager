import type { IdentityService } from "@/identity/identity.service";
import { err, ok } from "@finapp/result";
import { Hono } from "hono";
import { describe, expect, it, vi } from "vitest";
import {
  createMockGlobalUserRepository,
  createMockGroupRepository,
} from "../test-utils/mock-repositories";
import { createCurrentUserService, type CurrentUserService } from "@/identity/current-user.service";
import { GlobalUserService } from "@/user/global-user.service";
import { authMiddleware } from "@/middleware/auth";

type GetSubjectResult = Awaited<ReturnType<IdentityService["getSubject"]>>;
type RetrieveIdentityResult = Awaited<ReturnType<IdentityService["retrieveIdentity"]>>;

interface AppType {
  Variables: {
    globalUserService: () => GlobalUserService;
    currentUserService: () => CurrentUserService;
    identityService: () => IdentityService;
  };
}

const userOnboardData = { email: "user@example.com", name: "User Name" };

function setup(
  getSubjectResult: () => GetSubjectResult,
  retrieveIdentityResult: () => RetrieveIdentityResult,
) {
  const groups = createMockGroupRepository();

  const users = createMockGlobalUserRepository();
  const globalUserService = new GlobalUserService(groups, users);
  const currentUserService = createCurrentUserService();

  const identityService: IdentityService = {
    getSubject: () => Promise.resolve(getSubjectResult()),
    retrieveIdentity: () => Promise.resolve(retrieveIdentityResult()),
  };
  const app = new Hono<AppType>()
    .use(async (c, next) => {
      c.set("globalUserService", () => globalUserService);
      c.set("currentUserService", () => currentUserService);
      c.set("identityService", () => identityService);

      await next();
    })
    .use(authMiddleware)
    .get("/", (c) => c.json("success", 200));

  return {
    app,
    users,
    currentUserService,
  };
}

describe("authMiddleware", () => {
  it("onboards user with new subject", async () => {
    const subject = () => ok("sub-123");
    const identity = () => ok(userOnboardData);
    const { app, users } = setup(subject, identity);

    await app.request("/");
    expect(users.records[0]).toEqual({
      email: "user@example.com",
      firstName: "User",
      lastName: "Name",
      subject: "sub-123",
      groupId: 0,
      id: 0,
    });
  });

  it("sets current user", async () => {
    const subject = () => ok("sub-123");
    const identity = () => ok(userOnboardData);
    const { app, currentUserService } = setup(subject, identity);

    await app.request("/");
    expect(currentUserService.require()).toEqual({
      email: "user@example.com",
      firstName: "User",
      lastName: "Name",
      subject: "sub-123",
      groupId: 0,
      id: 0,
    });
  });

  it("only calls retrieveIdentity once", async () => {
    const subject = () => ok("sub-123");
    const identity = vi.fn(() => ok(userOnboardData));
    const { app } = setup(subject, identity);

    await app.request("/");
    await app.request("/");
    expect(identity).toHaveBeenCalledTimes(1);
  });

  it("returns 401 when subject is not included in request", async () => {
    const subject = () => err();
    const identity = () => ok(userOnboardData);
    const { app } = setup(subject, identity);

    const response = await app.request("/");
    expect(response.status).toBe(401);
  });

  it("returns 502 when failure occurs in idp", async () => {
    const subject = () => ok("sub-123");
    const identity = () => err();
    const { app } = setup(subject, identity);

    const response = await app.request("/");
    expect(response.status).toBe(502);
  });

  it("returns 409 when idp does not include email", async () => {
    const subject = () => ok("sub-123");
    const identity = () => ok({ name: "User Name" });
    const { app } = setup(subject, identity);

    const response = await app.request("/");
    expect(response.status).toBe(409);
  });
});
