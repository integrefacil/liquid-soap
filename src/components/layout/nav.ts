import { Calculator, Droplets, Tags, type LucideIcon } from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Produção", icon: Calculator, end: true },
  { to: "/diluicao", label: "Diluição e sal", icon: Droplets },
  { to: "/precos", label: "Preços dos insumos", icon: Tags },
];

export const ROUTE_TITLES: Record<string, string> = {
  "/": "Produção",
  "/diluicao": "Diluição e sal",
  "/precos": "Preços dos insumos",
};

export function routeTitle(pathname: string): string {
  return ROUTE_TITLES[pathname] ?? "Calculadora";
}
