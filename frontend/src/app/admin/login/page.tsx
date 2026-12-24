import { redirect } from "next/navigation";
import { isOwner } from "@/lib/owner";
import { Login } from "@/components/admin/Login";
export default async function LoginPage() {
  if (await isOwner()) redirect("/admin/dashboard");
  return <Login />;
}
