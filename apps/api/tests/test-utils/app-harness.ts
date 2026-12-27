import { afterAll, afterEach, beforeAll, beforeEach, vi } from "vitest";
import path from "path";
import { createMockCloudflareAccess, type MockCloudflareAccess } from "./mock-cloudflare-access";
import { createMockFetch } from "./mock-fetch";
import { clearD1, createMockD1 } from "./mock-d1";
import { createMockJwtIssuer, type MockJwtIssuer } from "./mock-jwt-issuer";

const TEAM_DOMAIN = "https://mcdnld.cloudflareaccess.com";
const POLICY_AUD = "policy-aud-123";
const BASE_URL = "http://finap.mcdnld.cc";

interface Fetcher {
  get: (path: string) => Promise<Response>;
  query: (path: string, body?: unknown) => Promise<Response>;
  post: (path: string, body?: unknown) => Promise<Response>;
  put: (path: string, body?: unknown) => Promise<Response>;
  delete: (path: string) => Promise<Response>;
}

class AppFetcher implements Fetcher {
  constructor(
    private readonly fetchHandler: typeof fetch,
    private readonly token?: string,
  ) {}

  get = (path: string) => this.fetch(path, "GET");
  post = (path: string, body: unknown) => this.fetch(path, "POST", body);
  query = (path: string, body: unknown) => this.fetch(path, "QUERY", body);
  put = (path: string, body: unknown) => this.fetch(path, "PUT", body);
  delete = (path: string) => this.fetch(path, "DELETE");
  auth = (token: string): Fetcher => new AppFetcher(this.fetchHandler, token);

  private fetch(path: string, method: string, body?: unknown): Promise<Response> {
    const headers: [string, string][] = [];
    if (this.token !== undefined) headers.push(["Cf-Access-Jwt-Assertion", this.token]);
    if (body !== undefined) headers.push(["Content-Type", "application/json"]);

    return this.fetchHandler(`${BASE_URL}${path}`, {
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
  let server: {
    fetch: typeof fetch;
    close: () => Promise<void>;
  };
  let env: WorkerBindings;

  const app = new AppFetcher((...data) => server.fetch(...data));
  const { register } = createIdentityRegistry();

  beforeAll(async () => {
    const { createTestHarness } = await import("wrangler");
    const testHarness = createTestHarness({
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

    server = testHarness as unknown as typeof server;

    await testHarness.listen();
    const worker = testHarness.getWorker<WorkerBindings>();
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
  let fetchHandler: typeof fetch;

  const app = new AppFetcher((...data) => fetchHandler(...data));
  const { register } = createIdentityRegistry();

  beforeAll(async () => {
    D1 = await createMockD1();
    const nodeApp = (await import("@/index")).default;
    fetchHandler = async (...data) =>
      nodeApp.fetch(new Request(...data), {
        D1,
        LOG_LEVEL: "debug",
        POLICY_AUD,
        TEAM_DOMAIN,
      });
  });

  return {
    app,
    register,
  };
}
