import type { HTMLAttributes, ReactNode } from 'react';

import { IconeAviso, IconeCerto, IconeErro, IconeGrave, IconeInfo, IconeNeutro, IconePasta } from './icones.js';
import { classes, type Tom } from './util.js';

const ICONES: Record<Tom, () => ReactNode> = {
  sucesso: IconeCerto,
  informacao: IconeInfo,
  aviso: IconeAviso,
  grave: IconeGrave,
  erro: IconeErro,
  neutro: IconeNeutro,
};

const NOMES: Record<Tom, string> = {
  sucesso: 'Sucesso',
  informacao: 'Informação',
  aviso: 'Atenção',
  grave: 'Grave',
  erro: 'Erro',
  neutro: 'Observação',
};

function iconeDoTom(tom: Tom, icone: ReactNode): ReactNode {
  const Padrao = ICONES[tom];
  return icone ?? <Padrao />;
}

export interface PropsSelo extends HTMLAttributes<HTMLSpanElement> {
  tom: Tom;
  /** Troca o ícone do tom. Um selo sempre tem ícone. */
  icone?: ReactNode;
  children: ReactNode;
}

/** A situação de um registro, com cor, ícone e texto. */
export function Selo({ tom, icone, children, className, ...resto }: PropsSelo) {
  return (
    <span {...resto} className={classes('ds-selo', `ds-tom-${tom}`, className)}>
      {iconeDoTom(tom, icone)}
      {children}
    </span>
  );
}

export interface PropsAviso {
  tom?: Tom;
  titulo?: ReactNode;
  icone?: ReactNode;
  /** O que aconteceu, o que isso muda e o que fazer. */
  children?: ReactNode;
  /** O botão ou link que resolve. */
  acao?: ReactNode;
}

/** Informação que precisa ficar na tela. Erro é lido na hora pelo leitor de tela. */
export function Aviso({ tom = 'informacao', titulo, icone, children, acao }: PropsAviso) {
  return (
    <div className={classes('ds-aviso', `ds-tom-${tom}`)} role={tom === 'erro' ? 'alert' : 'status'}>
      {iconeDoTom(tom, icone)}
      <div className="ds-aviso-conteudo">
        <span className="ds-so-leitor">{NOMES[tom]}: </span>
        {titulo ? <p className="ds-aviso-titulo">{titulo}</p> : null}
        {children ? <div>{children}</div> : null}
        {acao ? <div className="ds-acoes">{acao}</div> : null}
      </div>
    </div>
  );
}

export interface PropsVazio {
  /** O que falta: "Nenhuma inscrição ainda". */
  titulo: ReactNode;
  children?: ReactNode;
  /** O botão para começar. */
  acao?: ReactNode;
  icone?: ReactNode;
}

/** No lugar de uma lista sem nada. */
export function Vazio({ titulo, children, acao, icone }: PropsVazio) {
  return (
    <div className="ds-cartao ds-vazio">
      {icone ?? <IconePasta />}
      <p className="ds-vazio-titulo">{titulo}</p>
      {children ? <div className="ds-vazio-texto">{children}</div> : null}
      {acao}
    </div>
  );
}

/** No lugar do conteúdo enquanto ele não chega. */
export function Carregando({ linhas = 3, texto = 'Carregando…' }: { linhas?: number; texto?: string }) {
  return (
    <div className="ds-carregando" role="status">
      <span className="ds-so-leitor">{texto}</span>
      {Array.from({ length: linhas }, (_, i) => (
        <span key={i} className="ds-carregando-linha" />
      ))}
    </div>
  );
}

export interface PropsCartao extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  titulo?: ReactNode;
  /** O nível do título na página. */
  nivel?: 2 | 3 | 4;
}

export function Cartao({ titulo, nivel = 2, className, children, ...resto }: PropsCartao) {
  const Titulo = `h${nivel}` as const;
  return (
    <section {...resto} className={classes('ds-cartao', className)}>
      {titulo ? <Titulo className="ds-cartao-titulo">{titulo}</Titulo> : null}
      {children}
    </section>
  );
}
