'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { api, ApiError } from '@/lib/api';
import type { ColetaAceita } from './tipos';

interface Props {
    coleta: ColetaAceita | null;
    onFechar: () => void;
    onConcluida: (coletaId: number) => void;
    onConflito: () => void;
}

export function ConcluirColetaDialog({ coleta, onFechar, onConcluida, onConflito }: Props) {
    const [pesos, setPesos] = useState<Record<number, string>>({});
    const [concluindo, setConcluindo] = useState(false);

    const pesosValidos =
        coleta !== null && coleta.materiais.every((m) => Number(pesos[m.materialId]) > 0);

    function alterarPeso(materialId: number, valor: string) {
        setPesos((prev) => ({ ...prev, [materialId]: valor }));
    }

    async function confirmar(evento: React.FormEvent) {
        evento.preventDefault();
        if (!coleta || !pesosValidos) return;

        setConcluindo(true);
        try {
            const concluida = await api<{ id: number; pontos: number }>(`/coletas/${coleta.id}/concluir`, {
                method: 'PATCH',
                body: JSON.stringify({
                    pesos: coleta.materiais.map((m) => ({
                        materialId: m.materialId,
                        pesoKg: Number(pesos[m.materialId]),
                    })),
                }),
            });
            toast.success(`Coleta concluída! ${concluida.pontos} pontos gerados.`);
            onConcluida(concluida.id);
        } catch (e) {
            toast.error(e instanceof ApiError ? e.message : 'Não foi possível concluir a coleta');
            if (e instanceof ApiError && e.status === 409) {
                onConflito();
            }
        } finally {
            setConcluindo(false);
        }
    }

    return (
        <Dialog
            open={coleta !== null}
            onOpenChange={(aberto) => { if (!aberto && !concluindo) onFechar(); }}
        >
            <DialogContent>
                <form onSubmit={confirmar} className="space-y-4">
                    <DialogHeader>
                        <DialogTitle>Concluir coleta</DialogTitle>
                        <DialogDescription>
                            {coleta && (
                                <>
                                    {coleta.logradouro}, {coleta.numero} – {coleta.bairro}.
                                    Informe o peso recolhido de cada material.
                                </>
                            )}
                        </DialogDescription>
                    </DialogHeader>

                    {coleta?.materiais.map((m) => (
                        <div key={m.materialId} className="space-y-1">
                            <label htmlFor={`peso-${m.materialId}`} className="text-sm font-medium">
                                {m.material.nome} (kg)
                            </label>
                            <Input
                                id={`peso-${m.materialId}`}
                                type="number"
                                inputMode="decimal"
                                step="0.01"
                                min="0.01"
                                placeholder="0,00"
                                value={pesos[m.materialId] ?? ''}
                                onChange={(e) => alterarPeso(m.materialId, e.target.value)}
                                disabled={concluindo}
                                required
                            />
                        </div>
                    ))}

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onFechar} disabled={concluindo}>
                            Voltar
                        </Button>
                        <Button type="submit" disabled={!pesosValidos || concluindo}>
                            {concluindo ? 'Concluindo...' : 'Concluir coleta'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
