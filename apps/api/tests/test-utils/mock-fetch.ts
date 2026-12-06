import { vi } from "vitest";

type MockCallback = (request: Request) => Response | Promise<Response>;

export interface MockFetch {
  readonly register: (url: string, callback: MockCallback) => void;
  readonly fetch: typeof fetch;
  get requests(): Request[];
}

export function createMockFetch(): MockFetch {
  const mocks = new Map<string, MockCallback>();
  const requests: Request[] = [];

  const mockFetch = {
    register(url: string, callback: MockCallback) {
      mocks.set(url, callback);
    },
    fetch(input: string | Request | URL, init?: RequestInit): Promise<Response> {
      const request = new Request(input, init);
      requests.push(request);
      const mock = mocks.get(request.url);
      if (!mock) throw new Error(`No fetch mock registered for url ${request.url}`);

      const res = mock(request);
      if (res instanceof Promise) return res;
      else return Promise.resolve(res);
    },
    get requests() {
      return requests;
    },
  };

  vi.spyOn(globalThis, "fetch").mockImplementation(mockFetch.fetch.bind(mockFetch));
  return mockFetch;
}
