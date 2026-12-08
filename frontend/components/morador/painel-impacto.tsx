"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApiError } from "@/lib/api";
import { obterImpacto } from "@/lib/impacto";
import type { Impacto } from "@/types/impacto";

const numero = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

type Estado =
  | { status: "carregando" }
  | { status: "ok"; impacto: Impacto }
  | { status: "erro"; erro: unknown };

function Indicador({
  titulo,
  valor,
  unidade,
}: {
  titulo: string;
  valor: string;
  unidade: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{titulo}</CardDescription>
        <CardTitle className="text-3xl">
          {valor}{" "}
          <span className="text-base font-normal text-muted-foreground">
            {unidade}
          </span>
        </CardTitle>
      </CardHeader>
    </Card>
  );
}

function MensagemDeErro({ erro }: { erro: unknown }) {
  if (erro instanceof ApiError && erro.status === 401) {
    return (
      <p className="text-destructive">
        Sua sessão expirou.{" "}
        <Link href="/login" className="underline underline-offset-2">
          Entre novamente
        </Link>
        .
      </p>
    );
  }
  if (erro instanceof ApiError && erro.status === 403) {
    return (
      <p className="text-destructive">Este painel é exclusivo para moradores.</p>
    );
  }
  return (
    <p className="text-destructive">
      Não foi possível carregar o seu impacto agora. Tente novamente em instantes.
    </p>
  );
}

export function PainelImpacto() {
  const [estado, setEstado] = useState<Estado>({ status: "carregando" });

  useEffect(() => {
    let ativo = true;
    obterImpacto().then(
      (impacto) => {
        if (ativo) setEstado({ status: "ok", impacto });
      },
      (erro) => {
        if (ativo) setEstado({ status: "erro", erro });
      },
    );
    return () => {
      ativo = false;
    };
  }, []);

  if (estado.status === "carregando") {
    return <p className="text-muted-foreground">Carregando impacto...</p>;
  }

  if (estado.status === "erro") {
    return <MensagemDeErro erro={estado.erro} />;
  }

  const { impacto } = estado;

  return (
    <section className="space-y-4" aria-label="Impacto ambiental">
      <div className="grid gap-4 sm:grid-cols-3">
        <Indicador
          titulo="Material reciclado"
          valor={numero.format(impacto.totalKg)}
          unidade="kg"
        />
        <Indicador
          titulo="CO₂ evitado"
          valor={numero.format(impacto.co2EvitadoKg)}
          unidade="kg de CO₂"
        />
        <Indicador
          titulo="Pontos"
          valor={impacto.pontos.toLocaleString("pt-BR")}
          unidade="pts"
        />
      </div>

      {impacto.porMaterial.length === 0 ? (
        <p className="text-muted-foreground">
          Você ainda não tem coletas concluídas. Agende uma coleta para começar!
        </p>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Material</TableHead>
                <TableHead className="text-right">Reciclado (kg)</TableHead>
                <TableHead className="text-right">CO₂ evitado (kg)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {impacto.porMaterial.map((m) => (
                <TableRow key={m.codigo}>
                  <TableCell>{m.nome}</TableCell>
                  <TableCell className="text-right">
                    {numero.format(m.pesoKg)}
                  </TableCell>
                  <TableCell className="text-right">
                    {numero.format(m.co2EvitadoKg)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Estimativa de CO₂ evitado por kg reciclado, com fatores da EPA (WARM v16).
      </p>
    </section>
  );
}