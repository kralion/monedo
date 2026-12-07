import { Link, useRouterState } from "@tanstack/react-router";
import { Home, BarChart, Plus, Wallet } from "@keyline-icons/react";
import { cn } from "@/lib/utils";
import { GlassButton } from "@/components/liquid-glass";
import logo from "@/assets/logo.png";

const Tabs = [
  { name: "index", title: "Dashboard", href: "/", icon: Home },
  {
    name: "statistics",
    title: "Estadísticas",
    href: "/statistics",
    icon: BarChart,
  },
  {
    name: "debts",
    title: "Deudas",
    href: "/debts",
    icon: Wallet,
  },
];

export function Sidebar() {
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;

  return (
    <>
      {/* Desktop sidebar - hidden on mobile */}
      <aside className="hidden md:flex w-[260px] shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground sticky top-0 h-screen flex-col">
        <div className="p-4 flex items-center gap-2">
          <img src={logo} alt="Monedo" className="size-12" />
          <span className="text-xl font-bold">Monedo</span>
        </div>
        <nav className="flex flex-col gap-1 p-2">
          {Tabs.map((tab) => {
            const isActive =
              pathname === tab.href ||
              (tab.href !== "/" && pathname.startsWith(tab.href));
            const Icon = tab.icon;
            return (
              <Link
                key={tab.name}
                to={tab.href}
                preload={tab.href === "/statistics" ? false : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-4 py-2.5 transition-colors",
                  isActive ? "bg-sidebar-accent" : "hover:bg-sidebar-accent/60",
                )}
              >
                <Icon
                  className={cn(
                    "w-5 h-5",
                    isActive
                      ? "text-sidebar-foreground"
                      : "text-sidebar-foreground/70",
                  )}
                />
                <span
                  className={cn(
                    "text-base",
                    isActive
                      ? "font-semibold text-sidebar-foreground"
                      : "text-sidebar-foreground/70",
                  )}
                >
                  {tab.title}
                </span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* FAB - Add transaction */}
      <GlassButton
        asChild
        size="xl"
        material="tinted"
        aria-label="Agregar transacción"
        className="fixed right-4 bottom-20 md:right-8 md:bottom-32 z-40 size-16 !px-0 rounded-full bg-primary text-primary-foreground"
      >
        <Link to="/add-transaction" search={{ id: undefined }}>
          <Plus />
        </Link>
      </GlassButton>
    </>
  );
}
