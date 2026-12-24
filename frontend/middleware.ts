import { withAuth } from "next-auth/middleware";
// Dashboard and API handlers also verify owner identity on the server.
export default withAuth({ pages: { signIn: "/admin/login" } });
export const config = { matcher: ["/admin/dashboard/:path*"] };
