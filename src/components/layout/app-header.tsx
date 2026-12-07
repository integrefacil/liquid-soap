import { ChevronRight, Download, Moon, PanelLeft, Sun } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";

interface AppHeaderProps {
  title: string;
  dark: boolean;
  canInstall: boolean;
  sidebarLabel: string;
  onToggleSidebar: () => void;
  onToggleTheme: () => void;
  onInstall: () => void;
}

export function AppHeader({
  title,
  dark,
  canInstall,
  sidebarLabel,
  onToggleSidebar,
  onToggleTheme,
  onInstall,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur md:rounded-t-2xl">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <IconButton
          label={sidebarLabel}
          tooltip={sidebarLabel}
          variant="ghost"
          onClick={onToggleSidebar}
          className="-ml-1"
        >
          <PanelLeft className="size-4" />
        </IconButton>
        <span aria-hidden="true" className="h-4 w-px bg-border" />
        <nav aria-label="Trilha de navegação" className="flex min-w-0 items-center gap-1.5">
          <span className="hidden text-sm text-muted-foreground sm:inline">Painel</span>
          <ChevronRight className="hidden size-3.5 shrink-0 text-muted-foreground sm:block" />
          <h1 className="truncate text-base font-medium tracking-tight">{title}</h1>
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {canInstall ? (
          <IconButton
            label="Instalar app"
            tooltip="Instalar app"
            variant="outline"
            onClick={onInstall}
          >
            <Download className="size-4" />
          </IconButton>
        ) : null}
        <IconButton
          label={dark ? "Usar tema claro" : "Usar tema escuro"}
          tooltip={dark ? "Usar tema claro" : "Usar tema escuro"}
          variant="outline"
          onClick={onToggleTheme}
        >
          {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </IconButton>
      </div>
    </header>
  );
}
