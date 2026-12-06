'use client';

import { useEffect, useState } from 'react';
import { PageContainer } from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { toast } from 'sonner'; // RF09
import { api, ApiError } from '@/lib/api';

interface Coleta {
    id: number;
    logradouro: string;
    numero: string;
    bairro: string;
    dataHoraPreferida: string;
    materiais: { material: { nome: string } }[];
}

function formatarData(iso: string) {
    return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

export default function ColetasDisponiveisPage() {
    const [coletas, setColetas] = useState<Coleta[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [bairro, setBairro] = useState('');
    const [aceitandoId, setAceitandoId] = useState<number | null>(null); // RF09

    function buscar(filtro: string) {
        const query = filtro.trim() ? `?bairro=${encodeURIComponent(filtro.trim())}` : '';
        return api<Coleta[]>(`/coletas/disponiveis${query}`);
    }

    function carregar(filtro: string) {
        setCarregando(true);
        buscar(filtro)
            .then((dados) => { setColetas(dados); setErro(''); })
            .catch((e) => setErro(e instanceof ApiError ? e.message : 'Não foi possível carregar as coletas'))
            .finally(() => setCarregando(false));
    }

    useEffect(() => {
        buscar('')
            .then(setColetas)
            .catch((e) => setErro(e instanceof ApiError ? e.message : 'Não foi possível carregar as coletas'))
            .finally(() => setCarregando(false));
    }, []);

    function filtrar(e: React.FormEvent) {
        e.preventDefault();
        carregar(bairro);
    }

    function limpar() {
        setBairro('');
        carregar('');
    }

    // RF09
    async function aceitar(id: number) {
        setAceitandoId(id);
        try {
            await api(`/coletas/${id}/aceitar`, { method: 'PATCH' });
            setColetas((prev) => prev.filter((c) => c.id !== id));
            toast.success('Coleta aceita! Ela agora está com você.');
        } catch (e) {
            if (e instanceof ApiError && e.status === 409) {
                toast.error(e.message);
                carregar(bairro);
            } else {
                toast.error(e instanceof ApiError ? e.message : 'Não foi possível aceitar a coleta');
            }
        } finally {
            setAceitandoId(null);
        }
    }

    return (
        <PageContainer
            title="Coletas disponíveis"
            description="Coletas pendentes aguardando um catador."
        >
            <Card>
                <CardContent className="space-y-4">
                    <form onSubmit={filtrar} className="flex gap-2">
                        <Input
                            placeholder="Filtrar por bairro"
                            value={bairro}
                            onChange={(e) => setBairro(e.target.value)}
                            className="max-w-xs"
                        />
                        <Button type="submit" disabled={carregando}>Filtrar</Button>
                        {bairro && (
                            <Button type="button" variant="outline" onClick={limpar} disabled={carregando}>
                                Limpar
                            </Button>
                        )}
                    </form>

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
                            Nenhuma coleta pendente{bairro.trim() ? ' neste bairro' : ''}.
                        </p>
                    )}

                    {!carregando && coletas.length > 0 && (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Data preferida</TableHead>
                                    <TableHead>Endereço</TableHead>
                                    <TableHead>Bairro</TableHead>
                                    <TableHead>Materiais</TableHead>
                                    <TableHead className="text-right">Ações</TableHead>{/* RF09 */}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {coletas.map((c) => (
                                    <TableRow key={c.id}>
                                        <TableCell>{formatarData(c.dataHoraPreferida)}</TableCell>
                                        <TableCell>{c.logradouro}, {c.numero}</TableCell>
                                        <TableCell>{c.bairro}</TableCell>
                                        <TableCell>{c.materiais.map((m) => m.material.nome).join(', ')}</TableCell>
                                        {/* RF09 */}
                                        <TableCell className="text-right">
                                            <Button
                                                size="sm"
                                                onClick={() => aceitar(c.id)}
                                                disabled={aceitandoId !== null}
                                            >
                                                {aceitandoId === c.id ? 'Aceitando...' : 'Aceitar'}
                                            </Button>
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