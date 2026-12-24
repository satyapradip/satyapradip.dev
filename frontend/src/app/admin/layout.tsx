import type { ReactNode } from "react";
import "./admin.css";
export const metadata = {
  title: "Portfolio admin",
  robots: { index: false, follow: false },
};
export default function Admin({ children }: { children: ReactNode }) {
  return <div className="studio">{children}</div>;
}
