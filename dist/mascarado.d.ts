import { type InputHTMLAttributes } from 'react';
type PropsDaEntrada = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max'>;
export interface PropsEntradaComMascara extends PropsDaEntrada {
    mascara: 'cpf' | 'cnpj' | 'cep' | 'telefone';
    /** Sem pontuação, como vai para o banco. */
    valor: string;
    /** Recebe o valor sem pontuação. */
    aoMudar: (valor: string) => void;
}
/** Mostra com pontuação e guarda sem. Vai dentro de um `Campo`. */
export declare const EntradaComMascara: import("react").ForwardRefExoticComponent<PropsEntradaComMascara & import("react").RefAttributes<HTMLInputElement>>;
export interface PropsEntradaDeData extends PropsDaEntrada {
    /** No formato `2027-03-10`, ou vazio. */
    valor: string;
    /**
     * Recebe a data como `2027-03-10`. Vem vazia enquanto a data não está completa ou não
     * existe; o segundo valor traz o que a pessoa digitou, para saber qual dos casos é.
     */
    aoMudar: (valor: string, digitado: string) => void;
    /** A primeira data que o calendário oferece. A regra continua com quem confere o formulário. */
    minima?: string;
    maxima?: string;
}
/** Digitar `dd/mm/aaaa` ou escolher no calendário do aparelho. Vai dentro de um `Campo`. */
export declare const EntradaDeData: import("react").ForwardRefExoticComponent<PropsEntradaDeData & import("react").RefAttributes<HTMLInputElement>>;
export {};
