'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { api, ApiError } from '@/lib/api';
import { ConcluirColetaDialog } from './concluir-coleta-dialog';
import { formatarData, type ColetaAceita } from './tipos';

function buscarAceitas() {
    return api<ColetaAceita[]>('/coletas/aceitas');
}

function avisarErro(e: unknown) {
    toast.error(e instanceof ApiError ? e.message : 'Não foi possível carregar suas coletas em andamento');
}

export function ColetasEmAndamento() {
    const [aceitas, setAceitas] = useState<ColetaAceita[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [coletaParaConcluir, setColetaParaConcluir] = useState<ColetaAceita | null>(null);

    useEffect(() => {
        buscarAceitas()
            .then(setAceitas)
            .catch(avisarErro)
            .finally(() => setCarregando(false));
    }, []);

    function recarregar() {
        setCarregando(true);
        buscarAceitas()
            .then(setAceitas)
            .catch(avisarErro)
            .finally(() => setCarregando(false));
    }

    function aoConcluir(coletaId: number) {
        setAceitas((prev) => prev.filter((c) => c.id !== coletaId));
        setColetaParaConcluir(null);
    }

    function aoConflito() {
        setColetaParaConcluir(null);
        recarregar();
    }

    return (
        <Card>
            <CardContent className="space-y-4">
                <h2 className="text-lg font-semibold">Em andamento</h2>

                {carregando && <p className="text-sm text-muted-foreground">Carregando...</p>}

                {!carregando && aceitas.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                        Você não tem coletas em andamento. Aceite uma coleta abaixo.
                    </p>
                )}

                {!carregando && aceitas.length > 0 && (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Data preferida</TableHead>
                                <TableHead>Endereço</TableHead>
                                <TableHead>Morador</TableHead>
                                <TableHead>Materiais</TableHead>
                                <TableHead className="text-right">Ações</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {aceitas.map((c) => (
                                <TableRow key={c.id}>
                                    <TableCell>{formatarData(c.dataHoraPreferida)}</TableCell>
                                    <TableCell>
                                        {c.logradouro}, {c.numero}
                                        {c.complemento && ` (${c.complemento})`} – {c.bairro}
                                    </TableCell>
                                    <TableCell>{c.morador.nome}</TableCell>
                                    <TableCell>{c.materiais.map((m) => m.material.nome).join(', ')}</TableCell>
                                    <TableCell className="text-right">
                                        <Button size="sm" onClick={() => setColetaParaConcluir(c)}>
                                            Concluir
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </CardContent>

            <ConcluirColetaDialog
                key={coletaParaConcluir?.id ?? 'fechado'}
                coleta={coletaParaConcluir}
                onFechar={() => setColetaParaConcluir(null)}
                onConcluida={aoConcluir}
                onConflito={aoConflito}
            />
        </Card>
    );
}
