import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { Share } from "lucide-react";
import { AppHeader } from "@/components/layout/app-header";
import { AppShell } from "@/components/layout/app-shell";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { routeTitle } from "@/components/layout/nav";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useInstallPrompt } from "@/hooks/use-install-prompt";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { useTheme } from "@/hooks/use-theme";
import {
  loadSidebarCollapsed,
  refreshStores,
  saveSidebarCollapsed,
} from "@/lib/store";
import { CalculatorView } from "@/views/calculator-view";
import { DilutionView } from "@/views/dilution-view";
import { PricesView } from "@/views/prices-view";

export default function App() {
  const location = useLocation();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const online = useOnlineStatus();
  const { dark, toggle: toggleTheme } = useTheme();
  const { canInstall, install, showIosHint } = useInstallPrompt();

  const [collapsed, setCollapsed] = useState(loadSidebarCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);

  const title = routeTitle(location.pathname);
  const sidebarLabel = isDesktop
    ? collapsed
      ? "Expandir menu"
      : "Recolher menu"
    : "Abrir menu";

  useEffect(() => {
    document.title = `${title} — Sabão Líquido`;
    window.scrollTo({ top: 0, behavior: "auto" });
    setMobileOpen(false);
  }, [location.pathname, title]);

  useEffect(() => {
    window.addEventListener("focus", refreshStores);
    window.addEventListener("storage", refreshStores);
    return () => {
      window.removeEventListener("focus", refreshStores);
      window.removeEventListener("storage", refreshStores);
    };
  }, []);

  function toggleSidebar() {
    if (isDesktop) {
      setCollapsed((current) => {
        const next = !current;
        saveSidebarCollapsed(next);
        return next;
      });
      return;
    }
    setMobileOpen((current) => !current);
  }

  return (
    <AppShell
      mobileOpen={mobileOpen}
      onCloseMobile={() => setMobileOpen(false)}
      sidebar={
        <AppSidebar
          collapsed={collapsed}
          isDesktop={isDesktop}
          mobileOpen={mobileOpen}
          online={online}
          canInstall={canInstall}
          onCloseMobile={() => setMobileOpen(false)}
          onInstall={install}
        />
      }
      header={
        <AppHeader
          title={title}
          dark={dark}
          canInstall={canInstall}
          sidebarLabel={sidebarLabel}
          onToggleSidebar={toggleSidebar}
          onToggleTheme={toggleTheme}
          onInstall={install}
        />
      }
    >
      {showIosHint ? (
        <Alert variant="info" className="mb-5">
          <Share />
          <AlertTitle>Instalar no iPhone ou iPad</AlertTitle>
          <AlertDescription>
            Toque em <strong>Compartilhar</strong> e escolha{" "}
            <strong>Adicionar à Tela de Início</strong>.
          </AlertDescription>
        </Alert>
      ) : null}

      <Routes>
        <Route path="/" element={<CalculatorView />} />
        <Route path="/diluicao" element={<DilutionView />} />
        <Route path="/precos" element={<PricesView />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}
