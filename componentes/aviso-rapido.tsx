'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { IconeCerto, IconeFechar } from './icones.js';
import { depoisDaTransicao } from './util.js';

type Avisar = (texto: string) => void;

const Contexto = createContext<Avisar | null>(null);
const DURACAO = 5000;

function Item({ texto, aoFechar }: { texto: string; aoFechar: () => void }) {
  const [parado, definirParado] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);

  const sair = useCallback(() => {
    const elemento = caixa.current;
    if (!elemento) return;
    elemento.dataset.saindo = '';
    depoisDaTransicao(elemento, aoFechar);
  }, [aoFechar]);

  // Com o ponteiro ou o foco em cima, espera: a pessoa está lendo.
  useEffect(() => {
    if (parado) return;
    const espera = setTimeout(sair, DURACAO);
    return () => clearTimeout(espera);
  }, [parado, sair]);

  return (
    <div
      ref={caixa}
      className="ds-aviso-rapido ds-tom-sucesso"
      onMouseEnter={() => definirParado(true)}
      onMouseLeave={() => definirParado(false)}
      onFocus={() => definirParado(true)}
      onBlur={() => definirParado(false)}
    >
      <IconeCerto />
      <span>{texto}</span>
      <button type="button" className="ds-fechar" aria-label="Fechar aviso" onClick={sair}>
        <IconeFechar />
      </button>
    </div>
  );
}

/** Fica uma vez só, em volta do sistema. Quem mostra o aviso é o `useAvisoRapido`. */
export function AvisosRapidos({ children }: { children: ReactNode }) {
  const [avisos, definirAvisos] = useState<{ id: number; texto: string; fechar: () => void }[]>([]);

  const avisar = useCallback<Avisar>((texto) => {
    definirAvisos((atuais) => {
      const id = (atuais[atuais.length - 1]?.id ?? 0) + 1;
      const fechar = () => definirAvisos((lista) => lista.filter((aviso) => aviso.id !== id));
      return [...atuais, { id, texto, fechar }];
    });
  }, []);

  return (
    <Contexto.Provider value={avisar}>
      {children}
      <div className="ds-avisos-rapidos" role="status">
        {avisos.map((aviso) => (
          <Item key={aviso.id} texto={aviso.texto} aoFechar={aviso.fechar} />
        ))}
      </div>
    </Contexto.Provider>
  );
}

/** Para dizer que deu certo: `avisar('Documento enviado')`. Erro vai em `Aviso`. */
export function useAvisoRapido(): Avisar {
  const avisar = useContext(Contexto);
  if (!avisar) throw new Error('useAvisoRapido precisa de <AvisosRapidos> em volta.');
  return avisar;
}
