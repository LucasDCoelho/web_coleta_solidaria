import { api } from "@/lib/api";
import type { PosicaoRanking } from "@/types/ranking";

// Rota protegida (JWT): o api() já envia o token guardado no localStorage.
export function listarRanking(limite = 10) {
  return api<PosicaoRanking[]>(`/ranking?limite=${limite}`);
}