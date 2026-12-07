import { NavLink } from "react-router";
import { Download, Droplets, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { NAV_ITEMS } from "./nav";

interface AppSidebarProps {
  collapsed: boolean;
  isDesktop: boolean;
  mobileOpen: boolean;
  online: boolean;
  canInstall: boolean;
  onCloseMobile: () => void;
  onInstall: () => void;
}

export function AppSidebar({
  collapsed,
  isDesktop,
  mobileOpen,
  online,
  canInstall,
  onCloseMobile,
  onInstall,
}: AppSidebarProps) {
  const compact = collapsed && isDesktop;
  const hiddenOnMobile = !isDesktop && !mobileOpen;

  return (
    <aside
      id="sidebar"
      aria-label="Navegação principal"
      aria-hidden={hiddenOnMobile}
      inert={hiddenOnMobile}
      className={cn(
        "fixed inset-y-0 left-0 z-40 flex h-dvh w-72 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width,transform] duration-200 md:sticky md:top-0 md:z-30 md:translate-x-0 md:border-r-0",
        mobileOpen ? "translate-x-0" : "-translate-x-full",
        compact ? "md:w-14" : "md:w-72",
      )}
    >
      <div className="flex h-12 items-center gap-2 px-2">
        <NavLink
          to="/"
          end
          onClick={onCloseMobile}
          title={compact ? "Sabão Líquido" : undefined}
          className={cn(
            "flex min-w-0 flex-1 items-center gap-2 rounded-xl p-1.5 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring/40",
            compact && "md:justify-center",
          )}
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground shadow-xs">
            <Droplets className="size-4" />
          </span>
          <span
            className={cn(
              "truncate text-base font-semibold tracking-tight",
              compact && "md:hidden",
            )}
          >
            Sabão Líquido
          </span>
        </NavLink>

        {!isDesktop ? (
          <IconButton
            label="Fechar menu"
            variant="ghost"
            onClick={onCloseMobile}
            className="shrink-0"
          >
            <X className="size-4" />
          </IconButton>
        ) : null}
      </div>

      <nav
        aria-label="Aplicação"
        className="scrollbar-thin flex flex-1 flex-col gap-2 overflow-y-auto p-2"
      >
        <div className="grid gap-1">
          <p
            className={cn(
              "flex h-8 items-center px-3 text-xs font-medium text-sidebar-foreground/70",
              compact && "md:hidden",
            )}
          >
            Painel
          </p>
          <ul className="grid gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={onCloseMobile}
                  title={compact ? item.label : undefined}
                  className={({ isActive }) =>
                    cn(
                      "flex h-9 items-center gap-2 overflow-hidden rounded-xl px-3 text-sm text-sidebar-foreground outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring/40",
                      isActive &&
                        "bg-sidebar-accent font-medium text-sidebar-accent-foreground",
                      compact && "md:justify-center md:px-2",
                    )
                  }
                >
                  <item.icon className="size-4 shrink-0" />
                  <span className={cn("truncate", compact && "md:hidden")}>
                    {item.label}
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        {canInstall ? (
          <div className="mt-auto grid gap-1">
            <div className="mx-2 my-1 h-px bg-sidebar-border" role="separator" />
            <p
              className={cn(
                "flex h-8 items-center px-3 text-xs font-medium text-sidebar-foreground/70",
                compact && "md:hidden",
              )}
            >
              Sistema
            </p>
            <ul className="grid gap-1">
              <li>
                <Button
                  variant="ghost"
                  onClick={onInstall}
                  className={cn(
                    "h-9 w-full justify-start gap-2 rounded-xl px-3 font-normal text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    compact && "md:justify-center md:px-2",
                  )}
                >
                  <Download className="size-4 shrink-0" />
                  <span className={cn("truncate", compact && "md:hidden")}>
                    Instalar app
                  </span>
                </Button>
              </li>
            </ul>
          </div>
        ) : null}
      </nav>

      <div className="flex items-center justify-between gap-2 border-t border-sidebar-border p-3">
        <span className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
          <span
            aria-hidden="true"
            className={cn(
              "size-2 shrink-0 rounded-full",
              online ? "bg-emerald-500" : "bg-amber-500",
            )}
          />
          <span className={cn("truncate", compact && "md:hidden")}>
            {online ? "Online" : "Offline"}
          </span>
        </span>
        <span
          className={cn(
            "text-[11px] text-muted-foreground",
            compact && "md:hidden",
          )}
        >
          v2.0
        </span>
      </div>
    </aside>
  );
}
