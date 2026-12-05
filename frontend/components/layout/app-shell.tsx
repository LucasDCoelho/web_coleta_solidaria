"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/config/navigation";

interface AppShellProps {
    user: {
        name: string;
        role: UserRole;
    };
    children: React.ReactNode;
}

export function AppShell({ user, children }: AppShellProps) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="flex min-h-screen bg-background text-foreground">
            {/* Sidebar desktop */}
            <div className="hidden md:block">
                <Sidebar role={user.role} />
            </div>

            {/* Sidebar mobile */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-50 flex md:hidden">
                    <div
                        className="fixed inset-0 bg-foreground/40"
                        onClick={() => setMobileMenuOpen(false)}
                    />
                    <div className="relative z-10 flex h-full">
                        <Sidebar
                            role={user.role}
                            onNavigate={() => setMobileMenuOpen(false)}
                        />
                        <Button
                            variant="ghost"
                            size="icon"
                            className="absolute top-2 right-2"
                            onClick={() => setMobileMenuOpen(false)}
                            aria-label="Fechar menu"
                        >
                            <X className="h-5 w-5" />
                        </Button>
                    </div>
                </div>
            )}

            {/* Área principal */}
            <div className="flex flex-1 flex-col overflow-x-hidden">
                <Header
                    userName={user.name}
                    role={user.role}
                    onOpenMenu={() => setMobileMenuOpen(true)}
                />
                <main className="flex-1">{children}</main>
            </div>
        </div>
    );
}