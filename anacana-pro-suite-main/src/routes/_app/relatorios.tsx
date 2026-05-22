import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Download, FileText } from "lucide-react";
import { toast } from "sonner";
import { useStore, formatBRL } from "@/lib/store";
import { PageHeader, Card, Input, Button, Field, Select } from "@/components/ui-kit";

export const Route = createFileRoute("/_app/relatorios")({
  component: ReportsPage,
});

type ReportType = "vendas" | "financeiro" | "estoque" | "clientes" | "fornecedores" | "lucro";

function ReportsPage() {
  const { sales, finance, products, customers, suppliers, supplierPurchases } = useStore();
  const [type, setType] = useState<ReportType>("vendas");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const filtered = useMemo(() => {
    const inRange = (d: string) => (!from || d >= from) && (!to || d <= to + "T23:59:59");
    if (type === "vendas") return sales.filter((s) => inRange(s.date));
    if (type === "financeiro") return finance.filter((f) => inRange(f.date));
    if (type === "fornecedores") return supplierPurchases.filter((p) => inRange(p.date));
    if (type === "estoque") return products;
    if (type === "clientes") return customers;
    if (type === "lucro") {
      const list = sales.filter((s) => inRange(s.date));
      return list.map((s) => {
        const cost = s.items.reduce((a, i) => a + ((products.find((p) => p.id === i.productId)?.costPrice ?? 0) * i.qty), 0);
        return { ...s, custo: cost, lucro: s.total - cost };
      });
    }
    return [];
  }, [type, from, to, sales, finance, products, customers, supplierPurchases]);

  const exportCSV = () => {
    if (filtered.length === 0) return toast.error("Sem dados");
    const headers = Object.keys(filtered[0] as object).filter((k) => k !== "items");
    const rows = [headers, ...(filtered as any[]).map((r) => headers.map((h) => {
      const v = r[h]; if (typeof v === "object") return JSON.stringify(v);
      return v?.toString() ?? "";
    }))];
    const csv = rows.map((r) => r.map((c) => `"${(c ?? "").toString().replace(/"/g, '""')}"`).join(";")).join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `relatorio-${type}.csv`; a.click();
    toast.success("Exportado");
  };

  const printReport = () => window.print();

  return (
    <div className="space-y-6">
      <PageHeader title="Relatórios" subtitle="Filtre, exporte e imprima" />

      <Card>
        <div className="grid gap-3 sm:grid-cols-4">
          <Field label="Tipo">
            <Select value={type} onChange={(e) => setType(e.target.value as ReportType)}>
              <option value="vendas">Vendas</option>
              <option value="financeiro">Financeiro</option>
              <option value="estoque">Estoque</option>
              <option value="clientes">Clientes</option>
              <option value="fornecedores">Fornecedores</option>
              <option value="lucro">Lucro</option>
            </Select>
          </Field>
          <Field label="De"><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
          <Field label="Até"><Input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></Field>
          <div className="flex items-end gap-2">
            <Button onClick={exportCSV}><Download className="h-4 w-4" />CSV</Button>
            <Button variant="outline" onClick={printReport}><FileText className="h-4 w-4" />PDF</Button>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="mb-4 font-display text-xl font-bold capitalize">Relatório de {type}</h3>
        <p className="mb-3 text-sm text-muted-foreground">{filtered.length} registros</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            {type === "vendas" && (
              <>
                <thead className="text-left text-xs uppercase text-muted-foreground"><tr><th className="pb-2">Data</th><th className="pb-2">Cliente</th><th className="pb-2">Pagamento</th><th className="pb-2 text-right">Total</th></tr></thead>
                <tbody>{(filtered as any[]).map((s) => <tr key={s.id} className="border-t border-border"><td className="py-2">{new Date(s.date).toLocaleDateString("pt-BR")}</td><td>{s.customerName}</td><td className="capitalize">{s.paymentMethod}</td><td className="text-right text-gold font-bold">{formatBRL(s.total)}</td></tr>)}</tbody>
              </>
            )}
            {type === "financeiro" && (
              <>
                <thead className="text-left text-xs uppercase text-muted-foreground"><tr><th>Data</th><th>Tipo</th><th>Descrição</th><th className="text-right">Valor</th></tr></thead>
                <tbody>{(filtered as any[]).map((f) => <tr key={f.id} className="border-t border-border"><td className="py-2">{new Date(f.date).toLocaleDateString("pt-BR")}</td><td>{f.type}</td><td>{f.description}</td><td className="text-right font-bold">{formatBRL(f.amount)}</td></tr>)}</tbody>
              </>
            )}
            {type === "estoque" && (
              <>
                <thead className="text-left text-xs uppercase text-muted-foreground"><tr><th>SKU</th><th>Produto</th><th>Estoque</th><th className="text-right">Valor</th></tr></thead>
                <tbody>{(filtered as any[]).map((p) => <tr key={p.id} className="border-t border-border"><td className="py-2">{p.sku}</td><td>{p.name}</td><td>{p.stock}</td><td className="text-right">{formatBRL(p.salePrice)}</td></tr>)}</tbody>
              </>
            )}
            {type === "clientes" && (
              <>
                <thead className="text-left text-xs uppercase text-muted-foreground"><tr><th>Nome</th><th>Telefone</th><th>Cidade</th></tr></thead>
                <tbody>{(filtered as any[]).map((c) => <tr key={c.id} className="border-t border-border"><td className="py-2">{c.name}</td><td>{c.phone}</td><td>{c.city}</td></tr>)}</tbody>
              </>
            )}
            {type === "fornecedores" && (
              <>
                <thead className="text-left text-xs uppercase text-muted-foreground"><tr><th>Data</th><th>Descrição</th><th className="text-right">Valor</th></tr></thead>
                <tbody>{(filtered as any[]).map((p) => <tr key={p.id} className="border-t border-border"><td className="py-2">{new Date(p.date).toLocaleDateString("pt-BR")}</td><td>{p.description}</td><td className="text-right font-bold">{formatBRL(p.amount)}</td></tr>)}</tbody>
              </>
            )}
            {type === "lucro" && (
              <>
                <thead className="text-left text-xs uppercase text-muted-foreground"><tr><th>Data</th><th>Cliente</th><th className="text-right">Venda</th><th className="text-right">Custo</th><th className="text-right">Lucro</th></tr></thead>
                <tbody>{(filtered as any[]).map((s) => <tr key={s.id} className="border-t border-border"><td className="py-2">{new Date(s.date).toLocaleDateString("pt-BR")}</td><td>{s.customerName}</td><td className="text-right">{formatBRL(s.total)}</td><td className="text-right text-destructive">{formatBRL(s.custo)}</td><td className="text-right font-bold text-gold">{formatBRL(s.lucro)}</td></tr>)}</tbody>
              </>
            )}
          </table>
        </div>
      </Card>
    </div>
  );
}
