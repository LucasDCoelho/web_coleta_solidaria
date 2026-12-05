import {
    LayoutDashboard,
    Users,
    FileText,
    Settings,
    type LucideIcon,
} from "lucide-react";

export type UserRole = "ADMIN" | "OPERADOR" | "USUARIO";

export interface NavItem {
    label: string;
    href: string;
    icon: LucideIcon;
    roles: UserRole[];
}

export const NAV_ITEMS: NavItem[] = [
    {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        roles: ["ADMIN", "OPERADOR", "USUARIO"],
    },
    {
        label: "Usuários",
        href: "/usuarios",
        icon: Users,
        roles: ["ADMIN"],
    },
    {
        label: "Relatórios",
        href: "/relatorios",
        icon: FileText,
        roles: ["ADMIN", "OPERADOR"],
    },
    {
        label: "Configurações",
        href: "/configuracoes",
        icon: Settings,
        roles: ["ADMIN"],
    },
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