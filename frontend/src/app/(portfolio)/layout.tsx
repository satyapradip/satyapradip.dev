import type { ReactNode } from "react";
import { Shell } from "@/components/signal/Shell";
export default function PortfolioLayout({ children }: { children: ReactNode }) {
  return <Shell>{children}</Shell>;
}
