'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, Lightbulb, Sparkles } from 'lucide-react';
import { PageContainer } from '@/components/layout/page-container';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { api, ApiError } from '@/lib/api';



interface Classificacao {
    categoria: string;
    dica: string;
}

const NOMES_CATEGORIAS: Record<string, string> = {
    PLASTICO: 'Plástico',
    PAPEL: 'Papel',
    VIDRO: 'Vidro',
    METAL: 'Metal',
    ELETRONICO: 'Eletrônico',
    NAO_RECICLAVEL: 'Não reciclável',
};

const MAX_CARACTERES = 300;

export default function DescartePage() {
    const [descricao, setDescricao] = useState('');
    const [resultado, setResultado] = useState<Classificacao | null>(null);
    const [erro, setErro] = useState('');
    const [consultando, setConsultando] = useState(false);

    async function handleSubmit(evento: React.FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro('');
        setResultado(null);

        if (descricao.trim().length < 3) {
            setErro('Descreva o objeto com pelo menos 3 caracteres');
            return;
        }

        setConsultando(true);
        try {
            // A chamada à LLM acontece no backend; o front só conversa com a nossa API
            const resposta = await api<Classificacao>('/ia/classificar', {
                method: 'POST',
                body: JSON.stringify({ descricao: descricao.trim() }),
            });
            setResultado(resposta);
        } catch (falha) {
            setErro(falha instanceof ApiError ? falha.message : 'Não foi possível conectar ao servidor');
        } finally {
            setConsultando(false);
        }
    }

    const reciclavel = resultado && resultado.categoria !== 'NAO_RECICLAVEL';

    return (
        <PageContainer
            title="Onde descarto?"
            description="Descreva um objeto e o assistente indica em qual categoria ele deve ser separado"
        >
            <Card className="max-w-2xl">
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                        <div className="space-y-1">
                            <label htmlFor="descricao" className="text-sm font-medium">Objeto</label>
                            <Input id="descricao" placeholder="Ex.: pote de margarina, caixa de pizza, pilha usada"
                                maxLength={MAX_CARACTERES} value={descricao}
                                onChange={(e) => setDescricao(e.target.value)} />
                            <p className="text-right text-xs text-muted-foreground">
                                {descricao.length}/{MAX_CARACTERES}
                            </p>
                        </div>

                        {erro && (
                            <Alert variant="destructive">
                                <AlertCircle />
                                <AlertTitle>Não foi possível consultar</AlertTitle>
                                <AlertDescription>{erro}</AlertDescription>
                            </Alert>
                        )}

                        <Button type="submit" className="w-full" disabled={consultando}>
                            <Sparkles />
                            {consultando ? 'Consultando assistente...' : 'Descobrir categoria'}
                        </Button>
                    </form>

                    {resultado && (
                        <div aria-live="polite" className="mt-6 space-y-3 rounded-lg border p-4">
                            <p className="text-sm text-muted-foreground">Categoria sugerida</p>
                            <p className="text-xl font-semibold">
                                {NOMES_CATEGORIAS[resultado.categoria] ?? resultado.categoria}
                            </p>
                            <p className="flex gap-2 text-sm">
                                <Lightbulb className="size-4 shrink-0 text-muted-foreground" />
                                {resultado.dica}
                            </p>
                            {reciclavel && (
                                <Link href="/morador/coletas/nova" className={buttonVariants({ variant: 'outline' })}>
                                    Agendar uma coleta
                                </Link>
                            )}
                            <p className="text-xs text-muted-foreground">
                                Sugestão gerada por IA. Em caso de dúvida, confira as orientações do ponto de coleta.
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </PageContainer>
    );
}
