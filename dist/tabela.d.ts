import { type ReactNode, type TableHTMLAttributes } from 'react';
export interface PropsTabela extends TableHTMLAttributes<HTMLTableElement> {
    /** O que a tabela mostra. */
    legenda: ReactNode;
    /** Mostra a legenda na tela. Sem isso, só o leitor de tela a lê. */
    legendaVisivel?: boolean;
    /** Mantém a primeira coluna à vista quando a tabela rola de lado. */
    fixarPrimeiraColuna?: boolean;
}
/** Use `<thead>` e `<tbody>` normais dentro. Célula de número leva `className="ds-numero"`. */
export declare function Tabela({ legenda, legendaVisivel, fixarPrimeiraColuna, className, children, ...resto }: PropsTabela): import("react").JSX.Element;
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
export declare function Paginacao({ pagina, porPagina, total, aoMudarPagina, aoMudarPorPagina, itens, carregando, }: PropsPaginacao): import("react").JSX.Element;
