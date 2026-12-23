import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { IconeAviso, IconeCerto, IconeErro, IconeGrave, IconeInfo, IconeNeutro, IconePasta } from './icones.js';
import { classes } from './util.js';
const ICONES = {
    sucesso: IconeCerto,
    informacao: IconeInfo,
    aviso: IconeAviso,
    grave: IconeGrave,
    erro: IconeErro,
    neutro: IconeNeutro,
};
const NOMES = {
    sucesso: 'Sucesso',
    informacao: 'Informação',
    aviso: 'Atenção',
    grave: 'Grave',
    erro: 'Erro',
    neutro: 'Observação',
};
function iconeDoTom(tom, icone) {
    const Padrao = ICONES[tom];
    return icone ?? _jsx(Padrao, {});
}
/** A situação de um registro, com cor, ícone e texto. */
export function Selo({ tom, icone, children, className, ...resto }) {
    return (_jsxs("span", { ...resto, className: classes('ds-selo', `ds-tom-${tom}`, className), children: [iconeDoTom(tom, icone), children] }));
}
/** Informação que precisa ficar na tela. Erro é lido na hora pelo leitor de tela. */
export function Aviso({ tom = 'informacao', titulo, icone, children, acao }) {
    return (_jsxs("div", { className: classes('ds-aviso', `ds-tom-${tom}`), role: tom === 'erro' ? 'alert' : 'status', children: [iconeDoTom(tom, icone), _jsxs("div", { className: "ds-aviso-conteudo", children: [_jsxs("span", { className: "ds-so-leitor", children: [NOMES[tom], ": "] }), titulo ? _jsx("p", { className: "ds-aviso-titulo", children: titulo }) : null, children ? _jsx("div", { children: children }) : null, acao ? _jsx("div", { className: "ds-acoes", children: acao }) : null] })] }));
}
/** No lugar de uma lista sem nada. */
export function Vazio({ titulo, children, acao, icone }) {
    return (_jsxs("div", { className: "ds-cartao ds-vazio", children: [icone ?? _jsx(IconePasta, {}), _jsx("p", { className: "ds-vazio-titulo", children: titulo }), children ? _jsx("div", { className: "ds-vazio-texto", children: children }) : null, acao] }));
}
/** No lugar do conteúdo enquanto ele não chega. */
export function Carregando({ linhas = 3, texto = 'Carregando…' }) {
    return (_jsxs("div", { className: "ds-carregando", role: "status", children: [_jsx("span", { className: "ds-so-leitor", children: texto }), Array.from({ length: linhas }, (_, i) => (_jsx("span", { className: "ds-carregando-linha" }, i)))] }));
}
export function Cartao({ titulo, nivel = 2, className, children, ...resto }) {
    const Titulo = `h${nivel}`;
    return (_jsxs("section", { ...resto, className: classes('ds-cartao', className), children: [titulo ? _jsx(Titulo, { className: "ds-cartao-titulo", children: titulo }) : null, children] }));
}
