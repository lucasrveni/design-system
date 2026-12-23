import { type ReactNode } from 'react';
type Formato = Intl.NumberFormatOptions;
interface PropsDeGrafico {
    /** Diz o que se vê, com o período: "Pedidos recebidos por mês, em 2027". */
    titulo: ReactNode;
    descricao?: ReactNode;
    /** Como escrever os números. Dinheiro: `{ style: 'currency', currency: 'BRL' }`. */
    formato?: Formato;
}
export interface SerieDoGrafico {
    nome: string;
    /** Um valor por categoria. `null` é "sem dado", e a linha se interrompe ali. */
    valores: (number | null)[];
}
export interface PropsGraficoDeLinhas extends PropsDeGrafico {
    /** O que vai no eixo de baixo: os meses, por exemplo. */
    categorias: string[];
    /** O nome dessa coluna na tabela: "Mês". */
    nomeDasCategorias: string;
    /** Até seis. */
    series: SerieDoGrafico[];
    /** A posição da primeira categoria que é previsão. Dali em diante, a linha é tracejada. */
    previsaoDesde?: number;
    /** Uma linha de referência, como um teto. */
    limite?: {
        nome: string;
        valor: number;
    };
    altura?: number;
}
/** Como um valor muda no tempo. Traz a tabela com os mesmos números. */
export declare function GraficoDeLinhas({ titulo, descricao, formato, categorias, nomeDasCategorias, series, previsaoDesde, limite, altura, }: PropsGraficoDeLinhas): import("react").JSX.Element;
export interface PropsGraficoDeBarras extends PropsDeGrafico {
    /** Na ordem em que devem aparecer. `null` é "sem dado". */
    itens: {
        rotulo: string;
        valor: number | null;
    }[];
}
/** Comparar valores entre si. Cada barra já traz o seu número escrito. */
export declare function GraficoDeBarras({ titulo, descricao, formato, itens }: PropsGraficoDeBarras): import("react").JSX.Element;
export {};
