import { Hono } from "hono";
import { describe, expect, it, vi } from "vitest";
import { createDevMiddleware } from "@/middleware/dev";
import { createRequestContextMiddleware, requestContext } from "@/middleware/request-context";
import { UserService } from "@/users/user.service";
import type { User } from "@/users/user.types";
import { createMockLogger } from "../test-utils/mock-logger";
import {
  createFakeGroupRepository,
  createFakeUserRepository,
} from "../test-utils/mock-repositories";
import { CurrentUser } from "@/identity/current-user";

const users = {
  alice: {
    name: "Alice Example",
    email: "alice@example.com",
  },
  bob: {
    name: "Bob Example",
    email: "bob@example.com",
  },
};

function devEnv(devUser: string): Cloudflare.DevEnv {
  return { DEV_USER: devUser } as unknown as Cloudflare.DevEnv;
}

function setup() {
  const userRepo = createFakeUserRepository();
  const groupRepo = createFakeGroupRepository();
  const currentUser = new CurrentUser(requestContext);
  const userService = new UserService(userRepo, groupRepo, currentUser);
  const logger = createMockLogger();

  const app = new Hono<{ Bindings: Cloudflare.DevEnv }>()
    .use("*", createRequestContextMiddleware())
    .use(
      "*",
      createDevMiddleware({
        requestContext,
        userService,
        logger,
        users,
      }),
    )
    .get("/me", (c) => c.json({ user: requestContext()?.user ?? null }));

  return {
    users: userRepo,
    groups: groupRepo,
    logger,
    userService,
    request: (requestEnv: Cloudflare.DevEnv = devEnv("alice")) =>
      app.request("/me", {}, requestEnv),
  };
}

describe("devMiddleware", () => {
  it("onboards the dev users and attaches the DEV_USER to the request context", async () => {
    const { request, users, logger } = setup();

    const response = await request();

    expect(response.status).toBe(200);
    const body = await response.json<{ user: User | null }>();
    expect(body.user).toMatchObject({
      subject: "alice",
      email: "alice@example.com",
      firstName: "Alice",
      lastName: "Example",
    });
    expect(users.records.map((user) => user.subject).sort()).toEqual(["alice", "bob"]);
    expect(logger.calls).toHaveLength(0);
  });

  it("logs an error and continues when onboarding a dev user fails", async () => {
    const { request, logger, userService } = setup();
    vi.spyOn(userService, "onboardUser").mockRejectedValueOnce(new Error("alice boom"));

    const response = await request(devEnv("bob"));

    expect(response.status).toBe(200);
    const body = await response.json<{ user: User | null }>();
    expect(body.user?.subject).toBe("bob");
    expect(logger.calls).toEqual([{ level: "error", message: "alice boom", context: {} }]);
  });
});
