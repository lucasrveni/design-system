import { useEffect, useLayoutEffect } from 'react';
export function classes(...nomes) {
    return nomes.filter(Boolean).join(' ');
}
/**
 * Espera a transição que acabou de começar no elemento e só então chama `fazer`. Sem
 * transição, chama na hora. Devolve como desistir.
 */
export function depoisDaTransicao(elemento, fazer) {
    const transicoes = elemento.getAnimations?.() ?? [];
    if (transicoes.length === 0) {
        fazer();
        return () => { };
    }
    let vale = true;
    void Promise.allSettled(transicoes.map(({ finished }) => finished)).then(() => {
        if (vale)
            fazer();
    });
    return () => {
        vale = false;
    };
}
/** O React 18 reclama de useLayoutEffect no servidor. Lá, nenhum dos dois roda. */
export const useEfeitoDeLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;
