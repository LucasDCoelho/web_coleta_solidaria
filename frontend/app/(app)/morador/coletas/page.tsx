'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PageContainer } from '@/components/layout/page-container';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge, type StatusVariant } from '@/components/ui/status-badge';
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { api, ApiError } from '@/lib/api';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type StatusColeta = 'PENDENTE' | 'ACEITA' | 'CONCLUIDA' | 'CANCELADA';

interface Coleta {
    id: number;
    logradouro: string;
    numero: string;
    bairro: string;
    dataHoraPreferida: string;
    status: StatusColeta;
    pontos: number; // RF13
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
    const [coletaParaCancelar, setColetaParaCancelar] = useState<Coleta | null>(null);
    const [cancelando, setCancelando] = useState(false);

    async function confirmarCancelamento() {
        if (!coletaParaCancelar) return;
        setCancelando(true);
        try {
            const atualizada = await api<Coleta>(`/coletas/${coletaParaCancelar.id}/cancelar`, {
                method: 'PATCH',
            });
            setColetas((prev) => prev.map((c) => (c.id === atualizada.id ? atualizada : c)));
            toast.success('Coleta cancelada');
            setColetaParaCancelar(null);
        } catch (e) {
            toast.error(e instanceof ApiError ? e.message : 'Não foi possível cancelar a coleta');
        } finally {
            setCancelando(false);
        }
    }

    useEffect(() => {
        api<Coleta[]>('/coletas/minhas')
            .then(setColetas)
            .catch((e) => setErro(e instanceof ApiError ? e.message : 'Não foi possível carregar suas coletas'))
            .finally(() => setCarregando(false));
    }, []);

    // RF13: soma dos pontos de todas as coletas do morador
    let totalPontos = 0;
    for (const c of coletas) {
        totalPontos += c.pontos;
    }

    return (
        <PageContainer
            title="Minhas coletas"
            description="Acompanhe o status das coletas que você agendou."
            actions={<Link href="/morador/coletas/nova" className={buttonVariants()}>Agendar coleta</Link>}
        >
            {/* RF13 */}
            <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Meus pontos</CardTitle></CardHeader>
                <CardContent><p className="text-2xl font-bold">{totalPontos}</p></CardContent>
            </Card>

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
                                    <TableHead>Pontos</TableHead>
                                    <TableHead className="text-right">Ações</TableHead>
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
                                        <TableCell>{c.status === 'CONCLUIDA' ? c.pontos : '-'}</TableCell>
                                        <TableCell className="text-right">
                                            {c.status === 'PENDENTE' && (
                                                <Button variant="destructive" size="sm" onClick={() => setColetaParaCancelar(c)}>
                                                    Cancelar
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
            <Dialog
                open={coletaParaCancelar !== null}
                onOpenChange={(aberto) => { if (!aberto && !cancelando) setColetaParaCancelar(null); }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Cancelar coleta?</DialogTitle>
                        <DialogDescription>
                            {coletaParaCancelar && (
                                <>
                                    Coleta de {formatarData(coletaParaCancelar.dataHoraPreferida)} em{' '}
                                    {coletaParaCancelar.logradouro}, {coletaParaCancelar.numero}.
                                    Essa ação não pode ser desfeita.
                                </>
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setColetaParaCancelar(null)} disabled={cancelando}>
                            Voltar
                        </Button>
                        <Button variant="destructive" onClick={confirmarCancelamento} disabled={cancelando}>
                            {cancelando ? 'Cancelando...' : 'Cancelar coleta'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </PageContainer>
    );
}