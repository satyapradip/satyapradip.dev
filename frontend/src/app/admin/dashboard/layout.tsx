import { redirect } from "next/navigation";
import { isOwner } from "@/lib/owner";
import { Navigation } from "@/components/admin/Navigation";
import type { ReactNode } from "react";
export default async function Dashboard({ children }: { children: ReactNode }) {
  if (!(await isOwner())) redirect("/admin/login");
  return (
    <div className="desk">
      <Navigation />
      <main>{children}</main>
    </div>
  );
}
