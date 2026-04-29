import type { ReactNode } from "react";
import { TopNav } from "@/components/top-nav";
import { ToastProvider } from "@/components/toast";

export default function AppLayout({
  children,
}: {
  children: ReactNode;
}): React.JSX.Element {
  return (
    <ToastProvider>
      <TopNav />
      {children}
    </ToastProvider>
  );
}
