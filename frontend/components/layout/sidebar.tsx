"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getNavByRole, type UserRole } from "@/config/navigation";
import { cn } from "@/lib/utils";

interface SidebarProps {
    role: UserRole;
    onNavigate?: () => void;
}

export function Sidebar({ role, onNavigate }: SidebarProps) {
    const pathname = usePathname();
    const items = getNavByRole(role);
    const hrefAtivo = items
        .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
        .sort((a, b) => b.href.length - a.href.length)[0]?.href;

    return (
        <aside className="flex h-full w-64 flex-col border-r border-border bg-card">
            <div className="flex h-14 items-center border-b border-border px-6">
                <span className="text-base font-semibold tracking-tight text-foreground">
                    NomeDoApp
                </span>
            </div>

            <nav className="flex flex-1 flex-col gap-1 p-3">
                {items.map((item) => {
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onNavigate}
                            className={cn(
                                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                                item.href === hrefAtivo
                                    ? "bg-primary text-primary-foreground"
                                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                            )}
                        >
                            <Icon className="h-4 w-4 shrink-0" />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}