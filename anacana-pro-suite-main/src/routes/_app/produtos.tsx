import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Search, AlertTriangle, X } from "lucide-react";
import { toast } from "sonner";
import { useStore, formatBRL, type Product } from "@/lib/store";
import { PageHeader, Input, Textarea, Button, Card, Field, Select, EmptyState, confirmDelete } from "@/components/ui-kit";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/produtos")({
  component: ProductsPage,
});

const empty = {
  name: "", category: "", brand: "", color: "", size: "",
  stock: 0, costPrice: 0, salePrice: 0, description: "", image: "", lowStockAlert: 5,
};

function ProductsPage() {
  const { products, addProduct, updateProduct, deleteProduct, categories } = useStore();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<typeof empty>(empty);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("");

  const productCategories = useMemo(() => [...new Set([...categories, ...products.map((p) => p.category).filter(Boolean)])], [products, categories]);
  const filtered = useMemo(() => products.filter((p) => {
    const s = search.toLowerCase();
    const matches = !s || p.name.toLowerCase().includes(s) || p.sku.toLowerCase().includes(s) || p.brand.toLowerCase().includes(s);
    const cat = !filterCat || p.category === filterCat;
    return matches && cat;
  }), [products, search, filterCat]);

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({ name: p.name, category: p.category, brand: p.brand, color: p.color, size: p.size, stock: p.stock, costPrice: p.costPrice, salePrice: p.salePrice, description: p.description ?? "", image: p.image ?? "", lowStockAlert: p.lowStockAlert });
    setOpen(true);
  };

  const handleImage = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, image: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const save = () => {
    if (!form.name || !form.salePrice) return toast.error("Preencha nome e preço");
    if (editing) {
      updateProduct(editing.id, form);
      toast.success("Produto atualizado");
    } else {
      addProduct(form);
      toast.success("Produto cadastrado");
    }
    setOpen(false);
  };

  const remove = (id: string, name: string) => {
    if (confirmDelete(`Excluir ${name}?`)) { deleteProduct(id); toast.success("Removido"); }
  };

  const margin = form.costPrice > 0 ? ((form.salePrice - form.costPrice) / form.costPrice) * 100 : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Produtos"
        subtitle="Gerencie o catálogo da loja"
        action={<Button onClick={openNew}><Plus className="h-4 w-4" />Novo Produto</Button>}
      />

      <Card className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Buscar por nome, SKU ou marca" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
        </div>
        <Select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} className="sm:max-w-xs">
          <option value="">Todas categorias</option>
          {productCategories.map((c) => <option key={c}>{c}</option>)}
        </Select>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState title="Nenhum produto" hint="Clique em Novo Produto para começar" />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p) => {
            const low = p.stock <= p.lowStockAlert;
            return (
              <motion.div
                key={p.id} layout
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="group relative overflow-hidden rounded-2xl border border-border bg-card transition hover:border-gold/40 hover:shadow-gold"
              >
                <div className="aspect-square w-full overflow-hidden bg-muted">
                  {p.image ? <img src={p.image} alt={p.name} className="h-full w-full object-cover transition group-hover:scale-105" /> : (
                    <div className="flex h-full items-center justify-center text-muted-foreground text-xs">Sem imagem</div>
                  )}
                </div>
                {low && (
                  <div className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-destructive px-2 py-0.5 text-[10px] font-semibold text-destructive-foreground">
                    <AlertTriangle className="h-3 w-3" />{p.stock === 0 ? "Esgotado" : "Estoque baixo"}
                  </div>
                )}
                <div className="p-4">
                  <p className="text-[10px] uppercase tracking-widest text-gold">{p.sku}</p>
                  <p className="mt-1 truncate font-semibold">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.brand} • {p.color} • {p.size}</p>
                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">Estoque</p>
                      <p className="font-bold">{p.stock}</p>
                    </div>
                    <p className="font-display text-lg font-bold text-gold">{formatBRL(p.salePrice)}</p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button variant="outline" onClick={() => openEdit(p)} className="flex-1"><Pencil className="h-3 w-3" />Editar</Button>
                    <Button variant="danger" onClick={() => remove(p.id, p.name)} className="px-3"><Trash2 className="h-3 w-3" /></Button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto scrollbar-thin rounded-2xl border border-border bg-card p-6 shadow-elegant"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold">{editing ? "Editar" : "Novo"} Produto</h2>
                <button onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Nome"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
                <Field label="Categoria">
                  {categories.length === 0 ? (
                    <div className="text-xs">
                      Nenhuma categoria criada. <Link to="/categorias" className="text-gold underline">Criar agora</Link>
                    </div>
                  ) : (
                    <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                      <option value="">Selecione...</option>
                      {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                    </Select>
                  )}
                </Field>
                <Field label="Marca"><Input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></Field>
                <Field label="Cor"><Input value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} /></Field>
                <Field label="Tamanho"><Input value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} /></Field>
                <Field label="Estoque"><Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: +e.target.value })} /></Field>
                <Field label="Valor de Custo"><Input type="number" step="0.01" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: +e.target.value })} /></Field>
                <Field label="Valor de Venda"><Input type="number" step="0.01" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: +e.target.value })} /></Field>
                <Field label="Alerta de estoque baixo"><Input type="number" value={form.lowStockAlert} onChange={(e) => setForm({ ...form, lowStockAlert: +e.target.value })} /></Field>
                <div className="flex items-end">
                  <div className="w-full rounded-lg bg-gold/10 px-3 py-2 text-sm">
                    <span className="text-muted-foreground">Margem:</span> <span className="font-bold text-gold">{margin.toFixed(1)}%</span>
                  </div>
                </div>
                <Field label="Imagem">
                  <input type="file" accept="image/*" onChange={(e) => handleImage(e.target.files?.[0])} className="block w-full text-xs" />
                </Field>
                {form.image && <img src={form.image} alt="" className="h-20 w-20 rounded-lg object-cover" />}
                <div className="sm:col-span-2">
                  <Field label="Descrição"><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-2">
                <Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
                <Button onClick={save}>{editing ? "Salvar" : "Cadastrar"}</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
