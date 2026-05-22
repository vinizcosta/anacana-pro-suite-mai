import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Search, X, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { useStore, formatBRL, type Customer } from "@/lib/store";
import { PageHeader, Input, Textarea, Button, Card, Field, EmptyState, confirmDelete } from "@/components/ui-kit";

export const Route = createFileRoute("/_app/clientes")({
  component: ClientsPage,
});

const empty = { name: "", phone: "", whatsapp: "", cpf: "", address: "", city: "", notes: "" };

function ClientsPage() {
  const { customers, sales, addCustomer, updateCustomer, deleteCustomer } = useStore();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState(empty);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => customers.filter((c) =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.cpf.includes(search) || c.phone.includes(search)
  ), [customers, search]);

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (c: Customer) => {
    setEditing(c);
    setForm({ name: c.name, phone: c.phone, whatsapp: c.whatsapp, cpf: c.cpf, address: c.address, city: c.city, notes: c.notes ?? "" });
    setOpen(true);
  };
  const save = () => {
    if (!form.name) return toast.error("Informe o nome");
    if (editing) { updateCustomer(editing.id, form); toast.success("Cliente atualizado"); }
    else { addCustomer(form); toast.success("Cliente cadastrado"); }
    setOpen(false);
  };
  const remove = (c: Customer) => { if (confirmDelete(`Excluir ${c.name}?`)) { deleteCustomer(c.id); toast.success("Removido"); } };

  const getStats = (id: string) => {
    const cs = sales.filter((s) => s.customerId === id);
    return { count: cs.length, spent: cs.reduce((a, s) => a + s.total, 0) };
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Clientes" subtitle="Cadastro e histórico" action={<Button onClick={openNew}><Plus className="h-4 w-4" />Novo Cliente</Button>} />

      <Card>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Buscar por nome, CPF ou telefone" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
        </div>
      </Card>

      {filtered.length === 0 ? <EmptyState title="Nenhum cliente cadastrado" /> : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => {
            const st = getStats(c.id);
            return (
              <motion.div key={c.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="rounded-2xl border border-border bg-card p-5 transition hover:border-gold/40">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-display text-lg font-bold">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.cpf || "Sem CPF"}</p>
                  </div>
                  {c.debt > 0 && <span className="rounded-full bg-destructive/15 px-2 py-0.5 text-xs text-destructive">Débito: {formatBRL(c.debt)}</span>}
                </div>
                <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                  <p>📞 {c.phone || "—"}</p>
                  <p>📍 {c.address}{c.city && `, ${c.city}`}</p>
                </div>
                <div className="mt-3 flex justify-between rounded-lg bg-muted/40 p-2 text-xs">
                  <span>{st.count} compras</span>
                  <span className="font-bold text-gold">{formatBRL(st.spent)}</span>
                </div>
                <div className="mt-3 flex gap-2">
                  {c.whatsapp && (
                    <a href={`https://wa.me/${c.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-success/40 px-3 py-1.5 text-xs text-success hover:bg-success/10">
                      <MessageCircle className="h-3 w-3" />WhatsApp
                    </a>
                  )}
                  <Button variant="outline" onClick={() => openEdit(c)} className="px-3 py-1.5 text-xs"><Pencil className="h-3 w-3" /></Button>
                  <Button variant="danger" onClick={() => remove(c)} className="px-3 py-1.5 text-xs"><Trash2 className="h-3 w-3" /></Button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setOpen(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-elegant">
              <div className="mb-4 flex justify-between"><h2 className="font-display text-2xl font-bold">{editing ? "Editar" : "Novo"} Cliente</h2><button onClick={() => setOpen(false)}><X className="h-5 w-5" /></button></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nome"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
                <Field label="CPF"><Input value={form.cpf} onChange={(e) => setForm({ ...form, cpf: e.target.value })} /></Field>
                <Field label="Telefone"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
                <Field label="WhatsApp"><Input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} /></Field>
                <Field label="Endereço"><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
                <Field label="Cidade"><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field>
                <div className="sm:col-span-2"><Field label="Observações"><Textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field></div>
              </div>
              <div className="mt-6 flex justify-end gap-2"><Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button><Button onClick={save}>Salvar</Button></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
