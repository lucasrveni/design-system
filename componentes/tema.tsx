'use client';

import { useEffect, useSyncExternalStore } from 'react';

import { Campo, Selecao } from './formulario.js';

export type Tema = 'claro' | 'escuro' | 'auto';

const CHAVE = 'ds-tema';
const NOMES: Record<Tema, string> = { claro: 'Claro', escuro: 'Escuro', auto: 'Igual ao aparelho' };

function valido(valor: string | null | undefined): Tema | null {
  return valor === 'claro' || valor === 'escuro' || valor === 'auto' ? valor : null;
}

function lerGuardado(): Tema | null {
  try {
    return valido(localStorage.getItem(CHAVE));
  } catch {
    return null; // Navegador sem armazenamento: vale só nesta visita.
  }
}

// Quem manda é o atributo do <html>, para todos os seletores da página concordarem.
const lerAtual = (): Tema => valido(document.documentElement.dataset.tema) ?? 'claro';

function acompanhar(avisar: () => void) {
  const observador = new MutationObserver(avisar);
  observador.observe(document.documentElement, { attributeFilter: ['data-tema'] });
  return () => observador.disconnect();
}

function mudarTema(tema: Tema) {
  document.documentElement.dataset.tema = tema;
  try {
    localStorage.setItem(CHAVE, tema);
  } catch {
    // Sem armazenamento, a escolha vale até fechar a página.
  }
}

/** O tema da página e a função que o troca e guarda. */
export function useTema(): { tema: Tema; mudarTema: (tema: Tema) => void } {
  const tema = useSyncExternalStore(acompanhar, lerAtual, () => 'claro' as const);

  useEffect(() => {
    const guardado = lerGuardado();
    if (guardado && guardado !== lerAtual()) document.documentElement.dataset.tema = guardado;
  }, []);

  return { tema, mudarTema };
}

export function SeletorDeTema({ rotulo = 'Aparência' }: { rotulo?: string }) {
  const { tema, mudarTema } = useTema();
  return (
    <Campo rotulo={rotulo}>
      <Selecao value={tema} onChange={(evento) => mudarTema(evento.target.value as Tema)}>
        {(Object.keys(NOMES) as Tema[]).map((opcao) => (
          <option key={opcao} value={opcao}>{NOMES[opcao]}</option>
        ))}
      </Selecao>
    </Campo>
  );
}
