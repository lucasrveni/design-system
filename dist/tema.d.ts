export type Tema = 'claro' | 'escuro' | 'auto';
/** O tema da página e a função que o troca e guarda. */
export declare function useTema(): {
    tema: Tema;
    mudarTema: (tema: Tema) => void;
};
export declare function SeletorDeTema({ rotulo }: {
    rotulo?: string;
}): import("react").JSX.Element;
