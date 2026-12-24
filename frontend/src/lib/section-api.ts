import { published, snapshot, publish } from "./portfolio";
import { problem, requireOwner } from "./owner";
import type { Section } from "./sections";
import { personalData } from "@/constants/personal";
export const noStore = { "Cache-Control": "no-store" };
export function publicSection(key: Section) {
  return async () => {
    const items = await published(key);
    const content =
      key === "profile"
        ? {
            profile: {
              ...items[0],
              email: personalData.contact.email,
              phone: personalData.contact.phone,
            },
          }
        : {
            [key === "skills"
              ? "skillCategories"
              : key === "experience"
                ? "experiences"
                : key]: items,
          };
    return Response.json({ success: true, ...content }, { headers: noStore });
  };
}
export function adminSection(key: Section) {
  return {
    async GET() {
      const denied = await requireOwner();
      if (denied) return denied;
      try {
        return Response.json(
          { success: true, ...(await snapshot(key)) },
          { headers: noStore },
        );
      } catch {
        return problem("Could not load the saved section. Please retry.", 503);
      }
    },
    async PUT(req: Request) {
      const denied = await requireOwner(req);
      if (denied) return denied;
      const body = await req.json().catch(() => null);
      if (!Number.isSafeInteger(body?.revision) || body.revision < 0)
        return problem("Missing publication revision.");
      try {
        const result = await publish(key, body.revision, body.items);
        if (result.error) return problem(result.error, result.status);
        return Response.json(
          { success: true, ...result },
          { headers: noStore },
        );
      } catch {
        return problem(
          "Could not save. Your changes are still in the editor.",
          503,
        );
      }
    },
  };
}
