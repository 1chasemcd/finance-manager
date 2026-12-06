import { createMockCloudflareAccess, type MockCloudflareAccess } from "./mock-cloudflare-access";
import { createMockFetch } from "./mock-fetch";
import { afterAll, afterEach, beforeAll, beforeEach, vi } from "vitest";
import { createTestHarness } from "wrangler";
import path from "path";
import { clearD1, createMockD1 } from "./mock-d1";
import { createMockJwtIssuer, type MockJwtIssuer } from "./mock-jwt-issuer";
import index from "@/index";

const TEAM_DOMAIN = "https://mcdnld.cloudflareaccess.com";
const POLICY_AUD = "policy-aud-123";
const BASE_URL = "http://finap.mcdnld.cc";

interface Server {
  fetch: typeof fetch;
}

interface Fetcher {
  get: (path: string) => Promise<Response>;
  post: (path: string, body?: unknown) => Promise<Response>;
  put: (path: string, body?: unknown) => Promise<Response>;
  delete: (path: string) => Promise<Response>;
}

class AppFetcher implements Fetcher {
  constructor(
    private readonly server: Server,
    private readonly token?: string,
  ) {}

  get = (path: string) => this.fetch(path, "GET");
  post = (path: string, body: unknown) => this.fetch(path, "POST", body);
  put = (path: string, body: unknown) => this.fetch(path, "PUT", body);
  delete = (path: string) => this.fetch(path, "DELETE");
  auth = (token: string): Fetcher => new AppFetcher(this.server, token);

  private fetch(path: string, method: string, body?: unknown): Promise<Response> {
    const headers: [string, string][] = [];
    if (this.token !== undefined) headers.push(["Cf-Access-Jwt-Assertion", this.token]);
    if (body !== undefined) headers.push(["Content-Type", "application/json"]);

    return this.server.fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  }
}

export interface AppHarness {
  app: Fetcher & { auth: (token: string) => Fetcher };
  register: (identity: CloudflareAccessIdentity) => Promise<string>;
}

export function createAppHarness(): AppHarness {
  switch (process.env.VITE_HARNESS_MODE) {
    case "node":
      return createNodeHarness();
    case "worker":
    default:
      return createWorkerHarness();
  }
}

function createIdentityRegistry() {
  let access: MockCloudflareAccess;
  let issuer: MockJwtIssuer;

  beforeAll(async () => (issuer = await createMockJwtIssuer(TEAM_DOMAIN, POLICY_AUD)));

  beforeEach(() => {
    const mockFetch = createMockFetch();
    access = createMockCloudflareAccess(issuer);
    access.registerMocks(mockFetch, TEAM_DOMAIN);
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  return {
    register: async (identity: CloudflareAccessIdentity): Promise<string> => {
      const sub = crypto.randomUUID();
      const token = await issuer.signToken({ sub });
      access.setupIdentity(sub, identity);
      return token;
    },
  };
}

function createWorkerHarness(): AppHarness {
  const server = createTestHarness({
    workers: [
      {
        configPath: path.join(__PACKAGE_ROOT__, "wrangler.jsonc"),
        env: "prod",
        vars: {
          TEAM_DOMAIN,
          POLICY_AUD,
        },
      },
    ],
  });

  const app = new AppFetcher(server as unknown as Server);
  const { register } = createIdentityRegistry();
  let env: WorkerBindings;

  beforeAll(async () => {
    await server.listen();
    const worker = server.getWorker<WorkerBindings>();
    await worker.applyD1Migrations("D1");
    env = await worker.getEnv();
  });

  afterEach(async () => {
    await clearD1(env.D1);
  });

  afterAll(async () => {
    await server.close();
  });

  return {
    app,
    register,
  };
}

function createNodeHarness(): AppHarness {
  let D1: D1Database;

  const server: Server = {
    fetch: async (input, init) => {
      return index.fetch(new Request(input, init), {
        D1,
        LOG_LEVEL: "debug",
        POLICY_AUD,
        TEAM_DOMAIN,
      });
    },
  };

  const app = new AppFetcher(server);
  const { register } = createIdentityRegistry();

  beforeAll(async () => {
    D1 = await createMockD1();
  });

  afterEach(async () => {
    await clearD1(D1);
  });

  return {
    app,
    register,
  };
}
