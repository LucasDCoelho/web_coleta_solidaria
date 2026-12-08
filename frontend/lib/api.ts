// Na Vercel front e API dividem o domínio, então o padrão é o caminho relativo /api.
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "/api";

export class ApiError extends Error {
    constructor(public status: number, message: string) {
        super(message);
    }
}

export async function api<T>(caminho: string, opcoes: RequestInit = {}): Promise<T> {
    const token = localStorage.getItem('token');

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const resposta = await fetch(`${API_URL}${caminho}`, { ...opcoes, headers });
    const corpo = await resposta.json().catch(() => null);

    if (!resposta.ok) {
        const mensagem = (Array.isArray(corpo?.message) ? corpo.message.join(', ') : corpo?.message) ?? 'Erro inesperado';
        throw new ApiError(resposta.status, mensagem);
    }

    return corpo as T;
}