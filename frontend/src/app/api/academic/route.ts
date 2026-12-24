import { published } from "@/lib/portfolio";
export const dynamic = "force-dynamic";
export async function GET() {
  const [education, certifications] = await Promise.all([
    published("education"),
    published("certifications"),
  ]);
  return Response.json(
    { success: true, education, certifications },
    { headers: { "Cache-Control": "no-store" } },
  );
}
