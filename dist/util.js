import { useEffect, useLayoutEffect } from 'react';
export function classes(...nomes) {
    return nomes.filter(Boolean).join(' ');
}
/** O React 18 reclama de useLayoutEffect no servidor. Lá, nenhum dos dois roda. */
export const useEfeitoDeLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;
