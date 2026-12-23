import { type ReactNode } from 'react';
type Avisar = (texto: string) => void;
/** Fica uma vez só, em volta do sistema. Quem mostra o aviso é o `useAvisoRapido`. */
export declare function AvisosRapidos({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
/** Para dizer que deu certo: `avisar('Documento enviado')`. Erro vai em `Aviso`. */
export declare function useAvisoRapido(): Avisar;
export {};
