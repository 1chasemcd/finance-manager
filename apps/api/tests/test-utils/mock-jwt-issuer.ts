import { exportJWK, generateKeyPair, SignJWT, type JWK } from "jose";

interface TestJwtClaims {
  readonly sub: string;
  readonly aud?: string;
  readonly iss?: string;
  readonly exp?: number;
  readonly [claim: string]: unknown;
}

export interface MockJwtIssuer {
  readonly jwks: { keys: JWK[] };
  signToken(claims: TestJwtClaims): Promise<string>;
}

export async function createMockJwtIssuer(
  issuer: string,
  audience: string,
): Promise<MockJwtIssuer> {
  const { publicKey, privateKey } = await generateKeyPair("RS256", { extractable: true });
  const publicJwk = await exportJWK(publicKey);
  const kid = "test-signing-key";

  return {
    jwks: { keys: [{ ...publicJwk, kid, alg: "RS256", use: "sig" }] },
    signToken(claims): Promise<string> {
      const { exp, iss, aud, ...rest } = claims;
      return new SignJWT(rest)
        .setProtectedHeader({ alg: "RS256", kid })
        .setIssuer(iss ?? issuer)
        .setAudience(aud ?? audience)
        .setIssuedAt()
        .setExpirationTime(exp ?? "10m")
        .sign(privateKey);
    },
  };
}
