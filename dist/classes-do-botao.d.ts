export type VarianteDoBotao = 'principal' | 'secundario' | 'texto' | 'perigo';
export interface AparenciaDoBotao {
    /** `principal` é a ação da tela: só um por tela. */
    variante?: VarianteDoBotao;
    /** Para dentro de tabelas. */
    pequeno?: boolean;
}
/** A aparência de botão para um link: `<Link className={classesDoBotao()}>`. */
export declare function classesDoBotao({ variante, pequeno }?: AparenciaDoBotao): string;
