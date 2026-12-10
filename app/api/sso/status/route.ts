import { ssoStatus } from "@/lib/auth/sso";

export const runtime = "nodejs";

export async function GET() {
  return Response.json(ssoStatus());
}
