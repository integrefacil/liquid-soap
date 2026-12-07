import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface AppShellProps {
  sidebar: ReactNode;
  header: ReactNode;
  children: ReactNode;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AppShell({
  sidebar,
  header,
  children,
  mobileOpen,
  onCloseMobile,
}: AppShellProps) {
  return (
    <div className="flex min-h-dvh bg-sidebar">
      {mobileOpen ? (
        <Button
          aria-label="Fechar menu"
          onPress={onCloseMobile}
          className="fixed inset-0 z-30 h-auto w-auto rounded-none bg-black/40 backdrop-blur-[1px] md:hidden"
        />
      ) : null}
      {sidebar}
      <div className="flex min-w-0 flex-1 flex-col md:m-2 md:ml-0 md:rounded-2xl md:border md:bg-background md:shadow-sm">
        {header}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-4 md:px-6 md:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
