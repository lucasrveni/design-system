'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createContext, forwardRef, useContext, useEffect, useId, useRef, } from 'react';
import { classes } from './util.js';
const ContextoDoCampo = createContext({});
/**
 * As ligações entre rótulo, erro e controle. Use para pôr no `Campo` um controle de
 * outra biblioteca: `<Mascara {...useLigacoesDoCampo()} />`.
 */
export function useLigacoesDoCampo() {
    return useContext(ContextoDoCampo);
}
function Textos({ id, ajuda, erro }) {
    return (_jsxs(_Fragment, { children: [ajuda ? _jsx("span", { id: `${id}-ajuda`, className: "ds-campo-ajuda", children: ajuda }) : null, erro ? _jsx("span", { id: `${id}-erro`, className: "ds-campo-erro", children: erro }) : null] }));
}
function ligar(id, ajuda, erro, obrigatorio) {
    const descricao = [ajuda ? `${id}-ajuda` : '', erro ? `${id}-erro` : ''].filter(Boolean).join(' ');
    return {
        id,
        ...(obrigatorio ? { required: true } : {}),
        ...(erro ? { 'aria-invalid': true } : {}),
        ...(descricao ? { 'aria-describedby': descricao } : {}),
    };
}
function Asterisco() {
    return _jsx("span", { className: "ds-campo-asterisco", "aria-hidden": "true", children: " *" });
}
/** Rótulo, controle, ajuda e erro, já ligados para o leitor de tela. */
export function Campo({ rotulo, id, ajuda, erro, obrigatorio, aoLado, children }) {
    const gerado = useId();
    const idDoCampo = id ?? gerado;
    return (_jsxs("div", { className: "ds-campo", children: [_jsxs("div", { className: "ds-campo-topo", children: [_jsxs("label", { htmlFor: idDoCampo, className: "ds-campo-rotulo", children: [rotulo, obrigatorio ? _jsx(Asterisco, {}) : null] }), aoLado] }), _jsx(ContextoDoCampo.Provider, { value: ligar(idDoCampo, ajuda, erro, obrigatorio), children: children }), _jsx(Textos, { id: idDoCampo, ajuda: ajuda, erro: erro })] }));
}
export const Entrada = forwardRef(function Entrada({ className, ...resto }, ref) {
    return _jsx("input", { ...useLigacoesDoCampo(), ...resto, ref: ref, className: classes('ds-entrada', className) });
});
export const Selecao = forwardRef(function Selecao({ className, ...resto }, ref) {
    return _jsx("select", { ...useLigacoesDoCampo(), ...resto, ref: ref, className: classes('ds-entrada', className) });
});
export const AreaDeTexto = forwardRef(function AreaDeTexto({ className, rows = 4, ...resto }, ref) {
    return (_jsx("textarea", { ...useLigacoesDoCampo(), ...resto, rows: rows, ref: ref, className: classes('ds-entrada', 'ds-area-de-texto', className) }));
});
/** Uma caixa de marcar, como o aceite de um termo. */
export const Marcacao = forwardRef(function Marcacao({ rotulo, ajuda, erro, id, required, className, ...resto }, ref) {
    const gerado = useId();
    const idDoCampo = id ?? gerado;
    return (_jsxs("div", { className: classes('ds-campo', className), children: [_jsxs("label", { className: "ds-opcao", children: [_jsx("input", { ...ligar(idDoCampo, ajuda, erro, required), ...resto, ref: ref, type: "checkbox" }), _jsxs("span", { children: [rotulo, required ? _jsx(Asterisco, {}) : null] })] }), _jsx(Textos, { id: idDoCampo, ajuda: ajuda, erro: erro })] }));
});
/** Escolher uma entre poucas opções, todas à vista. Com muitas, use `Selecao`. */
export function Opcoes({ rotulo, opcoes, valor, aoMudar, id, nome, ajuda, erro, obrigatorio }) {
    const gerado = useId();
    const idDoCampo = id ?? gerado;
    const { 'aria-describedby': descricao } = ligar(idDoCampo, ajuda, erro);
    return (_jsxs("fieldset", { className: "ds-campo", "aria-describedby": descricao, children: [_jsxs("legend", { className: "ds-campo-rotulo", children: [rotulo, obrigatorio ? _jsx(Asterisco, {}) : null] }), opcoes.map((opcao, posicao) => (_jsxs("label", { className: "ds-opcao", children: [_jsx("input", { type: "radio", 
                        // O resumo de erros leva à primeira opção.
                        id: posicao === 0 ? idDoCampo : undefined, name: nome ?? gerado, value: opcao.valor, checked: opcao.valor === valor, disabled: opcao.desabilitada, required: obrigatorio, onChange: () => aoMudar(opcao.valor) }), _jsx("span", { children: opcao.rotulo })] }, opcao.valor))), _jsx(Textos, { id: idDoCampo, ajuda: ajuda, erro: erro })] }));
}
/** No topo do formulário, depois de tentar enviar. Recebe o foco quando aparece. */
export function ResumoDeErros({ erros, titulo }) {
    const caixa = useRef(null);
    const idDoTitulo = useId();
    const temErros = erros.length > 0;
    useEffect(() => {
        if (temErros)
            caixa.current?.focus();
    }, [temErros]);
    if (!temErros)
        return null;
    return (_jsx("div", { ref: caixa, className: "ds-aviso ds-tom-erro", role: "group", "aria-labelledby": idDoTitulo, tabIndex: -1, children: _jsxs("div", { className: "ds-aviso-conteudo", children: [_jsx("p", { id: idDoTitulo, className: "ds-aviso-titulo", children: titulo ?? (erros.length === 1 ? 'Falta corrigir 1 campo' : `Falta corrigir ${erros.length} campos`) }), _jsx("ul", { className: "ds-resumo-lista", children: erros.map(({ id, mensagem }) => (_jsx("li", { children: _jsx("a", { href: `#${id}`, onClick: (evento) => {
                                const campo = document.getElementById(id);
                                if (!campo)
                                    return;
                                evento.preventDefault();
                                campo.focus();
                            }, children: mensagem }) }, id))) })] }) }));
}
