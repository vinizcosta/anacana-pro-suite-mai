import { createFileRoute, redirect, Outlet, Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import {
  LayoutDashboard, Package, Boxes, ShoppingCart, Users, Truck,
  Wallet, FileBarChart, ScrollText, Settings, LogOut, Menu, X,
  Sparkles, Moon, Sun, Bell, Tag,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app")({
  beforeLoad: () => {
    if (!useAuth.getState().isAuthenticated) {
      throw redirect({ to: "/login" });
    }
  },
  component: AppLayout,
});

const menu = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/produtos", label: "Cadastrar Produtos", icon: Package },
  { to: "/categorias", label: "Categorias", icon: Tag },
  { to: "/estoque", label: "Controle de Estoque", icon: Boxes },
  { to: "/vendas", label: "Registrar Vendas", icon: ShoppingCart },
  { to: "/clientes", label: "Clientes", icon: Users },
  { to: "/fornecedores", label: "Fornecedores", icon: Truck },
  { to: "/financeiro", label: "Financeiro", icon: Wallet },
  { to: "/relatorios", label: "Relatórios", icon: FileBarChart },
  { to: "/logs", label: "Logs do Sistema", icon: ScrollText },
  { to: "/configuracoes", label: "Configurações", icon: Settings },
] as const;

function AppLayout() {
  const navigate = useNavigate();
  const logout = useAuth((s) => s.logout);
  const theme = useAuth((s) => s.theme);
  const toggleTheme = useAuth((s) => s.toggleTheme);
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => setMobileOpen(false), [pathname]);

  const handleLogout = () => {
    logout();
    toast.success("Sessão encerrada");
    navigate({ to: "/login" });
  };

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      {/* Sidebar - desktop */}
      <aside className="hidden md:flex sticky top-0 h-screen w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
        <SidebarContent pathname={pathname} onLogout={handleLogout} />
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 md:hidden"
            />
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25 }}
              className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-sidebar text-sidebar-foreground md:hidden"
            >
              <SidebarContent pathname={pathname} onLogout={handleLogout} onClose={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/80 px-4 backdrop-blur-xl md:px-6">
          <button onClick={() => setMobileOpen(true)} className="md:hidden text-foreground">
            <Menu className="h-6 w-6" />
          </button>
          <div className="hidden md:block">
            <p className="text-xs text-muted-foreground">
              {time.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}
            </p>
            <p className="font-display text-lg font-semibold text-foreground">
              {time.toLocaleTimeString("pt-BR")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="rounded-lg border border-border p-2 hover:border-gold hover:text-gold transition">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button className="rounded-lg border border-border p-2 hover:border-gold hover:text-gold transition">
              <Bell className="h-4 w-4" />
            </button>
            <div className="hidden md:flex h-9 items-center gap-2 rounded-lg bg-gradient-gold px-3 text-sm font-semibold text-gold-foreground">
              <Sparkles className="h-4 w-4" />
              Admin
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function SidebarContent({
  pathname, onLogout, onClose,
}: { pathname: string; onLogout: () => void; onClose?: () => void }) {
  return (
    <>
      <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-gold">
            <Sparkles className="h-5 w-5 text-gold-foreground" />
          </div>
          <div>
            <p className="font-display text-base font-bold leading-none">Anacanesso</p>
            <p className="text-[10px] uppercase tracking-widest text-gold">Store</p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose}><X className="h-5 w-5" /></button>
        )}
      </div>
      <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-4">
        {menu.map((item) => {
          const active = pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`group relative mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-gradient-gold text-gold-foreground shadow-gold"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-border/40 hover:text-sidebar-foreground"
              }`}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-sidebar-border p-3">
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/70 transition hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-4 w-4" />
          Sair
        </button>
      </div>
    </>
  );
}
