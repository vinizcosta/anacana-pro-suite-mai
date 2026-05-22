import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Save, Upload, Download, Trash2, Lock } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { PageHeader, Card, Input, Button, Field } from "@/components/ui-kit";

export const Route = createFileRoute("/_app/configuracoes")({
  component: SettingsPage,
});

function SettingsPage() {
  const { settings, updateSettings, resetAll } = useStore();
  const { theme, toggleTheme, changePassword } = useAuth();
  const [storeName, setStoreName] = useState(settings.storeName);
  const [goal, setGoal] = useState(settings.monthlyGoal);
  const [logo, setLogo] = useState(settings.logo ?? "");
  const [oldP, setOldP] = useState(""); const [newP, setNewP] = useState("");

  const saveStore = () => {
    updateSettings({ storeName, monthlyGoal: goal, logo });
    toast.success("Configurações salvas");
  };

  const handleLogo = (file?: File) => {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => setLogo(r.result as string);
    r.readAsDataURL(file);
  };

  const exportBackup = () => {
    const data = JSON.stringify({ store: localStorage.getItem("anacanesso-store"), auth: localStorage.getItem("anacanesso-auth") });
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `anacanesso-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    toast.success("Backup gerado");
  };

  const importBackup = (file?: File) => {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result as string);
        if (data.store) localStorage.setItem("anacanesso-store", data.store);
        if (data.auth) localStorage.setItem("anacanesso-auth", data.auth);
        toast.success("Backup restaurado — recarregando...");
        setTimeout(() => location.reload(), 800);
      } catch { toast.error("Arquivo inválido"); }
    };
    r.readAsText(file);
  };

  const changePass = () => {
    if (!oldP || !newP) return toast.error("Preencha as senhas");
    if (changePassword(oldP, newP)) { toast.success("Senha alterada"); setOldP(""); setNewP(""); }
    else toast.error("Senha atual incorreta");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Configurações" subtitle="Personalize seu sistema" />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <h3 className="font-display text-xl font-bold">Loja</h3>
          <Field label="Nome da loja"><Input value={storeName} onChange={(e) => setStoreName(e.target.value)} /></Field>
          <Field label="Meta mensal (R$)"><Input type="number" value={goal} onChange={(e) => setGoal(+e.target.value)} /></Field>
          <Field label="Logo">
            <input type="file" accept="image/*" onChange={(e) => handleLogo(e.target.files?.[0])} className="block w-full text-xs" />
          </Field>
          {logo && <img src={logo} alt="" className="h-16 w-16 rounded-lg object-cover" />}
          <Button onClick={saveStore}><Save className="h-4 w-4" />Salvar</Button>
        </Card>

        <Card className="space-y-4">
          <h3 className="font-display text-xl font-bold">Tema</h3>
          <p className="text-sm text-muted-foreground">Modo atual: <strong className="capitalize">{theme}</strong></p>
          <Button variant="outline" onClick={toggleTheme}>Alternar para {theme === "dark" ? "claro" : "escuro"}</Button>

          <div className="border-t border-border pt-4">
            <h3 className="font-display text-lg font-bold flex items-center gap-2"><Lock className="h-4 w-4" />Alterar senha</h3>
            <div className="mt-3 space-y-3">
              <Field label="Senha atual"><Input type="password" value={oldP} onChange={(e) => setOldP(e.target.value)} /></Field>
              <Field label="Nova senha"><Input type="password" value={newP} onChange={(e) => setNewP(e.target.value)} /></Field>
              <Button onClick={changePass}>Atualizar senha</Button>
            </div>
          </div>
        </Card>

        <Card className="space-y-4 lg:col-span-2">
          <h3 className="font-display text-xl font-bold">Backup & Restauração</h3>
          <p className="text-sm text-muted-foreground">Faça backup completo de todos os dados ou restaure um arquivo.</p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={exportBackup}><Download className="h-4 w-4" />Exportar Backup</Button>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-semibold hover:border-gold hover:text-gold transition">
              <Upload className="h-4 w-4" />Restaurar Backup
              <input type="file" accept="application/json" className="hidden" onChange={(e) => importBackup(e.target.files?.[0])} />
            </label>
            <Button variant="danger" onClick={() => {
              if (window.confirm("Apagar TODOS os dados? Esta ação não pode ser desfeita.")) {
                resetAll(); toast.success("Dados apagados");
              }
            }}><Trash2 className="h-4 w-4" />Limpar Todos os Dados</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
