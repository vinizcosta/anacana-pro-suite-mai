import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, Tag } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { PageHeader, Input, Button, Card, EmptyState, confirmDelete } from "@/components/ui-kit";

export const Route = createFileRoute("/_app/categorias")({
  component: CategoriesPage,
});

function CategoriesPage() {
  const { categories, addCategory, deleteCategory, products } = useStore();
  const [name, setName] = useState("");

  const create = () => {
    if (!name.trim()) return toast.error("Informe um nome");
    if (categories.includes(name.trim())) return toast.error("Já existe");
    addCategory(name);
    setName("");
    toast.success("Categoria criada");
  };

  const remove = (c: string) => {
    if (confirmDelete(`Excluir categoria "${c}"?`)) {
      deleteCategory(c);
      toast.success("Removida");
    }
  };

  const count = (c: string) => products.filter((p) => p.category === c).length;

  return (
    <div className="space-y-6">
      <PageHeader title="Categorias" subtitle="Crie e gerencie as categorias dos seus produtos" />

      <Card>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            placeholder="Nome da nova categoria (ex: Blusas)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && create()}
          />
          <Button onClick={create}><Plus className="h-4 w-4" />Adicionar</Button>
        </div>
      </Card>

      {categories.length === 0 ? (
        <EmptyState title="Nenhuma categoria" hint="Adicione a primeira acima" />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <motion.div
              key={c}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between rounded-2xl border border-border bg-card p-4 transition hover:border-gold/40"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-gold text-gold-foreground">
                  <Tag className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold">{c}</p>
                  <p className="text-xs text-muted-foreground">{count(c)} produto(s)</p>
                </div>
              </div>
              <button onClick={() => remove(c)} className="text-destructive hover:opacity-70">
                <Trash2 className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
