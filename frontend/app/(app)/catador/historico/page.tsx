'use client';

import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { PageContainer } from '@/components/layout/page-container';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { api, ApiError } from '@/lib/api';

interface Historico {
    totais: {
        coletas: number;
        pesoKg: number;
        pontos: number;
        porMaterial: { nome: string; pesoKg: number }[];
    };
    coletas: {
        id: number;
        bairro: string;
        concluidaEm: string;
        pontos: number;
        morador: { nome: string };
        materiais: { pesoKg: string; material: { nome: string } }[];
    }[];
}

function formatarKg(kg: number) {
    return `${kg.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} kg`;
}

function formatarData(iso: string) {
    return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

export default function HistoricoPage() {
    const [historico, setHistorico] = useState<Historico | null>(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    useEffect(() => {
        api<Historico>('/coletas/historico')
            .then(setHistorico)
            .catch((e) => setErro(e instanceof ApiError ? e.message : 'Não foi possível carregar o histórico'))
            .finally(() => setCarregando(false));
    }, []);

    return (
        <PageContainer title="Meu histórico" description="Coletas que você concluiu e o total recolhido.">
            {carregando && <p className="text-sm text-muted-foreground">Carregando...</p>}

            {erro && (
                <Alert variant="destructive">
                    <AlertCircle />
                    <AlertTitle>Erro ao carregar o histórico</AlertTitle>
                    <AlertDescription>{erro}</AlertDescription>
                </Alert>
            )}

            {historico && (
                <>
                    <div className="grid gap-4 sm:grid-cols-3">
                        <Card>
                            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Coletas concluídas</CardTitle></CardHeader>
                            <CardContent><p className="text-2xl font-bold">{historico.totais.coletas}</p></CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Total recolhido</CardTitle></CardHeader>
                            <CardContent><p className="text-2xl font-bold">{formatarKg(historico.totais.pesoKg)}</p></CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Pontos</CardTitle></CardHeader>
                            <CardContent><p className="text-2xl font-bold">{historico.totais.pontos}</p></CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader><CardTitle>Por material</CardTitle></CardHeader>
                        <CardContent>
                            <ul className="space-y-1 text-sm">
                                {historico.totais.porMaterial.map((m) => (
                                    <li key={m.nome}>{m.nome}: {formatarKg(m.pesoKg)}</li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader><CardTitle>Coletas concluídas</CardTitle></CardHeader>
                        <CardContent>
                            {historico.coletas.length === 0 ? (
                                <p className="text-sm text-muted-foreground">Você ainda não concluiu nenhuma coleta.</p>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Concluída em</TableHead>
                                            <TableHead>Bairro</TableHead>
                                            <TableHead>Morador</TableHead>
                                            <TableHead>Materiais</TableHead>
                                            <TableHead className="text-right">Pontos</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {historico.coletas.map((c) => (
                                            <TableRow key={c.id}>
                                                <TableCell>{formatarData(c.concluidaEm)}</TableCell>
                                                <TableCell>{c.bairro}</TableCell>
                                                <TableCell>{c.morador.nome}</TableCell>
                                                <TableCell>
                                                    {c.materiais.map((m) => `${m.material.nome} (${formatarKg(Number(m.pesoKg))})`).join(', ')}
                                                </TableCell>
                                                <TableCell className="text-right">{c.pontos}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </>
            )}
        </PageContainer>
    );
}