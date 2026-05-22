import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowDown, ArrowUp, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { PageHeader, Card, Input, Select, Button, Field, EmptyState } from "@/components/ui-kit";

export const Route = createFileRoute("/_app/estoque")({
  component: StockPage,
});

function StockPage() {
  const { products, stockMovements, updateProduct, addStockMovement } = useStore();
  const [productId, setProductId] = useState("");
  const [type, setType] = useState<"entrada" | "saida">("entrada");
  const [qty, setQty] = useState(1);
  const [reason, setReason] = useState("");

  const submit = () => {
    const p = products.find((x) => x.id === productId);
    if (!p) return toast.error("Selecione um produto");
    if (qty <= 0) return toast.error("Quantidade inválida");
    const newStock = type === "entrada" ? p.stock + qty : p.stock - qty;
    if (newStock < 0) return toast.error("Estoque insuficiente");
    updateProduct(p.id, { stock: newStock });
    addStockMovement({ productId: p.id, productName: p.name, type, qty, reason: reason || (type === "entrada" ? "Reposição" : "Saída manual"), user: "admin" });
    toast.success("Movimentação registrada");
    setQty(1); setReason("");
  };

  const lowStock = products.filter((p) => p.stock <= p.lowStockAlert);

  return (
    <div className="space-y-6">
      <PageHeader title="Controle de Estoque" subtitle="Entradas, saídas e histórico" />

      {lowStock.length > 0 && (
        <Card className="border-destructive/40 bg-destructive/5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <div>
              <p className="font-semibold text-destructive">{lowStock.length} produto(s) com estoque baixo</p>
              <p className="text-sm text-muted-foreground">{lowStock.map((p) => `${p.name} (${p.stock})`).join(", ")}</p>
            </div>
          </div>
        </Card>
      )}

      <Card>
        <h3 className="mb-4 font-semibold">Nova Movimentação</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="Produto">
            <Select value={productId} onChange={(e) => setProductId(e.target.value)}>
              <option value="">Selecione</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.stock})</option>)}
            </Select>
          </Field>
          <Field label="Tipo">
            <Select value={type} onChange={(e) => setType(e.target.value as "entrada" | "saida")}>
              <option value="entrada">Entrada</option>
              <option value="saida">Saída</option>
            </Select>
          </Field>
          <Field label="Quantidade"><Input type="number" value={qty} onChange={(e) => setQty(+e.target.value)} /></Field>
          <Field label="Motivo"><Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="opcional" /></Field>
          <div className="flex items-end"><Button onClick={submit} className="w-full">Registrar</Button></div>
        </div>
      </Card>

      <Card>
        <h3 className="mb-4 font-semibold">Histórico</h3>
        {stockMovements.length === 0 ? (
          <EmptyState title="Sem movimentações ainda" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground">
                <tr><th className="pb-3">Produto</th><th className="pb-3">Tipo</th><th className="pb-3">Qtd</th><th className="pb-3">Motivo</th><th className="pb-3">Usuário</th><th className="pb-3">Data</th></tr>
              </thead>
              <tbody>
                {stockMovements.map((m) => (
                  <tr key={m.id} className="border-t border-border">
                    <td className="py-3">{m.productName}</td>
                    <td className="py-3">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ${m.type === "entrada" ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>
                        {m.type === "entrada" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}{m.type}
                      </span>
                    </td>
                    <td className="py-3">{m.qty}</td>
                    <td className="py-3 text-muted-foreground">{m.reason}</td>
                    <td className="py-3">{m.user}</td>
                    <td className="py-3 text-muted-foreground">{new Date(m.date).toLocaleString("pt-BR")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
