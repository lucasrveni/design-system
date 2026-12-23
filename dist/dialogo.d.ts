import { type ReactNode } from 'react';
interface PropsJanela {
    aberto: boolean;
    aoFechar: () => void;
    titulo: ReactNode;
    descricao?: ReactNode;
    children?: ReactNode;
    /** Os botões. O principal vem por último. */
    acoes?: ReactNode;
}
export type PropsDialogo = PropsJanela;
/** Uma tarefa curta, sem sair da tela. */
export declare function Dialogo(props: PropsDialogo): import("react").JSX.Element;
/** Espiar o detalhe de uma linha, ou escolher filtros, sem perder a lista. */
export declare function PainelLateral(props: PropsDialogo): import("react").JSX.Element;
export interface PropsDialogoDeConfirmacao {
    aberto: boolean;
    aoFechar: () => void;
    /** Uma pergunta: "Publicar esta lista?" */
    titulo: ReactNode;
    /** O que vai acontecer, em uma ou duas frases. */
    children: ReactNode;
    /** O nome da ação: "Publicar lista". */
    acao: string;
    /** Pode devolver uma promessa: o diálogo espera por ela e só fecha se der certo. */
    aoConfirmar: () => void | Promise<unknown>;
    /** O ato não tem volta. */
    perigo?: boolean;
    voltar?: string;
    /** O texto para mostrar quando a ação falha. */
    mensagemDeErro?: (erro: unknown) => ReactNode;
}
export declare function DialogoDeConfirmacao({ aberto, aoFechar, titulo, children, acao, aoConfirmar, perigo, voltar, mensagemDeErro, }: PropsDialogoDeConfirmacao): import("react").JSX.Element;
export {};
