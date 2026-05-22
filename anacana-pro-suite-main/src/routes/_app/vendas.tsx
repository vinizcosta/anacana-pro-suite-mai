import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Trash2, Receipt } from "lucide-react";
import { toast } from "sonner";
import { useStore, formatBRL, type SaleItem } from "@/lib/store";
import { PageHeader, Card, Input, Select, Button, Field, Textarea, EmptyState } from "@/components/ui-kit";

export const Route = createFileRoute("/_app/vendas")({
  component: SalesPage,
});

function SalesPage() {
  const { products, customers, sales, registerSale } = useStore();
  const [customerId, setCustomerId] = useState("");
  const [customerName, setCustomerName] = useState("Consumidor Final");
  const [items, setItems] = useState<SaleItem[]>([]);
  const [productId, setProductId] = useState("");
  const [qty, setQty] = useState(1);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<"pix" | "dinheiro" | "cartao" | "parcelado">("pix");
  const [installments, setInstallments] = useState(2);
  const [notes, setNotes] = useState("");
  const [lastReceipt, setLastReceipt] = useState<string | null>(null);

  const addItem = () => {
    const p = products.find((x) => x.id === productId);
    if (!p) return toast.error("Selecione um produto");
    if (qty > p.stock) return toast.error("Estoque insuficiente");
    setItems([...items, { productId: p.id, name: p.name, qty, price: p.salePrice }]);
    setProductId(""); setQty(1);
  };

  const subtotal = items.reduce((a, i) => a + i.price * i.qty, 0);
  const total = Math.max(0, subtotal - discount);

  const finish = () => {
    if (items.length === 0) return toast.error("Adicione produtos");
    const sale = registerSale({
      customerId: customerId || undefined,
      customerName: customerId ? customers.find((c) => c.id === customerId)?.name ?? customerName : customerName,
      items, subtotal, discount, total, paymentMethod,
      installments: paymentMethod === "parcelado" ? installments : undefined,
      notes,
    });
    toast.success("Venda registrada!");
    setLastReceipt(sale.id);
    setItems([]); setDiscount(0); setNotes(""); setCustomerId(""); setCustomerName("Consumidor Final");
  };

  const lastSale = sales.find((s) => s.id === lastReceipt);

  return (
    <div className="space-y-6">
      <PageHeader title="Registrar Vendas" subtitle="PDV rápido e organizado" />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 space-y-4">
          <h3 className="font-semibold">Nova Venda</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Cliente">
              <Select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                <option value="">Consumidor Final</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </Field>
            <Field label="Forma de Pagamento">
              <Select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as any)}>
                <option value="pix">Pix</option>
                <option value="dinheiro">Dinheiro</option>
                <option value="cartao">Cartão</option>
                <option value="parcelado">Parcelado</option>
              </Select>
            </Field>
            {paymentMethod === "parcelado" && (
              <Field label="Parcelas"><Input type="number" min={2} value={installments} onChange={(e) => setInstallments(+e.target.value)} /></Field>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_120px_auto]">
            <Field label="Produto">
              <Select value={productId} onChange={(e) => setProductId(e.target.value)}>
                <option value="">Selecione</option>
                {products.filter((p) => p.stock > 0).map((p) => <option key={p.id} value={p.id}>{p.name} — {formatBRL(p.salePrice)} ({p.stock})</option>)}
              </Select>
            </Field>
            <Field label="Qtd"><Input type="number" min={1} value={qty} onChange={(e) => setQty(+e.target.value)} /></Field>
            <div className="flex items-end"><Button onClick={addItem}><Plus className="h-4 w-4" />Adicionar</Button></div>
          </div>

          {items.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                  <tr><th className="p-2">Produto</th><th className="p-2">Qtd</th><th className="p-2">Preço</th><th className="p-2 text-right">Subtotal</th><th></th></tr>
                </thead>
                <tbody>
                  {items.map((i, idx) => (
                    <tr key={idx} className="border-t border-border">
                      <td className="p-2">{i.name}</td>
                      <td className="p-2">{i.qty}</td>
                      <td className="p-2">{formatBRL(i.price)}</td>
                      <td className="p-2 text-right font-semibold">{formatBRL(i.price * i.qty)}</td>
                      <td className="p-2 text-right">
                        <button onClick={() => setItems(items.filter((_, k) => k !== idx))} className="text-destructive hover:opacity-70"><Trash2 className="h-4 w-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <Field label="Observações"><Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
        </Card>

        <Card className="h-fit space-y-3">
          <h3 className="font-semibold">Resumo</h3>
          <div className="flex justify-between text-sm"><span>Subtotal</span><span>{formatBRL(subtotal)}</span></div>
          <Field label="Desconto"><Input type="number" step="0.01" value={discount} onChange={(e) => setDiscount(+e.target.value)} /></Field>
          <div className="flex justify-between border-t border-border pt-3 text-lg font-bold">
            <span>Total</span><span className="text-gold">{formatBRL(total)}</span>
          </div>
          <Button onClick={finish} className="w-full"><Receipt className="h-4 w-4" />Finalizar Venda</Button>
        </Card>
      </div>

      {lastSale && (
        <Card className="border-gold/40">
          <h3 className="mb-3 font-display text-lg font-bold text-gold">Comprovante #{lastSale.id}</h3>
          <p className="text-sm">Cliente: <strong>{lastSale.customerName}</strong></p>
          <p className="text-sm">Pagamento: <strong className="capitalize">{lastSale.paymentMethod}</strong>{lastSale.installments && ` em ${lastSale.installments}x`}</p>
          <p className="text-sm">Itens: {lastSale.items.map((i) => `${i.qty}x ${i.name}`).join(", ")}</p>
          <p className="mt-2 font-bold">Total: <span className="text-gold">{formatBRL(lastSale.total)}</span></p>
          <Button variant="outline" onClick={() => window.print()} className="mt-3">Imprimir</Button>
        </Card>
      )}

      <Card>
        <h3 className="mb-4 font-semibold">Histórico de Vendas</h3>
        {sales.length === 0 ? <EmptyState title="Nenhuma venda registrada" /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground">
                <tr><th className="pb-3">Data</th><th className="pb-3">Cliente</th><th className="pb-3">Itens</th><th className="pb-3">Pagamento</th><th className="pb-3 text-right">Total</th></tr>
              </thead>
              <tbody>
                {sales.map((s) => (
                  <tr key={s.id} className="border-t border-border">
                    <td className="py-3 text-muted-foreground">{new Date(s.date).toLocaleString("pt-BR")}</td>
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
      </Card>
    </div>
  );
}
