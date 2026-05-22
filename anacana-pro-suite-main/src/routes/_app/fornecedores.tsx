import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, X, ShoppingBag, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { useStore, formatBRL, type Supplier } from "@/lib/store";
import { PageHeader, Input, Textarea, Button, Card, Field, EmptyState, Select, confirmDelete } from "@/components/ui-kit";

export const Route = createFileRoute("/_app/fornecedores")({
  component: SuppliersPage,
});

function SuppliersPage() {
  const { suppliers, supplierPurchases, addSupplier, deleteSupplier, addSupplierPurchase } = useStore();
  const [open, setOpen] = useState(false);
  const [openPurchase, setOpenPurchase] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", whatsapp: "", notes: "" });
  const [purchase, setPurchase] = useState({
    supplierId: "", description: "", amount: 0, paymentMethod: "pix", date: new Date().toISOString().slice(0, 10), notes: "",
  });

  const totals = useMemo(() => {
    const map: Record<string, number> = {};
    supplierPurchases.forEach((p) => { map[p.supplierId] = (map[p.supplierId] ?? 0) + p.amount; });
    return map;
  }, [supplierPurchases]);

  const saveSupplier = () => {
    if (!form.name) return toast.error("Informe o nome");
    addSupplier(form); setForm({ name: "", phone: "", whatsapp: "", notes: "" }); setOpen(false); toast.success("Fornecedor cadastrado");
  };
  const savePurchase = () => {
    if (!purchase.supplierId || !purchase.description || purchase.amount <= 0) return toast.error("Preencha tudo");
    addSupplierPurchase(purchase as any); setOpenPurchase(false); toast.success("Compra registrada");
    setPurchase({ supplierId: "", description: "", amount: 0, paymentMethod: "pix", date: new Date().toISOString().slice(0, 10), notes: "" });
  };
  const remove = (s: Supplier) => { if (confirmDelete(`Excluir ${s.name}?`)) { deleteSupplier(s.id); toast.success("Removido"); } };

  return (
    <div className="space-y-6">
      <PageHeader title="Fornecedores" subtitle="Gestão de parceiros e compras" action={
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setOpenPurchase(true)}><ShoppingBag className="h-4 w-4" />Nova Compra</Button>
          <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" />Novo Fornecedor</Button>
        </div>
      } />

      {suppliers.length === 0 ? <EmptyState title="Sem fornecedores" /> : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {suppliers.map((s) => (
            <Card key={s.id}>
              <div className="flex justify-between">
                <div>
                  <p className="font-display text-lg font-bold">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.phone}</p>
                </div>
                <Button variant="danger" onClick={() => remove(s)} className="px-2 py-1"><Trash2 className="h-3 w-3" /></Button>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{s.notes}</p>
              <div className="mt-3 flex justify-between rounded-lg bg-gold/10 p-2 text-xs">
                <span>Total investido</span><span className="font-bold text-gold">{formatBRL(totals[s.id] ?? 0)}</span>
              </div>
              {s.whatsapp && (
                <a href={`https://wa.me/${s.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"
                  className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-lg border border-success/40 px-3 py-1.5 text-xs text-success hover:bg-success/10">
                  <MessageCircle className="h-3 w-3" />WhatsApp
                </a>
              )}
            </Card>
          ))}
        </div>
      )}

      <Card>
        <h3 className="mb-4 font-semibold">Histórico de Compras</h3>
        {supplierPurchases.length === 0 ? <EmptyState title="Sem compras registradas" /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground"><tr><th className="pb-3">Data</th><th className="pb-3">Fornecedor</th><th className="pb-3">Descrição</th><th className="pb-3">Pagamento</th><th className="pb-3 text-right">Valor</th></tr></thead>
              <tbody>
                {supplierPurchases.map((p) => {
                  const sup = suppliers.find((x) => x.id === p.supplierId);
                  return (
                    <tr key={p.id} className="border-t border-border">
                      <td className="py-3 text-muted-foreground">{new Date(p.date).toLocaleDateString("pt-BR")}</td>
                      <td className="py-3">{sup?.name ?? "—"}</td>
                      <td className="py-3">{p.description}</td>
                      <td className="py-3 capitalize">{p.paymentMethod}</td>
                      <td className="py-3 text-right font-semibold">{formatBRL(p.amount)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <AnimatePresence>
        {open && (
          <Modal onClose={() => setOpen(false)} title="Novo Fornecedor">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Nome"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
              <Field label="Telefone"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
              <Field label="WhatsApp"><Input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} /></Field>
              <div className="sm:col-span-2"><Field label="Observações"><Textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field></div>
            </div>
            <div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button><Button onClick={saveSupplier}>Salvar</Button></div>
          </Modal>
        )}
        {openPurchase && (
          <Modal onClose={() => setOpenPurchase(false)} title="Registrar Compra">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Fornecedor">
                <Select value={purchase.supplierId} onChange={(e) => setPurchase({ ...purchase, supplierId: e.target.value })}>
                  <option value="">Selecione</option>
                  {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </Select>
              </Field>
              <Field label="Data"><Input type="date" value={purchase.date} onChange={(e) => setPurchase({ ...purchase, date: e.target.value })} /></Field>
              <div className="sm:col-span-2"><Field label="Descrição (produtos)"><Input value={purchase.description} onChange={(e) => setPurchase({ ...purchase, description: e.target.value })} /></Field></div>
              <Field label="Valor"><Input type="number" step="0.01" value={purchase.amount} onChange={(e) => setPurchase({ ...purchase, amount: +e.target.value })} /></Field>
              <Field label="Pagamento">
                <Select value={purchase.paymentMethod} onChange={(e) => setPurchase({ ...purchase, paymentMethod: e.target.value })}>
                  <option>pix</option><option>dinheiro</option><option>cartao</option><option>boleto</option>
                </Select>
              </Field>
              <div className="sm:col-span-2"><Field label="Observações"><Textarea rows={2} value={purchase.notes} onChange={(e) => setPurchase({ ...purchase, notes: e.target.value })} /></Field></div>
            </div>
            <div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={() => setOpenPurchase(false)}>Cancelar</Button><Button onClick={savePurchase}>Registrar</Button></div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-elegant">
        <div className="mb-4 flex justify-between"><h2 className="font-display text-2xl font-bold">{title}</h2><button onClick={onClose}><X className="h-5 w-5" /></button></div>
        {children}
      </motion.div>
    </motion.div>
  );
}
