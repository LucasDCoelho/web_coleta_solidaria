import type { Material } from "@/types/material";

// Usado em Server Components, então não precisa de CORS.
const API_URL = process.env.API_URL ?? "http://localhost:3333";

export async function listarMateriais(): Promise<Material[]> {
  const res = await fetch(`${API_URL}/materiais`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Falha ao carregar o guia (HTTP ${res.status})`);
  }
  return res.json();
}