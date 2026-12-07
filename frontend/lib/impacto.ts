import { api } from "@/lib/api";
import type { Impacto } from "@/types/impacto";

// Rota protegida (JWT, perfil MORADOR): o id do morador vem do token, não da URL.
export function obterImpacto() {
  return api<Impacto>("/impacto");
}