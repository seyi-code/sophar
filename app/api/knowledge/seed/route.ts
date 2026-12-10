import { NextRequest } from "next/server";
import { auth } from "@/lib/auth/better-auth";
import { getVertical } from "@/lib/verticals";
import { ingestDocument } from "@/lib/knowledge/store";
import { assertWithinLimits, recordUsage } from "@/lib/billing/usage";
import { writeAuditLog } from "@/lib/billing/audit";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    const body = await req.json();
    const organizationId = String(body.organizationId || "");
    const verticalId = String(body.vertical || "enterprise");

    if (!organizationId) {
      return Response.json({ error: "organizationId required" }, { status: 400 });
    }

    const vertical = getVertical(verticalId);
    const samples = vertical.sampleDocuments || [];
    if (!samples.length) {
      return Response.json(
        { error: `No sample docs for vertical "${vertical.id}"` },
        { status: 400 }
      );
    }

    const created: Array<{ id: string; title: string }> = [];
    for (const doc of samples) {
      const limitError = await assertWithinLimits(organizationId, "document_ingest");
      if (limitError) {
        return Response.json(
          { error: limitError, seeded: created, partial: true },
          { status: 402 }
        );
      }

      const row = await ingestDocument({
        organizationId,
        title: doc.title,
        content: doc.content,
        source: doc.source || `sample:${vertical.id}`,
        mimeType: "text/plain",
        metadata: { seeded: true, vertical: vertical.id },
      });

      await recordUsage({
        organizationId,
        userId: session?.user?.id,
        kind: "document_ingest",
        metadata: { title: doc.title, seeded: true },
      });

      created.push({ id: row.id, title: doc.title });
    }

    await writeAuditLog({
      organizationId,
      userId: session?.user?.id,
      action: "knowledge.seed_vertical",
      metadata: { vertical: vertical.id, count: created.length },
    });

    return Response.json({ ok: true, vertical: vertical.id, seeded: created });
  } catch (err) {
    console.error("[knowledge/seed]", err);
    return Response.json(
      { error: err instanceof Error ? err.message : "Seed failed" },
      { status: 500 }
    );
  }
}
