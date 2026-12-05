import { AppShell } from "@/components/layout/app-shell";
import type { UserRole } from "@/config/navigation";

export default function AppLayout({ children }: { children: React.ReactNode }) {
    // TODO: substituir pelos dados reais do usuário autenticado
    const currentUser: { name: string; role: UserRole } = {
        name: "Usuário Demo",
        role: "ADMIN",
    };

    return <AppShell user={currentUser}>{children}</AppShell>;
}