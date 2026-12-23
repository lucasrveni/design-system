import type { HTMLAttributes, ReactNode } from 'react';
import { type Tom } from './util.js';
export interface PropsSelo extends HTMLAttributes<HTMLSpanElement> {
    tom: Tom;
    /** Troca o ícone do tom. Um selo sempre tem ícone. */
    icone?: ReactNode;
    children: ReactNode;
}
/** A situação de um registro, com cor, ícone e texto. */
export declare function Selo({ tom, icone, children, className, ...resto }: PropsSelo): import("react").JSX.Element;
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
export declare function Aviso({ tom, titulo, icone, children, acao }: PropsAviso): import("react").JSX.Element;
export interface PropsVazio {
    /** O que falta: "Nenhuma inscrição ainda". */
    titulo: ReactNode;
    children?: ReactNode;
    /** O botão para começar. */
    acao?: ReactNode;
    icone?: ReactNode;
}
/** No lugar de uma lista sem nada. */
export declare function Vazio({ titulo, children, acao, icone }: PropsVazio): import("react").JSX.Element;
/** No lugar do conteúdo enquanto ele não chega. */
export declare function Carregando({ linhas, texto }: {
    linhas?: number;
    texto?: string;
}): import("react").JSX.Element;
export interface PropsCartao extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
    titulo?: ReactNode;
    /** O nível do título na página. */
    nivel?: 2 | 3 | 4;
}
export declare function Cartao({ titulo, nivel, className, children, ...resto }: PropsCartao): import("react").JSX.Element;
