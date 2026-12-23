import { type ReactNode } from 'react';
export interface PropsAjuda {
    /** Completa "O que é…", o nome do botão para o leitor de tela. */
    assunto: string;
    /** O que é e como ler, em até 80 palavras. */
    children: ReactNode;
}
/** O botão ao lado de um termo difícil, que abre a explicação. */
export declare function Ajuda({ assunto, children }: PropsAjuda): import("react").JSX.Element;
