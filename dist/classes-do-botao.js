// Separado do botao.tsx para também funcionar em componente de servidor.
import { classes } from './util.js';
/** A aparência de botão para um link: `<Link className={classesDoBotao()}>`. */
export function classesDoBotao({ variante = 'secundario', pequeno } = {}) {
    return classes('ds-botao', `ds-botao-${variante}`, pequeno && 'ds-botao-pequeno');
}
