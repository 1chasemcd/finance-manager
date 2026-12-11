import { describe, expect, it } from "vitest";
import { errorHandler } from "@/middleware/error-handler";
import { createMockLogger } from "../test-utils/mock-logger";
import router from "@/core/router";

function setup() {
  const logger = createMockLogger();
  const app = router()
    .use((c, next) => {
      c.set("logger", () => logger);
      return next();
    })
    .onError(errorHandler);

  return { logger, app };
}

describe("createErrorHandler", () => {
  it("logs the unhandled exception and responds with a 500", async () => {
    const { logger, app } = setup();
    app.get("/boom", () => {
      throw new Error("kaboom");
    });
    const response = await app.request("/boom");

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      detail: "An unexpected problem occurred while processing your request.",
      title: "Internal Server Error",
      type: "urn:err:server-error",
    });
    expect(logger.calls).toHaveLength(1);
    expect(logger.calls[0]).toMatchObject({
      level: "error",
      message: "Unhandled API exception",
      context: { error: "kaboom" },
    });
    expect(logger.calls[0]?.context["stack"]).toContain("Error: kaboom");
  });

  it("logs errors thrown from middleware", async () => {
    const { logger, app } = setup();
    app.use("*", () => {
      throw new Error("middleware exploded");
    });

    const response = await app.request("/any");

    expect(response.status).toBe(500);
    expect(logger.calls[0]).toMatchObject({
      level: "error",
      message: "Unhandled API exception",
      context: { error: "middleware exploded" },
    });
  });
});
