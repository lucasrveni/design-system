// Separado do botao.tsx para também funcionar em componente de servidor.

import { classes } from './util.js';

export type VarianteDoBotao = 'principal' | 'secundario' | 'texto' | 'perigo';

export interface AparenciaDoBotao {
  /** `principal` é a ação da tela: só um por tela. */
  variante?: VarianteDoBotao;
  /** Para dentro de tabelas. */
  pequeno?: boolean;
}

/** A aparência de botão para um link: `<Link className={classesDoBotao()}>`. */
export function classesDoBotao({ variante = 'secundario', pequeno }: AparenciaDoBotao = {}): string {
  return classes('ds-botao', `ds-botao-${variante}`, pequeno && 'ds-botao-pequeno');
}
