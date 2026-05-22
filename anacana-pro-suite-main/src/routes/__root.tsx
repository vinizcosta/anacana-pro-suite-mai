import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { Toaster } from "sonner";
import appCss from "../styles.css?url";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Anacanesso Store — Painel de Gestão" },
      { name: "description", content: "Sistema de gestão empresarial premium para a loja Anacanesso Store." },
      { property: "og:title", content: "Anacanesso Store — Painel de Gestão" },
      { name: "twitter:title", content: "Anacanesso Store — Painel de Gestão" },
      { property: "og:description", content: "Sistema de gestão empresarial premium para a loja Anacanesso Store." },
      { name: "twitter:description", content: "Sistema de gestão empresarial premium para a loja Anacanesso Store." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/5ecc3336-d38f-4249-a9db-651f519070ea/id-preview-143ed0ef--04ed6c74-822f-44e4-9e32-7a80ab749010.lovable.app-1779429338377.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/5ecc3336-d38f-4249-a9db-651f519070ea/id-preview-143ed0ef--04ed6c74-822f-44e4-9e32-7a80ab749010.lovable.app-1779429338377.png" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@600;700;800&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: () => (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="font-display text-7xl text-gradient-gold">404</h1>
        <p className="mt-2 text-muted-foreground">Página não encontrada</p>
        <a href="/" className="mt-6 inline-block rounded-lg bg-gradient-gold px-6 py-2 font-semibold text-gold-foreground">Voltar</a>
      </div>
    </div>
  ),
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <Toaster theme="dark" position="top-right" richColors />
    </QueryClientProvider>
  );
}
