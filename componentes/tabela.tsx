'use client';

import { useEffect, useId, useRef, useState, type ReactNode, type TableHTMLAttributes } from 'react';

import { Botao } from './botao.js';
import { IconeAnterior, IconeProxima } from './icones.js';
import { classes } from './util.js';

export interface PropsTabela extends TableHTMLAttributes<HTMLTableElement> {
  /** O que a tabela mostra. */
  legenda: ReactNode;
  /** Mostra a legenda na tela. Sem isso, só o leitor de tela a lê. */
  legendaVisivel?: boolean;
  /** Mantém a primeira coluna à vista quando a tabela rola de lado. */
  fixarPrimeiraColuna?: boolean;
}

/** Use `<thead>` e `<tbody>` normais dentro. Célula de número leva `className="ds-numero"`. */
export function Tabela({
  legenda,
  legendaVisivel = false,
  fixarPrimeiraColuna = false,
  className,
  children,
  ...resto
}: PropsTabela) {
  const moldura = useRef<HTMLDivElement>(null);
  const id = useId();
  const [rola, definirRola] = useState(false);

  // Se a tabela não cabe, a moldura entra no Tab, para rolar também pelo teclado.
  useEffect(() => {
    const elemento = moldura.current!;
    const observador = new ResizeObserver(() => definirRola(elemento.scrollWidth > elemento.clientWidth));
    observador.observe(elemento);
    observador.observe(elemento.firstElementChild!);
    return () => observador.disconnect();
  }, []);

  return (
    <div
      ref={moldura}
      className="ds-tabela-moldura"
      {...(rola ? { role: 'region', 'aria-labelledby': id, tabIndex: 0 } : {})}
    >
      <table {...resto} className={classes('ds-tabela', fixarPrimeiraColuna && 'ds-tabela-fixa', className)}>
        <caption id={id} className={legendaVisivel ? 'ds-tabela-legenda' : 'ds-so-leitor'}>{legenda}</caption>
        {children}
      </table>
    </div>
  );
}

const numero = new Intl.NumberFormat('pt-BR');

export interface PropsPaginacao {
  /** A partir de 1. */
  pagina: number;
  porPagina: number;
  /** Quantos itens há ao todo. */
  total: number;
  aoMudarPagina: (pagina: number) => void;
  /** Sem ela, a pessoa não escolhe quantas linhas ver. */
  aoMudarPorPagina?: (porPagina: number) => void;
  /** O nome dos itens, no plural: "inscrições". */
  itens: string;
  carregando?: boolean;
}

export function Paginacao({
  pagina,
  porPagina,
  total,
  aoMudarPagina,
  aoMudarPorPagina,
  itens,
  carregando = false,
}: PropsPaginacao) {
  const id = useId();
  const primeiro = (pagina - 1) * porPagina + 1;
  const ultimo = Math.min(pagina * porPagina, total);
  const opcoes = [...new Set([25, 50, 100, porPagina])].sort((a, b) => a - b);

  return (
    <nav className="ds-paginacao" aria-label={`Páginas de ${itens}`}>
      {aoMudarPorPagina ? (
        <span className="ds-paginacao-grupo">
          <label htmlFor={id}>Linhas por página</label>
          <select
            id={id}
            className="ds-entrada ds-entrada-pequena"
            value={porPagina}
            onChange={(evento) => aoMudarPorPagina(Number(evento.target.value))}
          >
            {opcoes.map((opcao) => (
              <option key={opcao}>{opcao}</option>
            ))}
          </select>
        </span>
      ) : null}
      <span role="status">
        {total === 0
          ? `Sem ${itens}`
          : `${numero.format(primeiro)}–${numero.format(ultimo)} de ${numero.format(total)} ${itens}`}
      </span>
      <span className="ds-paginacao-grupo">
        <Botao pequeno disabled={carregando || pagina <= 1} onClick={() => aoMudarPagina(pagina - 1)}>
          <IconeAnterior />
          Anterior
        </Botao>
        <Botao pequeno disabled={carregando || ultimo >= total} onClick={() => aoMudarPagina(pagina + 1)}>
          Próxima
          <IconeProxima />
        </Botao>
      </span>
    </nav>
  );
}
