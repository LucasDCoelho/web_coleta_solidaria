'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PageContainer } from '@/components/layout/page-container';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { StatusBadge, type StatusVariant } from '@/components/ui/status-badge';
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { api, ApiError } from '@/lib/api';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

type StatusColeta = 'PENDENTE' | 'ACEITA' | 'CONCLUIDA' | 'CANCELADA';

interface Coleta {
    id: number;
    logradouro: string;
    numero: string;
    bairro: string;
    dataHoraPreferida: string;
    status: StatusColeta;
    materiais: { material: { nome: string } }[];
}

const STATUS: Record<StatusColeta, { variante: StatusVariant; label: string }> = {
    PENDENTE: { variante: 'warning', label: 'Pendente' },
    ACEITA: { variante: 'info', label: 'Aceita' },
    CONCLUIDA: { variante: 'success', label: 'Concluída' },
    CANCELADA: { variante: 'danger', label: 'Cancelada' },
};

function formatarData(iso: string) {
    return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

export default function MinhasColetasPage() {
    const [coletas, setColetas] = useState<Coleta[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    useEffect(() => {
        api<Coleta[]>('/coletas/minhas')
            .then(setColetas)
            .catch((e) => setErro(e instanceof ApiError ? e.message : 'Não foi possível carregar suas coletas'))
            .finally(() => setCarregando(false));
    }, []);

    return (
        <PageContainer
            title="Minhas coletas"
            description="Acompanhe o status das coletas que você agendou."
            actions={<Link href="/morador/coletas/nova" className={buttonVariants()}>Agendar coleta</Link>}
        >
            <Card>
                <CardContent>
                    {carregando && <p className="text-sm text-muted-foreground">Carregando...</p>}

                    {erro && (
                        <Alert variant="destructive">
                            <AlertCircle />
                            <AlertTitle>Erro ao carregar coletas</AlertTitle>
                            <AlertDescription>{erro}</AlertDescription>
                        </Alert>
                    )}

                    {!carregando && !erro && coletas.length === 0 && (
                        <p className="text-sm text-muted-foreground">
                            Você ainda não agendou nenhuma coleta.
                        </p>
                    )}

                    {coletas.length > 0 && (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Data preferida</TableHead>
                                    <TableHead>Endereço</TableHead>
                                    <TableHead>Materiais</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {coletas.map((c) => (
                                    <TableRow key={c.id}>
                                        <TableCell>{formatarData(c.dataHoraPreferida)}</TableCell>
                                        <TableCell>{c.logradouro}, {c.numero} – {c.bairro}</TableCell>
                                        <TableCell>{c.materiais.map((m) => m.material.nome).join(', ')}</TableCell>
                                        <TableCell>
                                            <StatusBadge status={STATUS[c.status].variante} label={STATUS[c.status].label} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </PageContainer>
    );
}