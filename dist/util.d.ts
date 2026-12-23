import { useLayoutEffect } from 'react';
export type Tom = 'sucesso' | 'informacao' | 'aviso' | 'grave' | 'erro' | 'neutro';
export declare function classes(...nomes: (string | false | null | undefined)[]): string;
/** O React 18 reclama de useLayoutEffect no servidor. Lá, nenhum dos dois roda. */
export declare const useEfeitoDeLayout: typeof useLayoutEffect;
