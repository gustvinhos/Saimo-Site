/**
 * Controle parental: a senha que libera o conteúdo adulto. Padrão 0000, trocável
 * nos Ajustes; vale para o aparelho todo (não é de perfil). No perfil Kids o
 * conteúdo adulto nunca destranca, nem com a senha.
 */
import { sha256 } from './sha256';
import { ehKids } from './kids';

export const SENHA_PADRAO = '0000';
const CHAVE = 'saimo-parental-senha';
const CHAVE_EM = 'saimo-parental-em';

const hash = (senha: string) => sha256(`saimo-parental:${senha}`);

export function conferirSenha(senha: string): boolean {
  if (ehKids()) return false;
  let guardada: string | null = null;
  try { guardada = localStorage.getItem(CHAVE); } catch { /* sem armazenamento */ }
  return guardada ? hash(senha) === guardada : senha === SENHA_PADRAO;
}

export function senhaEhPadrao(): boolean {
  try { return !localStorage.getItem(CHAVE); } catch { return true; }
}

/** Troca a senha (a atual tem de conferir). Nova: 4 números. */
export function trocarSenha(atual: string, nova: string): boolean {
  if (!conferirSenha(atual) || !/^\d{4}$/.test(nova)) return false;
  try {
    localStorage.setItem(CHAVE, hash(nova));
    localStorage.setItem(CHAVE_EM, String(Date.now()));
  } catch { return false; }
  ouvintes.forEach((f) => f());
  return true;
}

const ouvintes = new Set<() => void>();
export function aoTrocarSenha(f: () => void) { ouvintes.add(f); return () => { ouvintes.delete(f); }; }

/** Para a conta: a senha trocada vale em todos os aparelhos. Trocada antes desta versão: data 1. */
export function parentalParaConta(): { senha: string; em: number } | undefined {
  try {
    const senha = localStorage.getItem(CHAVE);
    return senha ? { senha, em: Number(localStorage.getItem(CHAVE_EM)) || 1 } : undefined;
  } catch { return undefined; }
}

export function aplicarParentalDaConta(p: unknown) {
  const o = p as { senha?: unknown; em?: unknown } | null | undefined;
  if (!o || typeof o.senha !== 'string' || !/^[0-9a-f]{64}$/.test(o.senha)) return;
  const daqui = parentalParaConta();
  if (daqui && !(Number(o.em) > daqui.em)) return;
  try {
    localStorage.setItem(CHAVE, o.senha);
    localStorage.setItem(CHAVE_EM, String(Number(o.em) || 1));
  } catch { /* sem armazenamento */ }
}
