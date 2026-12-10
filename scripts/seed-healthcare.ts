import { ingestDocument } from "../lib/knowledge/store";
import { HEALTHCARE_SAMPLE_DOCS } from "../lib/verticals/healthcare";

async function main() {
  const organizationId = process.env.ORGANIZATION_ID;
  if (!organizationId) {
    console.error("Set ORGANIZATION_ID");
    process.exit(1);
  }
  for (const doc of HEALTHCARE_SAMPLE_DOCS) {
    const created = await ingestDocument({
      organizationId,
      title: doc.title,
      content: doc.content,
      source: doc.source,
    });
    console.log("Ingested:", created.id, doc.title);
  }
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
