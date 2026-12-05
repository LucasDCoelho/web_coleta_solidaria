"use client";

import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { UserRole } from "@/config/navigation";
import { LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

interface HeaderProps {
    userName: string;
    role: UserRole;
    onOpenMenu: () => void;
}

export function Header({ userName, role, onOpenMenu }: HeaderProps) {
    const { logout } = useAuth();
    return (
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-4 md:px-6">
            <div className="flex items-center gap-3">
                <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden"
                    onClick={onOpenMenu}
                    aria-label="Abrir menu"
                >
                    <Menu className="h-5 w-5" />
                </Button>
                <Badge variant="secondary" className="font-medium">
                    {role}
                </Badge>
            </div>

            <div className="flex items-center gap-3">
    <span className="text-sm font-medium text-foreground">{userName}</span>
   <Button variant="ghost" size="icon" onClick={logout} aria-label="Sair">
        <LogOut className="h-4 w-4" />
    </Button>
</div>
        </header>
    );
}