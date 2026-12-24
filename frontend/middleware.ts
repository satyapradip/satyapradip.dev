import { withAuth } from "next-auth/middleware";
// Dashboard and API handlers also verify owner identity on the server.
export default withAuth({
  pages: { signIn: "/admin/login" },
  cookies:
    process.env.VERCEL_ENV === "production"
      ? { sessionToken: { name: "__Secure-next-auth.session-token" } }
      : undefined,
});
export const config = { matcher: ["/admin/dashboard/:path*"] };
