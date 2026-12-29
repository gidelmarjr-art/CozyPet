import type { Api } from './contrato';
import { demo } from './demo';
import { http } from './http';

const endereco = process.env.NEXT_PUBLIC_API_URL;

/** Sem NEXT_PUBLIC_API_URL o site roda em demonstração, com um backend de mentira no navegador. */
export const demonstracao = !endereco;
/** `/api` é repassado para o backend em next.config.ts. */
export const api: Api = endereco ? http('/api') : demo;

export { ErroApi } from './contrato';
export const recado = (e: unknown) => (e instanceof Error ? e.message : 'Algo deu errado. Tente de novo.');
