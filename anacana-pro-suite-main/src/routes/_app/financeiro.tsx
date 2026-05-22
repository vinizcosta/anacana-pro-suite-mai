import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, X, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { toast } from "sonner";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { useStore, formatBRL } from "@/lib/store";
import { PageHeader, Input, Textarea, Button, Card, Field, EmptyState, Select, confirmDelete } from "@/components/ui-kit";

export const Route = createFileRoute("/_app/financeiro")({
  component: FinancePage,
});

function FinancePage() {
  const { finance, addFinance, deleteFinance, updateFinance, sales, products } = useStore();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | "entrada" | "saida" | "pendente">("all");
  const [form, setForm] = useState({
    type: "entrada" as "entrada" | "saida",
    category: "", description: "", amount: 0,
    date: new Date().toISOString().slice(0, 10),
    status: "pago" as "pago" | "pendente",
  });

  const totals = useMemo(() => {
    const entradas = finance.filter((f) => f.type === "entrada" && f.status === "pago").reduce((a, f) => a + f.amount, 0);
    const saidas = finance.filter((f) => f.type === "saida" && f.status === "pago").reduce((a, f) => a + f.amount, 0);
    const pagar = finance.filter((f) => f.type === "saida" && f.status === "pendente").reduce((a, f) => a + f.amount, 0);
    const receber = finance.filter((f) => f.type === "entrada" && f.status === "pendente").reduce((a, f) => a + f.amount, 0);
    // Custo real dos produtos vendidos (CMV)
    const custoProdutos = sales.reduce(
      (a, s) => a + s.items.reduce((acc, i) => {
        const p = products.find((x) => x.id === i.productId);
        return acc + (p?.costPrice ?? 0) * i.qty;
      }, 0),
      0
    );
    // Receita vinda das vendas
    const receitaVendas = sales.reduce((a, s) => a + s.total, 0);
    // Lucro real = (receita das vendas - custo dos produtos vendidos) - outras saídas (não-venda)
    const outrasSaidas = Math.max(0, saidas - 0); // saídas já não incluem o custo (custo só existe ao vender)
    const lucro = receitaVendas - custoProdutos - outrasSaidas;
    return { entradas, saidas, lucro, pagar, receber, custoProdutos, receitaVendas };
  }, [finance, sales, products]);

  const pieData = [
    { name: "Receita", value: totals.receitaVendas, color: "oklch(0.65 0.17 150)" },
    { name: "Custo Produtos", value: totals.custoProdutos, color: "oklch(0.6 0.18 50)" },
    { name: "Outras Saídas", value: totals.saidas, color: "oklch(0.58 0.22 27)" },
  ];

  const filtered = finance.filter((f) => filter === "all" || (filter === "pendente" ? f.status === "pendente" : f.type === filter));

  const save = () => {
    if (!form.description || form.amount <= 0) return toast.error("Preencha tudo");
    addFinance(form); setOpen(false); toast.success("Lançamento criado");
    setForm({ ...form, description: "", amount: 0, category: "" });
  };

  const exportCSV = () => {
    const rows = [["Tipo", "Categoria", "Descrição", "Valor", "Status", "Data"]];
    finance.forEach((f) => rows.push([f.type, f.category, f.description, f.amount.toString(), f.status, f.date]));
    const csv = rows.map((r) => r.join(";")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "financeiro.csv"; a.click();
    toast.success("Exportado");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Financeiro" subtitle="Fluxo de caixa completo" action={
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportCSV}>Exportar CSV</Button>
          <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" />Novo Lançamento</Button>
        </div>
      } />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <Card><div className="flex items-center gap-2 text-success"><TrendingUp className="h-4 w-4" /><span className="text-xs uppercase">Entradas</span></div><p className="mt-2 font-display text-2xl font-bold">{formatBRL(totals.entradas)}</p></Card>
        <Card><div className="flex items-center gap-2 text-destructive"><TrendingDown className="h-4 w-4" /><span className="text-xs uppercase">Saídas</span></div><p className="mt-2 font-display text-2xl font-bold">{formatBRL(totals.saidas)}</p></Card>
        <Card><div className="flex items-center gap-2 text-muted-foreground"><TrendingDown className="h-4 w-4" /><span className="text-xs uppercase">Custo Produtos</span></div><p className="mt-2 font-display text-2xl font-bold">{formatBRL(totals.custoProdutos)}</p><p className="text-[10px] text-muted-foreground">CMV - vendidos</p></Card>
        <Card><div className="flex items-center gap-2 text-gold"><Wallet className="h-4 w-4" /><span className="text-xs uppercase">Lucro Real</span></div><p className="mt-2 font-display text-2xl font-bold text-gold">{formatBRL(totals.lucro)}</p><p className="text-[10px] text-muted-foreground">Venda - custo - despesas</p></Card>
        <Card><div className="flex items-center gap-2 text-warning"><span className="text-xs uppercase">Pendências</span></div><p className="mt-2 text-sm">A pagar: <strong>{formatBRL(totals.pagar)}</strong></p><p className="text-sm">A receber: <strong>{formatBRL(totals.receber)}</strong></p></Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 font-semibold">Distribuição</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" cx="50%" cy="50%" outerRadius={80} label>
                  {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)" }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <h3 className="mb-4 font-semibold">Resumo Rápido</h3>
          <div className="space-y-2 text-sm">
            <p>Total de lançamentos: <strong>{finance.length}</strong></p>
            <p>Receita de vendas: <strong>{formatBRL(totals.receitaVendas)}</strong></p>
            <p>Margem de lucro: <strong className="text-gold">{totals.receitaVendas > 0 ? ((totals.lucro / totals.receitaVendas) * 100).toFixed(1) : 0}%</strong></p>
            <p>Saldo atual: <strong>{formatBRL(totals.lucro)}</strong></p>
          </div>
        </Card>
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap gap-2">
          {(["all", "entrada", "saida", "pendente"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`rounded-full px-3 py-1 text-xs font-semibold uppercase transition ${filter === f ? "bg-gradient-gold text-gold-foreground" : "border border-border hover:border-gold"}`}>{f}</button>
          ))}
        </div>
        {filtered.length === 0 ? <EmptyState title="Sem lançamentos" /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground"><tr><th className="pb-3">Data</th><th className="pb-3">Tipo</th><th className="pb-3">Categoria</th><th className="pb-3">Descrição</th><th className="pb-3">Status</th><th className="pb-3 text-right">Valor</th><th></th></tr></thead>
              <tbody>
                {filtered.map((f) => (
                  <tr key={f.id} className="border-t border-border">
                    <td className="py-3 text-muted-foreground">{new Date(f.date).toLocaleDateString("pt-BR")}</td>
                    <td className="py-3"><span className={`rounded px-2 py-0.5 text-xs ${f.type === "entrada" ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>{f.type}</span></td>
                    <td className="py-3">{f.category}</td>
                    <td className="py-3">{f.description}</td>
                    <td className="py-3">
                      <button onClick={() => updateFinance(f.id, { status: f.status === "pago" ? "pendente" : "pago" })}
                        className={`rounded px-2 py-0.5 text-xs ${f.status === "pago" ? "bg-success/15 text-success" : "bg-warning/15 text-warning"}`}>{f.status}</button>
                    </td>
                    <td className="py-3 text-right font-semibold">{formatBRL(f.amount)}</td>
                    <td className="py-3 text-right"><button onClick={() => { if (confirmDelete()) deleteFinance(f.id); }} className="text-destructive"><Trash2 className="h-4 w-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setOpen(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-2xl border border-border bg-card p-6 shadow-elegant">
              <div className="mb-4 flex justify-between"><h2 className="font-display text-2xl font-bold">Novo Lançamento</h2><button onClick={() => setOpen(false)}><X className="h-5 w-5" /></button></div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Tipo"><Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as any })}><option value="entrada">Entrada</option><option value="saida">Saída</option></Select></Field>
                <Field label="Status"><Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as any })}><option value="pago">Pago</option><option value="pendente">Pendente</option></Select></Field>
                <Field label="Categoria"><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></Field>
                <Field label="Data"><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
                <Field label="Valor"><Input type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: +e.target.value })} /></Field>
                <div className="sm:col-span-2"><Field label="Descrição"><Textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field></div>
              </div>
              <div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button><Button onClick={save}>Salvar</Button></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
