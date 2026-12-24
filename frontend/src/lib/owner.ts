import { getServerSession } from "next-auth";
import { authOptions, ownerEmail } from "./auth";
export async function isOwner() {
  const email = ownerEmail();
  return (
    !!email &&
    !!process.env.ADMIN_PASSWORD &&
    !!process.env.NEXTAUTH_SECRET &&
    (await getServerSession(authOptions))?.user?.email === email
  );
}
export function problem(error: string, status = 400) {
  return Response.json(
    { success: false, error },
    { status, headers: { "Cache-Control": "private, no-store" } },
  );
}
export async function requireOwner(request?: Request) {
  if (!(await isOwner())) return problem("Sign in again to continue.", 401);
  if (request) {
    const origin = request.headers.get("origin");
    if (
      !origin ||
      !URL.canParse(origin) ||
      new URL(origin).host !== request.headers.get("host") ||
      request.headers.get("sec-fetch-site") === "cross-site"
    )
      return problem("Open the editor on this site to publish.", 403);
  }
}
