'use client';

import { useState } from 'react';
import { PageContainer } from '@/components/layout/page-container';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { api, ApiError } from '@/lib/api';
import Link from 'next/link';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const MATERIAIS = [
    { codigo: 'PLASTICO', nome: 'Plástico' },
    { codigo: 'PAPEL', nome: 'Papel' },
    { codigo: 'VIDRO', nome: 'Vidro' },
    { codigo: 'METAL', nome: 'Metal' },
    { codigo: 'ELETRONICO', nome: 'Eletrônico' },
];

function agoraLocal() {
    const agora = new Date();
    agora.setMinutes(agora.getMinutes() - agora.getTimezoneOffset());
    return agora.toISOString().slice(0, 16);
}

export default function NovaColetaPage() {
    const [logradouro, setLogradouro] = useState('');
    const [numero, setNumero] = useState('');
    const [complemento, setComplemento] = useState('');
    const [bairro, setBairro] = useState('');
    const [dataHora, setDataHora] = useState('');
    const [materiais, setMateriais] = useState<string[]>([]);
    const [observacoes, setObservacoes] = useState('');
    const [erro, setErro] = useState('');
    const [enviando, setEnviando] = useState(false);
    const router = useRouter();

    function alternarMaterial(codigo: string) {
        setMateriais((atuais) =>
            atuais.includes(codigo)
                ? atuais.filter((c) => c !== codigo)
                : [...atuais, codigo],
        );
    }

    function validar(): string | null {
        if (!logradouro.trim()) return 'Informe o logradouro';
        if (!numero.trim()) return 'Informe o número';
        if (!bairro.trim()) return 'Informe o bairro';
        if (!dataHora) return 'Informe a data e hora preferida';
        if (new Date(dataHora) <= new Date()) return 'A data e hora devem ser no futuro';
        if (materiais.length === 0) return 'Selecione pelo menos um material';
        return null;
    }

    async function handleSubmit(evento: React.FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro('');

        const mensagem = validar();
        if (mensagem) {
            setErro(mensagem);
            return;
        }

        setEnviando(true);
        try {
            await api('/coletas', {
                method: 'POST',
                body: JSON.stringify({
                    logradouro,
                    numero,
                    complemento: complemento || undefined,
                    bairro,
                    dataHoraPreferida: new Date(dataHora).toISOString(),
                    materiais,
                    observacoes: observacoes || undefined,
                }),
            });
            toast.success('Coleta agendada!', { description: 'Aguarde um catador aceitar.' });
            router.replace('/morador/coletas');
        } catch (falha) {
            setErro(falha instanceof ApiError ? falha.message : 'Não foi possível conectar ao servidor');
        } finally {
            setEnviando(false);
        }
    }

    return (
        <PageContainer
            title="Agendar coleta"
            description="Informe onde e quando retirar seus recicláveis"
            actions={
                <Link href="/morador/coletas" className={buttonVariants({ variant: 'outline' })}>
                    <ArrowLeft />
                    Voltar
                </Link>
            }
        >
            <Card className="max-w-2xl">
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                        <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
                            <Input placeholder="Rua / Avenida" required maxLength={150}
                                value={logradouro} onChange={(e) => setLogradouro(e.target.value)} />
                            <Input placeholder="Número" required maxLength={10}
                                value={numero} onChange={(e) => setNumero(e.target.value)} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Input placeholder="Complemento (opcional)" maxLength={100}
                                value={complemento} onChange={(e) => setComplemento(e.target.value)} />
                            <Input placeholder="Bairro" required maxLength={80}
                                value={bairro} onChange={(e) => setBairro(e.target.value)} />
                        </div>

                        <div className="space-y-1">
                            <label htmlFor="dataHora" className="text-sm font-medium">Data e hora preferida</label>
                            <Input id="dataHora" type="datetime-local" required min={agoraLocal()}
                                value={dataHora} onChange={(e) => setDataHora(e.target.value)} />
                        </div>

                        <fieldset className="space-y-2">
                            <legend className="text-sm font-medium">Materiais</legend>
                            <div className="flex flex-wrap gap-2">
                                {MATERIAIS.map((m) => (
                                    <Button key={m.codigo} type="button"
                                        variant={materiais.includes(m.codigo) ? 'default' : 'outline'}
                                        aria-pressed={materiais.includes(m.codigo)}
                                        onClick={() => alternarMaterial(m.codigo)}>
                                        {m.nome}
                                    </Button>
                                ))}
                            </div>
                        </fieldset>

                        <textarea placeholder="Observações (opcional)" rows={3}
                            className="w-full rounded-md border border-input bg-transparent px-2.5 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                            value={observacoes} onChange={(e) => setObservacoes(e.target.value)} />

                        {erro && (
                            <Alert variant="destructive">
                                <AlertCircle />
                                <AlertTitle>Não foi possível agendar</AlertTitle>
                                <AlertDescription>{erro}</AlertDescription>
                            </Alert>
                        )}
                        <Button type="submit" className="w-full" disabled={enviando}>
                            {enviando ? 'Agendando...' : 'Agendar coleta'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </PageContainer>
    );
}