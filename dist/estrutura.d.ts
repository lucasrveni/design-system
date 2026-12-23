import { type ElementType, type ReactNode } from 'react';
export interface ItemDoMenu {
    rotulo: string;
    href: string;
    icone?: ReactNode;
}
export interface GrupoDoMenu {
    titulo?: string;
    itens: ItemDoMenu[];
}
export interface PropsEstruturaInterna {
    /** A marca ou o nome do sistema, no alto do menu. */
    sistema: ReactNode;
    /** Só o que a pessoa pode usar, na ordem do trabalho. */
    menu: GrupoDoMenu[];
    /** O endereço da página atual, para destacar o item dela. */
    caminho: string;
    /** O link do seu roteador, que recebe `href`. Sem ele, usa `<a>`. */
    link?: ElementType;
    /** Onde a pessoa está, à esquerda da barra do topo. */
    local?: ReactNode;
    /** O nome da pessoa e o botão de sair, à direita. */
    conta?: ReactNode;
    /** No pé do menu. */
    rodape?: ReactNode;
    children: ReactNode;
}
/** Menu lateral, barra do topo e conteúdo. Abaixo de 1024 px, o menu vira gaveta. */
export declare function EstruturaInterna({ sistema, menu, caminho, link, local, conta, rodape, children, }: PropsEstruturaInterna): import("react").JSX.Element;
