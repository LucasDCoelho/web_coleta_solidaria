import { PainelImpacto } from "@/components/morador/painel-impacto";

export default function MoradorPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Meu painel</h1>
        <p className="text-muted-foreground">
          Acompanhe o impacto das suas coletas.
        </p>
      </header>

      <PainelImpacto />
    </div>
  );
}