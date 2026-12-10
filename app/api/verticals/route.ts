import { listVerticals } from "@/lib/verticals";

export const runtime = "nodejs";

export async function GET() {
  const items = listVerticals().map((v) => ({
    id: v.id,
    name: v.name,
    description: v.description,
    priority: v.priority,
    liability: v.liability,
    defaultTools: v.defaultTools,
    sampleDocCount: v.sampleDocuments.length,
  }));
  return Response.json({ verticals: items });
}
