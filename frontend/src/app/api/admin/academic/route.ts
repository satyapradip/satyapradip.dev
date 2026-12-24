import { adminSection } from "@/lib/section-api";
import { problem } from "@/lib/owner";
function section(req: Request) {
  const key = new URL(req.url).searchParams.get("section");
  return key === "education" || key === "certifications"
    ? adminSection(key)
    : null;
}
export async function GET(req: Request) {
  return section(req)?.GET() ?? problem("Choose education or certifications.");
}
export async function PUT(req: Request) {
  return (
    section(req)?.PUT(req) ?? problem("Choose education or certifications.")
  );
}
