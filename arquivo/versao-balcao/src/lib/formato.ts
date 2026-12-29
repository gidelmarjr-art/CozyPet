const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const reais = (centavos: number) => moeda.format(centavos / 100);

const FUSO = 'America/Sao_Paulo';
const soHora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: FUSO });
const soDia = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', timeZone: FUSO });
const chaveDia = new Intl.DateTimeFormat('en-CA', { timeZone: FUSO });

export const hora = (iso: string) => soHora.format(new Date(iso));
/** "hoje, 14:32", "ontem, 09:10" ou "27 de dez., 18:04". */
export function quando(iso: string, agora = new Date()) {
  const d = new Date(iso), ontem = new Date(agora.getTime() - 86_400_000), dia = chaveDia.format(d);
  const nome = dia === chaveDia.format(agora) ? 'hoje' : dia === chaveDia.format(ontem) ? 'ontem' : soDia.format(d);
  return `${nome}, ${soHora.format(d)}`;
}

/** Tempo de espera: "agora", "12 min", "3 h", "2 dias". */
export function ha(iso: string, agora = Date.now()) {
  const min = Math.floor((agora - new Date(iso).getTime()) / 60_000);
  if (min < 1) return 'agora';
  if (min < 60) return `${min} min`;
  if (min < 1440) return `${Math.floor(min / 60)} h`;
  return min < 2880 ? '1 dia' : `${Math.floor(min / 1440)} dias`;
}

export const plural = (n: number, um: string, varios = `${um}s`) => `${n} ${n === 1 ? um : varios}`;

/** (11) 98765-4321 enquanto a pessoa digita. */
export function telefone(texto: string) {
  const n = texto.replace(/\D/g, '').slice(0, 11);
  if (n.length < 3) return n;
  const corpo = n.slice(2), corte = corpo.length > 8 ? 5 : 4;
  return `(${n.slice(0, 2)}) ${corpo.length > corte ? `${corpo.slice(0, corte)}-${corpo.slice(corte)}` : corpo}`;
}

/** Aceita o código com ou sem traço, em qualquer caixa. */
export function lerCodigo(texto: string) {
  const c = texto.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^CP/, '');
  return c.length === 6 ? `CP-${c}` : null;
}
