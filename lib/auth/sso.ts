export type SsoConfig = {
  enabled: boolean;
  provider: "saml" | "oidc" | null;
  entryPoint?: string;
  issuer?: string;
  cert?: string;
  clientId?: string;
  clientSecret?: string;
};

export function getSsoConfig(): SsoConfig {
  const provider = process.env.SSO_PROVIDER as "saml" | "oidc" | undefined;
  const enabled = Boolean(provider && process.env.SSO_ENTRY_POINT);
  return {
    enabled,
    provider: provider || null,
    entryPoint: process.env.SSO_ENTRY_POINT,
    issuer: process.env.SSO_ISSUER,
    cert: process.env.SSO_CERT,
    clientId: process.env.SSO_CLIENT_ID,
    clientSecret: process.env.SSO_CLIENT_SECRET,
  };
}

export function mapIdpGroupsToRole(
  groups: string[] = []
): "owner" | "admin" | "member" {
  const lower = groups.map((g) => g.toLowerCase());
  if (lower.some((g) => g.includes("owner") || g.includes("superadmin"))) {
    return "owner";
  }
  if (lower.some((g) => g.includes("admin"))) {
    return "admin";
  }
  return "member";
}

export function ssoStatus() {
  const cfg = getSsoConfig();
  return {
    configured: cfg.enabled,
    provider: cfg.provider,
    message: cfg.enabled
      ? "SSO env detected — complete IdP mapping in private deploy"
      : "SSO not configured (set SSO_PROVIDER + SSO_ENTRY_POINT)",
  };
}
