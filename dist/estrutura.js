'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef, useState } from 'react';
import { Janela } from './dialogo.js';
import { IconeMenu } from './icones.js';
/** Em `/pedidos/12`, o item atual é `/pedidos`. Vale o endereço mais comprido que servir. */
function itemAtual(menu, caminho) {
    return menu
        .flatMap((grupo) => grupo.itens.map((item) => item.href))
        .filter((href) => caminho === href || caminho.startsWith(`${href}/`))
        .sort((a, b) => b.length - a.length)[0];
}
function Menu({ menu, caminho, link: Link = 'a', aoEscolher, }) {
    const id = useId();
    const atual = itemAtual(menu, caminho);
    return (_jsx("nav", { className: "ds-menu", "aria-label": "Menu principal", children: menu.map(({ titulo, itens }, posicao) => (_jsxs("div", { children: [titulo ? _jsx("p", { id: `${id}-${posicao}`, className: "ds-menu-titulo", children: titulo }) : null, _jsx("ul", { "aria-labelledby": titulo ? `${id}-${posicao}` : undefined, children: itens.map(({ rotulo, href, icone }) => (_jsx("li", { children: _jsxs(Link, { href: href, className: "ds-menu-item", "aria-current": href === atual ? (href === caminho ? 'page' : 'true') : undefined, onClick: aoEscolher, children: [icone, rotulo] }) }, href))) })] }, posicao))) }));
}
/** Menu lateral, barra do topo e conteúdo. Abaixo de 1024 px, o menu vira gaveta. */
export function EstruturaInterna({ sistema, menu, caminho, link, local, conta, rodape, children, }) {
    const [aberto, definirAberto] = useState(false);
    const conteudo = useRef(null);
    // A janela cresceu, ou o tablet virou: o menu fixo voltou, e a gaveta sobra.
    useEffect(() => {
        const largo = matchMedia('(min-width: 1024px)');
        const fechar = () => definirAberto(false);
        largo.addEventListener('change', fechar);
        return () => largo.removeEventListener('change', fechar);
    }, []);
    return (_jsxs("div", { className: "ds-estrutura", children: [_jsx("a", { href: "#conteudo", className: "ds-pular", onClick: (evento) => {
                    evento.preventDefault();
                    conteudo.current?.focus();
                }, children: "Pular para o conte\u00FAdo" }), _jsxs("aside", { className: "ds-estrutura-lado", "aria-label": "Menu e sistema", children: [_jsx("div", { className: "ds-estrutura-sistema", children: sistema }), _jsx(Menu, { menu: menu, caminho: caminho, link: link }), rodape ? _jsx("div", { className: "ds-estrutura-rodape", children: rodape }) : null] }), _jsxs(Janela, { aberto: aberto, aoFechar: () => definirAberto(false), titulo: sistema, className: "ds-dialogo ds-gaveta", children: [_jsx(Menu, { menu: menu, caminho: caminho, link: link, aoEscolher: () => definirAberto(false) }), rodape ? _jsx("div", { className: "ds-estrutura-rodape", children: rodape }) : null] }), _jsxs("header", { className: "ds-topo", children: [_jsx("button", { type: "button", className: "ds-fechar ds-topo-menu", "aria-label": "Abrir o menu", "aria-haspopup": "dialog", onClick: () => definirAberto(true), children: _jsx(IconeMenu, {}) }), _jsx("div", { className: "ds-topo-local", children: local }), conta ? _jsx("div", { className: "ds-topo-conta", children: conta }) : null] }), _jsx("main", { ref: conteudo, id: "conteudo", className: "ds-estrutura-conteudo", tabIndex: -1, children: children })] }));
}
