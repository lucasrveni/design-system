import { type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
interface LigacoesDoCampo {
    id?: string;
    required?: boolean;
    'aria-invalid'?: true;
    'aria-describedby'?: string;
}
/**
 * As ligações entre rótulo, erro e controle. Use para pôr no `Campo` um controle de
 * outra biblioteca: `<Mascara {...useLigacoesDoCampo()} />`.
 */
export declare function useLigacoesDoCampo(): LigacoesDoCampo;
export interface PropsCampo {
    rotulo: ReactNode;
    /** Informe quando for usar o `ResumoDeErros`. */
    id?: string;
    ajuda?: ReactNode;
    /** O que está errado e como resolver. */
    erro?: ReactNode;
    obrigatorio?: boolean;
    /** Um `Ajuda`, ao lado do rótulo. */
    aoLado?: ReactNode;
    /** Uma `Entrada`, `Selecao` ou `AreaDeTexto`. */
    children: ReactNode;
}
/** Rótulo, controle, ajuda e erro, já ligados para o leitor de tela. */
export declare function Campo({ rotulo, id, ajuda, erro, obrigatorio, aoLado, children }: PropsCampo): import("react").JSX.Element;
export declare const Entrada: import("react").ForwardRefExoticComponent<InputHTMLAttributes<HTMLInputElement> & import("react").RefAttributes<HTMLInputElement>>;
export declare const Selecao: import("react").ForwardRefExoticComponent<SelectHTMLAttributes<HTMLSelectElement> & import("react").RefAttributes<HTMLSelectElement>>;
export declare const AreaDeTexto: import("react").ForwardRefExoticComponent<TextareaHTMLAttributes<HTMLTextAreaElement> & import("react").RefAttributes<HTMLTextAreaElement>>;
export interface PropsMarcacao extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'> {
    rotulo: ReactNode;
    ajuda?: ReactNode;
    erro?: ReactNode;
}
/** Uma caixa de marcar, como o aceite de um termo. */
export declare const Marcacao: import("react").ForwardRefExoticComponent<PropsMarcacao & import("react").RefAttributes<HTMLInputElement>>;
export interface PropsOpcoes {
    rotulo: ReactNode;
    opcoes: {
        valor: string;
        rotulo: ReactNode;
        desabilitada?: boolean;
    }[];
    valor: string | null;
    aoMudar: (valor: string) => void;
    id?: string;
    nome?: string;
    ajuda?: ReactNode;
    erro?: ReactNode;
    obrigatorio?: boolean;
}
/** Escolher uma entre poucas opções, todas à vista. Com muitas, use `Selecao`. */
export declare function Opcoes({ rotulo, opcoes, valor, aoMudar, id, nome, ajuda, erro, obrigatorio }: PropsOpcoes): import("react").JSX.Element;
export interface PropsResumoDeErros {
    /** `id` é o mesmo do `Campo`. */
    erros: {
        id: string;
        mensagem: ReactNode;
    }[];
    titulo?: ReactNode;
}
/** No topo do formulário, depois de tentar enviar. Recebe o foco quando aparece. */
export declare function ResumoDeErros({ erros, titulo }: PropsResumoDeErros): import("react").JSX.Element | null;
export {};
