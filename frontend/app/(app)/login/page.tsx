import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function LoginPage() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-background p-4">
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle className="text-xl">Entrar</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Input type="email" placeholder="E-mail" />
                    <Input type="password" placeholder="Senha" />
                    <Link
                        href="/dashboard"
                        className={cn(buttonVariants(), "w-full")}
                    >
                        Acessar
                    </Link>
                </CardContent>
            </Card>
        </main>
    );
}