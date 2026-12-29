'use client';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { api, ErroApi, recado } from './api';
import { encerrado } from './status';
import type { Acompanhamento, Pedido, Produto, StatusPedido } from './tipos';

const consulta = (q: string) => [(avisar: () => void) => { const m = matchMedia(q); m.addEventListener('change', avisar); return () => m.removeEventListener('change', avisar); }, () => matchMedia(q).matches, () => false] as const;
const REDUZ = consulta('(prefers-reduced-motion: reduce)');
/** "Reduzir movimento" do sistema. No servidor é sempre falso, para a página gerada bater com a do navegador. */
export const useReduz = () => useSyncExternalStore(...REDUZ);
const ESTREITO = consulta('(max-width: 900px)'), FINO = consulta('(hover: hover) and (pointer: fine)');
/** Composição de celular. No servidor é sempre falso. */
export const useEstreito = () => useSyncExternalStore(...ESTREITO);
/** Tem mouse ou trackpad de verdade. */
export const useMouse = () => useSyncExternalStore(...FINO);

/** Lista de produtos, dividida entre as telas para não buscar de novo a cada troca de página. */
let guardados: Produto[] | null = null;
export function useProdutos() {
  const [produtos, setProdutos] = useState(guardados);
  const [erro, setErro] = useState<string | null>(null);
  const buscar = useCallback(async () => {
    setErro(null);
    try { guardados = await api.listarProdutos(); setProdutos(guardados); } catch (e) { setErro(recado(e)); }
  }, []);
  useEffect(() => { void buscar(); }, [buscar]);
  return { produtos, erro, buscar };
}

const INTERVALO = 4000, ESPERA_MAXIMA = 30_000;

/**
 * Pergunta o status a cada 4 s. Para com a aba escondida, volta na hora quando ela reaparece,
 * espaça as tentativas se a rede cair e encerra quando o pedido termina.
 */
export function useAcompanhamento(id: string) {
  const [dados, setDados] = useState<Acompanhamento | null>(null);
  const [erro, setErro] = useState<{ sumiu: boolean; texto: string } | null>(null);
  const [lidoEm, setLidoEm] = useState(0);
  const agora = useRef(() => {});

  useEffect(() => {
    let vivo = true, espera = INTERVALO, relogio: ReturnType<typeof setTimeout> | undefined, corte: AbortController | undefined;
    const perguntar = async () => {
      clearTimeout(relogio);
      corte?.abort();
      const este = (corte = new AbortController());
      let segue = true;
      try {
        const d = await api.acompanhar(id, este.signal);
        if (!vivo || este.signal.aborted) return;
        setDados(d); setErro(null); setLidoEm(Date.now());
        espera = INTERVALO;
        // terminou, mas ainda pode ter aviso na fila
        segue = !encerrado(d.status) || d.historico.some((h) => h.notificacoes.some((n) => n.situacao === 'na_fila'));
      } catch (e) {
        if (!vivo || este.signal.aborted) return;
        const sumiu = e instanceof ErroApi && e.codigo === 404;
        setErro({ sumiu, texto: recado(e) });
        espera = Math.min(espera * 2, ESPERA_MAXIMA);
        segue = !sumiu;
      }
      if (segue && !document.hidden) relogio = setTimeout(perguntar, espera);
    };
    const visibilidade = () => { if (document.hidden) clearTimeout(relogio); else void perguntar(); };
    agora.current = () => void perguntar();
    void perguntar();
    document.addEventListener('visibilitychange', visibilidade);
    return () => { vivo = false; clearTimeout(relogio); corte?.abort(); document.removeEventListener('visibilitychange', visibilidade); };
  }, [id]);

  return { dados, erro, lidoEm, atualizar: useCallback(() => agora.current(), []) };
}

/** A fila do painel. Relê a cada 4 s, ou mais depressa enquanto houver aviso saindo. */
export function usePedidos() {
  const [pedidos, setPedidos] = useState<Pedido[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const versao = useRef(0), agora = useRef(() => {});

  useEffect(() => {
    let vivo = true, relogio: ReturnType<typeof setTimeout> | undefined;
    const ler = async () => {
      clearTimeout(relogio);
      const v = versao.current;
      let espera = INTERVALO;
      try {
        const lista = await api.listarPedidos();
        if (!vivo) return;
        // resposta pedida antes de uma mudança feita aqui já nasceu velha
        if (v === versao.current) { setPedidos(lista); setErro(null); }
        if (lista.some((p) => p.historico.some((h) => h.notificacoes.some((n) => n.situacao === 'na_fila')))) espera = 1200;
      } catch (e) { if (vivo) setErro(recado(e)); espera = INTERVALO * 2; }
      if (vivo && !document.hidden) relogio = setTimeout(ler, espera);
    };
    const visibilidade = () => { if (document.hidden) clearTimeout(relogio); else void ler(); };
    agora.current = () => void ler();
    void ler();
    document.addEventListener('visibilitychange', visibilidade);
    return () => { vivo = false; clearTimeout(relogio); document.removeEventListener('visibilitychange', visibilidade); };
  }, []);

  /** Manda a mudança e troca só esse pedido na lista. Quem chama trata o erro. */
  const mudar = useCallback(async (id: string, status: StatusPedido) => {
    versao.current++;
    try {
      const novo = await api.mudarStatus(id, status);
      setPedidos((l) => l?.map((p) => (p.id === id ? novo : p)) ?? null);
    } finally { versao.current++; agora.current(); }
  }, []);
  return { pedidos, erro, mudar, ler: useCallback(() => agora.current(), []) };
}
