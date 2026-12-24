import { prisma } from "@/lib/prisma";
import { requireOwner, problem } from "@/lib/owner";
export async function GET() {
  const denied = await requireOwner();
  if (denied) return denied;
  try {
    return Response.json(
      {
        success: true,
        messages: await prisma.message.findMany({
          orderBy: { createdAt: "desc" },
        }),
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return problem("Inbox unavailable.", 503);
  }
}
export async function PUT(req: Request) {
  const denied = await requireOwner(req);
  if (denied) return denied;
  const body = await req.json().catch(() => null);
  if (typeof body?.id !== "string" || typeof body.read !== "boolean")
    return problem("Invalid message.");
  try {
    await prisma.message.update({
      where: { id: body.id },
      data: { read: body.read },
    });
    return Response.json({ success: true });
  } catch {
    return problem("Could not update message.", 503);
  }
}
export async function DELETE(req: Request) {
  const denied = await requireOwner(req);
  if (denied) return denied;
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return problem("Missing message.");
  try {
    await prisma.message.delete({ where: { id } });
    return Response.json({ success: true });
  } catch {
    return problem("Could not delete message.", 503);
  }
}
