"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApiError } from "@/lib/api";
import { listarRanking } from "@/lib/ranking";
import type { PosicaoRanking } from "@/types/ranking";

type Estado =
  | { status: "carregando" }
  | { status: "ok"; ranking: PosicaoRanking[] }
  | { status: "erro"; sessaoExpirada: boolean };

export default function RankingPage() {
  const [estado, setEstado] = useState<Estado>({ status: "carregando" });

  useEffect(() => {
    let ativo = true;
    listarRanking(10).then(
      (ranking) => {
        if (ativo) setEstado({ status: "ok", ranking });
      },
      (erro) => {
        if (ativo) {
          setEstado({
            status: "erro",
            sessaoExpirada: erro instanceof ApiError && erro.status === 401,
          });
        }
      },
    );
    return () => {
      ativo = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Ranking de moradores</h1>
        <p className="text-muted-foreground">
          Quem mais reciclou: soma dos pontos das coletas concluídas.
        </p>
      </header>

      {estado.status === "carregando" && (
        <p className="text-muted-foreground">Carregando ranking...</p>
      )}

      {estado.status === "erro" && (
        <p className="text-destructive">
          {estado.sessaoExpirada ? (
            <>
              Sua sessão expirou.{" "}
              <Link href="/login" className="underline underline-offset-2">
                Entre novamente
              </Link>
              .
            </>
          ) : (
            "Não foi possível carregar o ranking agora. Tente novamente em instantes."
          )}
        </p>
      )}

      {estado.status === "ok" && estado.ranking.length === 0 && (
        <p className="text-muted-foreground">
          Ainda não há coletas concluídas. Agende uma coleta e suba no ranking!
        </p>
      )}

      {estado.status === "ok" && estado.ranking.length > 0 && (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-24">Posição</TableHead>
                <TableHead>Morador</TableHead>
                <TableHead className="text-right">Pontos</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {estado.ranking.map((item) => (
                <TableRow key={item.posicao}>
                  <TableCell className="font-medium">{item.posicao}º</TableCell>
                  <TableCell>{item.nome}</TableCell>
                  <TableCell className="text-right">
                    {item.pontos.toLocaleString("pt-BR")}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}