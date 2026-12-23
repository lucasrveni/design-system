import { useEffect, useLayoutEffect } from 'react';

export type Tom = 'sucesso' | 'informacao' | 'aviso' | 'grave' | 'erro' | 'neutro';

export function classes(...nomes: (string | false | null | undefined)[]): string {
  return nomes.filter(Boolean).join(' ');
}

/** O React 18 reclama de useLayoutEffect no servidor. Lá, nenhum dos dois roda. */
export const useEfeitoDeLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;
