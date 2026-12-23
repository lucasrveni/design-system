'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef, useState } from 'react';
import { Botao } from './botao.js';
import { IconeAnterior, IconeProxima } from './icones.js';
import { classes } from './util.js';
/** Use `<thead>` e `<tbody>` normais dentro. Célula de número leva `className="ds-numero"`. */
export function Tabela({ legenda, legendaVisivel = false, fixarPrimeiraColuna = false, className, children, ...resto }) {
    const moldura = useRef(null);
    const id = useId();
    const [rola, definirRola] = useState(false);
    // Se a tabela não cabe, a moldura entra no Tab, para rolar também pelo teclado.
    useEffect(() => {
        const elemento = moldura.current;
        const observador = new ResizeObserver(() => definirRola(elemento.scrollWidth > elemento.clientWidth));
        observador.observe(elemento);
        observador.observe(elemento.firstElementChild);
        return () => observador.disconnect();
    }, []);
    return (_jsx("div", { ref: moldura, className: "ds-tabela-moldura", ...(rola ? { role: 'region', 'aria-labelledby': id, tabIndex: 0 } : {}), children: _jsxs("table", { ...resto, className: classes('ds-tabela', fixarPrimeiraColuna && 'ds-tabela-fixa', className), children: [_jsx("caption", { id: id, className: legendaVisivel ? 'ds-tabela-legenda' : 'ds-so-leitor', children: legenda }), children] }) }));
}
const numero = new Intl.NumberFormat('pt-BR');
export function Paginacao({ pagina, porPagina, total, aoMudarPagina, aoMudarPorPagina, itens, carregando = false, }) {
    const id = useId();
    const primeiro = (pagina - 1) * porPagina + 1;
    const ultimo = Math.min(pagina * porPagina, total);
    const opcoes = [...new Set([25, 50, 100, porPagina])].sort((a, b) => a - b);
    return (_jsxs("nav", { className: "ds-paginacao", "aria-label": `Páginas de ${itens}`, children: [aoMudarPorPagina ? (_jsxs("span", { className: "ds-paginacao-grupo", children: [_jsx("label", { htmlFor: id, children: "Linhas por p\u00E1gina" }), _jsx("select", { id: id, className: "ds-entrada ds-entrada-pequena", value: porPagina, onChange: (evento) => aoMudarPorPagina(Number(evento.target.value)), children: opcoes.map((opcao) => (_jsx("option", { children: opcao }, opcao))) })] })) : null, _jsx("span", { role: "status", children: total === 0
                    ? `Sem ${itens}`
                    : `${numero.format(primeiro)}–${numero.format(ultimo)} de ${numero.format(total)} ${itens}` }), _jsxs("span", { className: "ds-paginacao-grupo", children: [_jsxs(Botao, { pequeno: true, disabled: carregando || pagina <= 1, onClick: () => aoMudarPagina(pagina - 1), children: [_jsx(IconeAnterior, {}), "Anterior"] }), _jsxs(Botao, { pequeno: true, disabled: carregando || ultimo >= total, onClick: () => aoMudarPagina(pagina + 1), children: ["Pr\u00F3xima", _jsx(IconeProxima, {})] })] })] }));
}
