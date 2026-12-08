import type { Material } from "@/types/material";

// Usado em Server Components, então não precisa de CORS.
// Na Vercel, BACKEND_URL é injetada pelo binding do serviço "backend" (só em runtime).
// Localmente, cai em API_URL ou no padrão da porta 3333.
const BACKEND_URL =
  process.env.BACKEND_URL ?? process.env.API_URL ?? "http://localhost:3333";

export async function listarMateriais(): Promise<Material[]> {
  const res = await fetch(new URL("/api/materiais", BACKEND_URL), {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Falha ao carregar o guia (HTTP ${res.status})`);
  }
  return res.json();
}
