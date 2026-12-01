import { createAppBase, createAppRoutes, cacheApp } from "./app";
import { createDevMiddleware } from "./middleware/dev";
import users from "./dev-users.json";

function getApp(env: Cloudflare.Env) {
  return cacheApp(env, (container) =>
    createAppBase(container)
      .use(createDevMiddleware({ users, ...container }))
      .route("/", createAppRoutes(container)),
  );
}

export default {
  async fetch(
    request: Request,
    env: Cloudflare.Env,
    executionCtx: ExecutionContext,
  ): Promise<Response> {
    return getApp(env).fetch(request, env, executionCtx);
  },
};
