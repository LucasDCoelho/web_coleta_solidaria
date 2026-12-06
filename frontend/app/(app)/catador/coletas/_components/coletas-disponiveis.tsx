'use client';

import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { api, ApiError } from '@/lib/api';
import { formatarData, type ColetaDisponivel } from './tipos';

interface Props {
    onAceita: () => void;
}

function buscar(filtro: string) {
    const query = filtro.trim() ? `?bairro=${encodeURIComponent(filtro.trim())}` : '';
    return api<ColetaDisponivel[]>(`/coletas/disponiveis${query}`);
}

function mensagemDeErro(e: unknown) {
    return e instanceof ApiError ? e.message : 'Não foi possível carregar as coletas';
}

export function ColetasDisponiveis({ onAceita }: Props) {
    const [coletas, setColetas] = useState<ColetaDisponivel[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [bairro, setBairro] = useState('');
    const [aceitandoId, setAceitandoId] = useState<number | null>(null);

    useEffect(() => {
        buscar('')
            .then(setColetas)
            .catch((e) => setErro(mensagemDeErro(e)))
            .finally(() => setCarregando(false));
    }, []);

    function carregar(filtro: string) {
        setCarregando(true);
        buscar(filtro)
            .then((dados) => { setColetas(dados); setErro(''); })
            .catch((e) => setErro(mensagemDeErro(e)))
            .finally(() => setCarregando(false));
    }

    function filtrar(evento: React.FormEvent) {
        evento.preventDefault();
        carregar(bairro);
    }

    function limpar() {
        setBairro('');
        carregar('');
    }

    async function aceitar(id: number) {
        setAceitandoId(id);
        try {
            await api(`/coletas/${id}/aceitar`, { method: 'PATCH' });
            setColetas((prev) => prev.filter((c) => c.id !== id));
            toast.success('Coleta aceita! Ela agora está com você.');
            onAceita();
        } catch (e) {
            toast.error(e instanceof ApiError ? e.message : 'Não foi possível aceitar a coleta');
            if (e instanceof ApiError && e.status === 409) {
                carregar(bairro);
            }
        } finally {
            setAceitandoId(null);
        }
    }

    return (
        <Card>
            <CardContent className="space-y-4">
                <h2 className="text-lg font-semibold">Disponíveis</h2>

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
                                <TableHead className="text-right">Ações</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {coletas.map((c) => (
                                <TableRow key={c.id}>
                                    <TableCell>{formatarData(c.dataHoraPreferida)}</TableCell>
                                    <TableCell>{c.logradouro}, {c.numero}</TableCell>
                                    <TableCell>{c.bairro}</TableCell>
                                    <TableCell>{c.materiais.map((m) => m.material.nome).join(', ')}</TableCell>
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
    );
}
