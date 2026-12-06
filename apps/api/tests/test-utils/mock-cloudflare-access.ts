import { decodeJwt } from "jose";
import type { MockJwtIssuer } from "./mock-jwt-issuer";

export interface MockCloudflareAccess {
  readonly reset: () => void;
  readonly setupIdentity: (sub: string, identity: CloudflareAccessIdentity) => void;
  readonly certs: (request: Request) => Response;
  readonly getIdentity: (request: Request) => Response;
}

export function createMockCloudflareAccess(tokenIssuer: MockJwtIssuer): MockCloudflareAccess {
  const identities = new Map<string, CloudflareAccessIdentity>();

  return {
    reset: () => {
      identities.clear();
    },
    setupIdentity: (sub, identity) => identities.set(sub, identity),
    certs: () => {
      return Response.json(tokenIssuer.jwks);
    },
    getIdentity: (request) => {
      const subject = subjectFromCookie(new Headers(request.headers).get("Cookie"));
      const res = identities.get(subject);
      if (res) return Response.json(res);
      return Response.error();
    },
  };
}

function subjectFromCookie(cookie: string | null): string {
  const match = /CF_Authorization=([^;]+)/.exec(cookie ?? "");
  const token = match?.[1];
  if (token === undefined) return "";
  return decodeJwt(token).sub ?? "";
}
