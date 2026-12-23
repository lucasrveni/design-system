'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useRef, useState } from 'react';
import { Tabela } from './tabela.js';
import { useEfeitoDeLayout } from './util.js';
// Um símbolo por série, para não depender da cor.
const SIMBOLOS = [
    'M-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0z',
    'M-4-4h8v8h-8z',
    'M0-5 5 4H-5z',
    'M0-5.5 5.5 0 0 5.5-5.5 0z',
    'M0 5 5-4H-5z',
    'M-2-5h4v3h3v4H2v3h-4V2h-3v-4h3z',
];
const cor = (posicao) => `var(--ds-serie-${posicao + 1})`;
const LETRA = 7;
const TOPO = 12;
/** De quatro a seis marcas redondas que cobrem os valores, sempre com o zero. */
function marcasDoEixo(valores) {
    const menor = Math.min(0, ...valores);
    const maior = Math.max(0, ...valores);
    const bruto = (maior - menor || 1) / 5;
    const potencia = 10 ** Math.floor(Math.log10(bruto));
    const passo = [1, 2, 2.5, 5, 10].map((n) => n * potencia).find((n) => n >= bruto * 0.999);
    const primeira = Math.floor(menor / passo + 1e-9);
    const ultima = Math.max(primeira + 1, Math.ceil(maior / passo - 1e-9));
    return Array.from({ length: ultima - primeira + 1 }, (_, i) => Number(((primeira + i) * passo).toPrecision(12)));
}
function escreverEixo(marcas, formato) {
    const grande = Math.max(...marcas.map(Math.abs)) >= 10000;
    const curto = new Intl.NumberFormat('pt-BR', {
        ...formato,
        ...(grande ? { notation: 'compact' } : {}),
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    });
    return (valor) => curto.format(valor);
}
function Simbolo({ serie, x, y, grande }) {
    return (_jsx("path", { className: "ds-grafico-ponto", d: SIMBOLOS[serie], transform: `translate(${x} ${y})${grande ? ' scale(1.4)' : ''}`, fill: cor(serie) }));
}
/** Como um valor muda no tempo. Traz a tabela com os mesmos números. */
export function GraficoDeLinhas({ titulo, descricao, formato, categorias, nomeDasCategorias, series, previsaoDesde = Infinity, limite, altura = 280, }) {
    const id = useId();
    const area = useRef(null);
    const [largura, definirLargura] = useState(0);
    const [aberta, definirAberta] = useState(null);
    // O desenho depende da largura, então só existe no navegador. No servidor sai a tabela.
    useEfeitoDeLayout(() => {
        const elemento = area.current;
        const observador = new ResizeObserver(() => definirLargura(elemento.clientWidth));
        observador.observe(elemento);
        return () => observador.disconnect();
    }, []);
    const completo = new Intl.NumberFormat('pt-BR', formato);
    const escrever = (valor) => (valor == null ? 'Sem dado' : completo.format(valor));
    const temPrevisao = previsaoDesde < categorias.length;
    const ultimo = categorias.length - 1;
    const todos = series.flatMap(({ valores }) => valores.filter((valor) => valor !== null));
    const marcas = marcasDoEixo(limite ? [...todos, limite.valor] : todos);
    const noEixo = escreverEixo(marcas, formato);
    const larguraDaCategoria = Math.max(...categorias.map((nome) => nome.length), 1) * LETRA + 12;
    const esquerda = Math.max(...marcas.map((marca) => noEixo(marca).length)) * LETRA + 12;
    const direita = Math.max(16, larguraDaCategoria / 2);
    const base = altura - 28;
    const larguraUtil = Math.max(1, largura - esquerda - direita);
    const x = (i) => esquerda + (ultimo > 0 ? (i / ultimo) * larguraUtil : larguraUtil / 2);
    const y = (valor) => base - ((valor - marcas[0]) / (marcas[marcas.length - 1] - marcas[0])) * (base - TOPO);
    const cabem = Math.max(1, Math.floor(larguraUtil / larguraDaCategoria));
    const salto = Math.ceil(categorias.length / cabem);
    const comTodosOsPontos = larguraUtil / Math.max(1, ultimo) >= 24;
    function apontar(evento) {
        const posicao = evento.clientX - area.current.getBoundingClientRect().left - esquerda;
        definirAberta(Math.min(ultimo, Math.max(0, Math.round((posicao / larguraUtil) * ultimo))));
    }
    function teclar(evento) {
        const atual = aberta ?? -1;
        const destino = {
            ArrowRight: Math.min(ultimo, atual + 1),
            ArrowLeft: Math.max(0, atual - 1),
            Home: 0,
            End: ultimo,
            Escape: null,
        }[evento.key];
        if (destino === undefined || (evento.key === 'Escape' && aberta === null))
            return;
        evento.preventDefault();
        definirAberta(destino);
    }
    return (_jsxs("figure", { className: "ds-grafico", "aria-labelledby": `${id}-titulo`, children: [_jsxs("figcaption", { children: [_jsx("span", { id: `${id}-titulo`, className: "ds-grafico-titulo", children: titulo }), descricao ? _jsx("span", { className: "ds-grafico-descricao", children: descricao }) : null] }), series.length > 1 || temPrevisao ? (_jsxs("ul", { className: "ds-grafico-legenda", "aria-hidden": "true", children: [series.length > 1
                        ? series.map(({ nome }, serie) => (_jsxs("li", { children: [_jsxs("svg", { width: "24", height: "14", viewBox: "-12 -7 24 14", children: [_jsx("path", { d: "M-12 0h24", stroke: cor(serie), strokeWidth: "2" }), _jsx(Simbolo, { serie: serie, x: 0, y: 0 })] }), nome] }, nome)))
                        : null, temPrevisao ? (_jsxs("li", { children: [_jsx("svg", { width: "24", height: "14", viewBox: "-12 -7 24 14", children: _jsx("path", { d: "M-12 0h24", stroke: "currentColor", strokeWidth: "2", strokeDasharray: "6 4" }) }), "Previs\u00E3o"] })) : null] })) : null, _jsxs("div", { ref: area, className: "ds-grafico-area", style: { height: altura }, role: "group", tabIndex: 0, "aria-label": "Gr\u00E1fico. Use as setas para ler cada ponto", onPointerMove: apontar, onPointerDown: apontar, onPointerLeave: () => definirAberta(null), onBlur: () => definirAberta(null), onKeyDown: teclar, children: [largura > 0 ? (_jsxs("svg", { width: largura, height: altura, "aria-hidden": "true", children: [marcas.map((marca) => (_jsxs("g", { children: [_jsx("path", { className: marca === 0 ? 'ds-grafico-eixo' : 'ds-grafico-grade', d: `M${esquerda} ${y(marca)}H${largura - direita + 8}` }), _jsx("text", { x: esquerda - 8, y: y(marca), dy: "0.35em", textAnchor: "end", children: noEixo(marca) })] }, marca))), categorias.map((nome, i) => i % salto === 0 ? (_jsx("text", { x: x(i), y: altura - 6, textAnchor: "middle", children: nome }, i)) : null), limite ? (_jsx("path", { className: "ds-grafico-limite", d: `M${esquerda} ${y(limite.valor)}H${largura - direita + 8}` })) : null, aberta !== null ? _jsx("path", { className: "ds-grafico-guia", d: `M${x(aberta)} ${TOPO}V${base}` }) : null, series.map(({ nome, valores }, serie) => (_jsxs("g", { children: [[false, true].map((previsto) => (_jsx("path", { className: "ds-grafico-linha", stroke: cor(serie), strokeDasharray: previsto ? '6 4' : undefined, d: valores
                                            .map((valor, i) => {
                                            const anterior = valores[i - 1];
                                            if (valor == null || anterior == null || i >= previsaoDesde !== previsto)
                                                return '';
                                            return `M${x(i - 1)} ${y(anterior)}L${x(i)} ${y(valor)}`;
                                        })
                                            .join('') }, String(previsto)))), valores.map((valor, i) => {
                                        const sozinho = valores[i - 1] == null && valores[i + 1] == null;
                                        const comSimbolo = comTodosOsPontos || i % salto === 0 || sozinho || i === aberta;
                                        if (valor == null || !comSimbolo)
                                            return null;
                                        return _jsx(Simbolo, { serie: serie, x: x(i), y: y(valor), grande: i === aberta }, i);
                                    })] }, nome))), limite ? (_jsxs("text", { className: "ds-grafico-limite-nome", x: esquerda + 4, y: y(limite.valor) + (y(limite.valor) - TOPO < 20 ? 16 : -6), children: [limite.nome, ": ", escrever(limite.valor)] })) : null] })) : null, _jsx("div", { role: "status", children: aberta !== null ? (_jsxs("div", { className: "ds-grafico-detalhe", style: x(aberta) > largura / 2 ? { right: largura - x(aberta) + 12 } : { left: x(aberta) + 12 }, children: [_jsxs("strong", { children: [categorias[aberta], aberta >= previsaoDesde ? ' (previsão)' : ''] }), series.map(({ nome, valores }, serie) => (_jsxs("span", { children: [_jsx("svg", { width: "14", height: "14", viewBox: "-7 -7 14 14", "aria-hidden": "true", children: _jsx(Simbolo, { serie: serie, x: 0, y: 0 }) }), nome, ": ", _jsx("b", { children: escrever(valores[aberta]) })] }, nome)))] })) : null })] }), _jsxs("details", { className: "ds-grafico-tabela", children: [_jsx("summary", { children: "Ver em tabela" }), _jsxs(Tabela, { legenda: titulo, fixarPrimeiraColuna: true, children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { scope: "col", children: nomeDasCategorias }), series.map(({ nome }) => (_jsx("th", { scope: "col", className: "ds-numero", children: nome }, nome))), limite ? _jsx("th", { scope: "col", className: "ds-numero", children: limite.nome }) : null] }) }), _jsx("tbody", { children: categorias.map((categoria, i) => (_jsxs("tr", { children: [_jsxs("th", { scope: "row", children: [categoria, i >= previsaoDesde ? ' (previsão)' : ''] }), series.map(({ nome, valores }) => (_jsx("td", { className: "ds-numero", children: escrever(valores[i]) }, nome))), limite ? _jsx("td", { className: "ds-numero", children: escrever(limite.valor) }) : null] }, i))) })] })] })] }));
}
/** Comparar valores entre si. Cada barra já traz o seu número escrito. */
export function GraficoDeBarras({ titulo, descricao, formato, itens }) {
    const id = useId();
    const completo = new Intl.NumberFormat('pt-BR', formato);
    const valores = itens.map(({ valor }) => valor ?? 0);
    const menor = Math.min(0, ...valores);
    const total = Math.max(0, ...valores) - menor || 1;
    const parte = (valor) => `${(valor / total) * 100}%`;
    return (_jsxs("figure", { className: "ds-grafico", "aria-labelledby": `${id}-titulo`, children: [_jsxs("figcaption", { children: [_jsx("span", { id: `${id}-titulo`, className: "ds-grafico-titulo", children: titulo }), descricao ? _jsx("span", { className: "ds-grafico-descricao", children: descricao }) : null] }), _jsx("ul", { className: "ds-barras", children: itens.map(({ rotulo, valor }) => (_jsxs("li", { children: [_jsx("span", { className: "ds-barras-rotulo", children: rotulo }), _jsx("span", { className: "ds-barras-trilho", "aria-hidden": "true", children: valor ? (_jsx("span", { className: valor < 0 ? 'ds-barras-barra ds-barras-negativa' : 'ds-barras-barra', style: { left: parte(Math.min(0, valor) - menor), width: parte(Math.abs(valor)) } })) : null }), _jsx("span", { className: "ds-barras-valor", children: valor === null ? 'Sem dado' : completo.format(valor) })] }, rotulo))) })] }));
}
