import { createFileRoute } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { PageHeader, Card, EmptyState } from "@/components/ui-kit";
import { motion } from "framer-motion";
import { Activity } from "lucide-react";

export const Route = createFileRoute("/_app/logs")({
  component: LogsPage,
});

function LogsPage() {
  const logs = useStore((s) => s.logs);

  return (
    <div className="space-y-6">
      <PageHeader title="Logs do Sistema" subtitle={`${logs.length} ações registradas`} />
      {logs.length === 0 ? <EmptyState title="Sem registros" /> : (
        <Card>
          <ul className="divide-y divide-border">
            {logs.map((l, i) => (
              <motion.li key={l.id}
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i * 0.02, 0.5) }}
                className="flex items-start gap-3 py-3">
                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold">
                  <Activity className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{l.action} {l.details && <span className="text-muted-foreground">— {l.details}</span>}</p>
                  <p className="text-xs text-muted-foreground">{l.user} • {new Date(l.date).toLocaleString("pt-BR")}</p>
                </div>
              </motion.li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
