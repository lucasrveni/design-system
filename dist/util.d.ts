import { useLayoutEffect } from 'react';
export type Tom = 'sucesso' | 'informacao' | 'aviso' | 'grave' | 'erro' | 'neutro';
export declare function classes(...nomes: (string | false | null | undefined)[]): string;
/**
 * Espera a transição que acabou de começar no elemento e só então chama `fazer`. Sem
 * transição, chama na hora. Devolve como desistir.
 */
export declare function depoisDaTransicao(elemento: HTMLElement, fazer: () => void): () => void;
/** O React 18 reclama de useLayoutEffect no servidor. Lá, nenhum dos dois roda. */
export declare const useEfeitoDeLayout: typeof useLayoutEffect;
