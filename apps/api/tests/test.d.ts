declare namespace Cloudflare {
  interface Env {
    POLICY_AUD: string;
    TEAM_DOMAIN: string;
  }
}

declare namespace NodeJS {
  interface ProcessEnv {
    VITE_HARNESS_MODE?: "node" | "worker";
  }
}

declare const __PACKAGE_ROOT__: string;
