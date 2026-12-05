import { Suspense } from "react";
import {
  Container,
  Cpu,
  CupSoda,
  FileText,
  Recycle,
  Wine,
  type LucideIcon,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { listarMateriais } from "@/lib/materiais";
import type { Material } from "@/types/material";

// Nomes de ícone gravados no banco (coluna materiais.icone) -> componente do lucide-react.
const ICONES: Record<string, LucideIcon> = {
  "cup-soda": CupSoda,
  "file-text": FileText,
  wine: Wine,
  container: Container,
  cpu: Cpu,
};

async function ListaMateriais() {
  let materiais: Material[] = [];
  let erro = false;

  try {
    materiais = await listarMateriais();
  } catch {
    erro = true;
  }

  return (
    <>
      {erro && (
        <p className="text-destructive">
          Não foi possível carregar o guia agora. Tente novamente em instantes.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {materiais.map((m) => {
          const Icone = ICONES[m.icone] ?? Recycle;
          return (
            <Card key={m.id}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icone className="size-5" aria-hidden />
                  </span>
                  <CardTitle>{m.nome}</CardTitle>
                </div>
                <CardDescription>{m.descricao}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <h2 className="font-medium">Como separar</h2>
                  <p className="text-muted-foreground">{m.comoSeparar}</p>
                </div>
                <div>
                  <h2 className="font-medium">O que não vai junto</h2>
                  <p className="text-muted-foreground">{m.naoAceito}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </>
  );
}

export default function GuiaPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Guia de separação</h1>
        <p className="text-muted-foreground">
          Veja como separar cada tipo de material reciclável antes da coleta.
        </p>
      </header>

      <Suspense
        fallback={<p className="text-muted-foreground">Carregando guia...</p>}
      >
        <ListaMateriais />
      </Suspense>
    </main>
  );
}