import { ClipboardList, History, LayoutDashboard, Recycle, Trophy, Truck, type LucideIcon } from "lucide-react";

export type UserRole = "MORADOR" | "CATADOR";

export interface NavItem {
    label: string;
    href: string;
    icon: LucideIcon;
    roles: UserRole[];
}

export const NAV_ITEMS: NavItem[] = [
    { label: "Meu painel", href: "/morador", icon: LayoutDashboard, roles: ["MORADOR"] },
    { label: "Minhas coletas", href: "/morador/coletas", icon: ClipboardList, roles: ["MORADOR"] },
    { label: "Onde descarto?", href: "/morador/descarte", icon: Recycle, roles: ["MORADOR"] },
    { label: "Coletas disponíveis", href: "/catador/coletas", icon: Truck, roles: ["CATADOR"] },
    { label: "Meu histórico", href: "/catador/historico", icon: History, roles: ["CATADOR"] },
    { label: "Ranking", href: "/ranking", icon: Trophy, roles: ["MORADOR", "CATADOR"] },
];

export function getNavByRole(role: UserRole): NavItem[] {
    return NAV_ITEMS.filter((item) => item.roles.includes(role));
}

export function canAccessRoute(role: UserRole, pathname: string): boolean {
    const match = NAV_ITEMS.find(
        (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
    );
    if (!match) return true;
    return match.roles.includes(role);
}

export function paginaInicial(role: UserRole): string {
    return role === 'CATADOR' ? '/catador/coletas' : '/morador/coletas';
}