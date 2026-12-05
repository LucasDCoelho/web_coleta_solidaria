"use client";

import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { StatusBadge, type StatusVariant } from "@/components/ui/status-badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

const MOCK_ITEMS: { id: string; nome: string; status: StatusVariant; label: string }[] = [
    { id: "001", nome: "Registro Alpha", status: "success", label: "Aprovado" },
    { id: "002", nome: "Registro Beta", status: "warning", label: "Pendente" },
    { id: "003", nome: "Registro Gamma", status: "danger", label: "Cancelado" },
];

export default function DashboardPage() {
    return (
        <PageContainer
            title="Dashboard"
            description="Visão geral e exemplo dos componentes compartilhados."
            actions={
                <Dialog>
                    <DialogTrigger render={<Button />}>
                        Novo registro
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Criar registro</DialogTitle>
                            <DialogDescription>
                                Exemplo de modal usando o Dialog compartilhado.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-3 py-2">
                            <Input placeholder="Nome do registro" />
                        </div>
                        <DialogFooter>
                            <Button type="submit">Salvar</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            }
        >
            <div className="grid gap-4 sm:grid-cols-3">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold text-foreground">128</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Pendentes
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold text-foreground">14</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Concluídos
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold text-foreground">114</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-4">
                    <CardTitle>Registros recentes</CardTitle>
                    <Input placeholder="Buscar..." className="max-w-xs" />
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Nome</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {MOCK_ITEMS.map((item) => (
                                <TableRow key={item.id}>
                                    <TableCell className="font-mono text-sm">{item.id}</TableCell>
                                    <TableCell>{item.nome}</TableCell>
                                    <TableCell>
                                        <StatusBadge status={item.status} label={item.label} />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </PageContainer>
    );
}