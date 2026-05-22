import { createFileRoute, redirect } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    const auth = useAuth.getState();
    throw redirect({ to: auth.isAuthenticated ? "/dashboard" : "/login" });
  },
  component: () => null,
});
