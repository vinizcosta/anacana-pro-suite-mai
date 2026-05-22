import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useMemo } from "react";
import {
  TrendingUp, DollarSign, Package, Users, AlertTriangle,
  ShoppingBag, Truck, Target, Trophy,
} from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";
import { useStore, formatBRL } from "@/lib/store";

export const Route = createFileRoute("/_app/dashboard")({
  component: Dashboard,
});

function Dashboard() {
  const { sales, products, customers, supplierPurchases, finance, settings } = useStore();

  const stats = useMemo(() => {
    const today = new Date().toDateString();
    const month = new Date().getMonth();
    const year = new Date().getFullYear();
    const todaySales = sales.filter((s) => new Date(s.date).toDateString() === today);
    const monthSales = sales.filter((s) => {
      const d = new Date(s.date);
      return d.getMonth() === month && d.getFullYear() === year;
    });
    const totalRevenue = sales.reduce((a, s) => a + s.total, 0);
    const totalCost = sales.reduce(
      (a, s) =>
        a +
        s.items.reduce((acc, i) => {
          const p = products.find((x) => x.id === i.productId);
          return acc + (p?.costPrice ?? 0) * i.qty;
        }, 0),
      0
    );
    const profit = totalRevenue - totalCost;
    const expenses = finance.filter((f) => f.type === "saida").reduce((a, f) => a + f.amount, 0);
    const stockTotal = products.reduce((a, p) => a + p.stock, 0);
    const lowStock = products.filter((p) => p.stock <= p.lowStockAlert).length;
    const supplierInvested = supplierPurchases.reduce((a, p) => a + p.amount, 0);

    // chart data: last 7 days
    const daily = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dayKey = d.toDateString();
      const total = sales
        .filter((s) => new Date(s.date).toDateString() === dayKey)
        .reduce((a, s) => a + s.total, 0);
      return { day: d.toLocaleDateString("pt-BR", { weekday: "short" }), vendas: total };
    });

    // top products
    const productCount: Record<string, number> = {};
    sales.forEach((s) => s.items.forEach((i) => { productCount[i.name] = (productCount[i.name] ?? 0) + i.qty; }));
    const topProducts = Object.entries(productCount)
      .map(([name, qty]) => ({ name, qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    return {
      today: todaySales.reduce((a, s) => a + s.total, 0),
      month: monthSales.reduce((a, s) => a + s.total, 0),
      profit, expenses, stockTotal, lowStock, supplierInvested,
      daily, topProducts,
      goalPct: settings.monthlyGoal > 0 ? Math.min(100, (monthSales.reduce((a, s) => a + s.total, 0) / settings.monthlyGoal) * 100) : 0,
    };
  }, [sales, products, customers, supplierPurchases, finance, settings]);

  const cards = [
    { label: "Vendas do Dia", value: formatBRL(stats.today), icon: TrendingUp, color: "from-emerald-500/20 to-emerald-500/5" },
    { label: "Vendas do Mês", value: formatBRL(stats.month), icon: DollarSign, color: "from-gold/20 to-gold/5" },
    { label: "Lucro Total", value: formatBRL(stats.profit), icon: Trophy, color: "from-amber-500/20 to-amber-500/5" },
    { label: "Produtos em Estoque", value: stats.stockTotal.toString(), icon: Package, color: "from-blue-500/20 to-blue-500/5" },
    { label: "Estoque Baixo", value: stats.lowStock.toString(), icon: AlertTriangle, color: "from-red-500/20 to-red-500/5" },
    { label: "Clientes", value: customers.length.toString(), icon: Users, color: "from-purple-500/20 to-purple-500/5" },
    { label: "Investido Fornecedores", value: formatBRL(stats.supplierInvested), icon: Truck, color: "from-cyan-500/20 to-cyan-500/5" },
    { label: "Gastos Totais", value: formatBRL(stats.expenses), icon: ShoppingBag, color: "from-pink-500/20 to-pink-500/5" },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Visão geral da {settings.storeName}</p>
      </motion.div>

      {/* Goal */}
      <motion.div
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-border bg-card p-5 shadow-elegant"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-gold" />
            <h3 className="font-semibold">Meta Mensal</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            {formatBRL(stats.month)} / {formatBRL(settings.monthlyGoal)}
          </p>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${stats.goalPct}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="h-full bg-gradient-gold"
          />
        </div>
        <p className="mt-2 text-right text-xs text-muted-foreground">{stats.goalPct.toFixed(1)}% atingido</p>
      </motion.div>

      {/* Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {cards.map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className={`relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br ${c.color} bg-card p-5 transition hover:border-gold/40 hover:shadow-gold`}
          >
            <c.icon className="absolute right-3 top-3 h-5 w-5 text-gold/60" />
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{c.label}</p>
            <p className="mt-2 font-display text-2xl font-bold">{c.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-semibold mb-4">Vendas — Últimos 7 dias</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.daily}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.78 0.16 85)" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="oklch(0.78 0.16 85)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.5 0 0 / 0.15)" />
                <XAxis dataKey="day" stroke="currentColor" fontSize={11} />
                <YAxis stroke="currentColor" fontSize={11} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                <Area type="monotone" dataKey="vendas" stroke="oklch(0.78 0.16 85)" strokeWidth={2} fill="url(#g1)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-semibold mb-4">Top 5 Produtos</h3>
          <div className="h-64">
            {stats.topProducts.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                Sem vendas registradas
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.topProducts}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.5 0 0 / 0.15)" />
                  <XAxis dataKey="name" stroke="currentColor" fontSize={11} />
                  <YAxis stroke="currentColor" fontSize={11} />
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                  <Bar dataKey="qty" fill="oklch(0.78 0.16 85)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Last sales */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <h3 className="font-semibold mb-4">Últimas Vendas</h3>
        {sales.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma venda ainda. Registre sua primeira venda!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground">
                <tr><th className="pb-3">Cliente</th><th className="pb-3">Itens</th><th className="pb-3">Pagamento</th><th className="pb-3 text-right">Total</th></tr>
              </thead>
              <tbody>
                {sales.slice(0, 5).map((s) => (
                  <tr key={s.id} className="border-t border-border">
                    <td className="py-3">{s.customerName}</td>
                    <td className="py-3">{s.items.reduce((a, i) => a + i.qty, 0)}</td>
                    <td className="py-3 capitalize">{s.paymentMethod}</td>
                    <td className="py-3 text-right font-semibold text-gold">{formatBRL(s.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
