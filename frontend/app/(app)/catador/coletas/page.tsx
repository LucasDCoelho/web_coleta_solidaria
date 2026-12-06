'use client';

import { useState } from 'react';
import { PageContainer } from '@/components/layout/page-container';
import { ColetasDisponiveis } from './_components/coletas-disponiveis';
import { ColetasEmAndamento } from './_components/coletas-em-andamento';

export default function ColetasCatadorPage() {
    // Muda a cada aceite. Como é a key de <ColetasEmAndamento>, o React recria
    // a seção e ela busca de novo as coletas aceitas.
    const [versaoEmAndamento, setVersaoEmAndamento] = useState(0);

    return (
        <PageContainer
            title="Coletas"
            description="Aceite coletas pendentes e conclua as que estão com você."
        >
            <ColetasEmAndamento key={versaoEmAndamento} />
            <ColetasDisponiveis onAceita={() => setVersaoEmAndamento((v) => v + 1)} />
        </PageContainer>
    );
}
