import { type ButtonHTMLAttributes } from 'react';
import { type AparenciaDoBotao } from './classes-do-botao.js';
export interface PropsBotao extends ButtonHTMLAttributes<HTMLButtonElement>, AparenciaDoBotao {
    /** Mostra que está trabalhando e não aceita outro clique. O foco continua no botão. */
    carregando?: boolean;
}
export declare const Botao: import("react").ForwardRefExoticComponent<PropsBotao & import("react").RefAttributes<HTMLButtonElement>>;
