'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef } from 'react';
import { IconeFechar, IconeInfo } from './icones.js';
const MARGEM = 16;
/** O botão ao lado de um termo difícil, que abre a explicação. */
export function Ajuda({ assunto, children }) {
    const botao = useRef(null);
    const cartao = useRef(null);
    const id = useId();
    const nome = `O que é ${assunto}`;
    useEffect(() => {
        const elemento = cartao.current;
        const origem = botao.current;
        function posicionar() {
            const { left, top, bottom } = origem.getBoundingClientRect();
            const { offsetWidth: largura, offsetHeight: altura } = elemento;
            const cabeEmbaixo = bottom + altura + MARGEM <= window.innerHeight;
            const alto = cabeEmbaixo || top < altura + MARGEM ? bottom + 4 : top - altura - 4;
            const esquerda = Math.max(MARGEM, Math.min(left, document.documentElement.clientWidth - largura - MARGEM));
            elemento.style.top = `${alto + window.scrollY}px`;
            elemento.style.left = `${esquerda + window.scrollX}px`;
        }
        // Navegador antigo, sem a API de popover: abre e fecha pelo próprio botão.
        if (typeof elemento.showPopover !== 'function') {
            const alternar = () => {
                elemento.hidden = !elemento.hidden;
            };
            origem.parentElement.style.position = 'relative';
            elemento.style.top = '100%';
            origem.addEventListener('click', alternar);
            return () => origem.removeEventListener('click', alternar);
        }
        // Por atributo, e não por propriedade: o React 18 não conhece estes nomes.
        elemento.setAttribute('popover', 'auto');
        elemento.hidden = false;
        origem.setAttribute('popovertarget', elemento.id);
        const aoAlternar = (evento) => {
            if (evento.newState === 'open')
                posicionar();
        };
        elemento.addEventListener('toggle', aoAlternar);
        return () => elemento.removeEventListener('toggle', aoAlternar);
    }, []);
    function fechar() {
        const elemento = cartao.current;
        if (typeof elemento.hidePopover === 'function')
            elemento.hidePopover();
        else
            elemento.hidden = true;
        botao.current?.focus();
    }
    return (_jsxs("span", { className: "ds-ajuda", children: [_jsx("button", { ref: botao, type: "button", className: "ds-ajuda-botao", "aria-label": nome, children: _jsx(IconeInfo, {}) }), _jsxs("span", { ref: cartao, id: id, className: "ds-ajuda-cartao", role: "dialog", "aria-label": nome, hidden: true, children: [_jsx("span", { className: "ds-ajuda-texto", children: children }), _jsx("button", { type: "button", className: "ds-fechar", "aria-label": "Fechar", onClick: fechar, children: _jsx(IconeFechar, {}) })] })] }));
}
