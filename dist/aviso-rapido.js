'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { IconeCerto, IconeFechar } from './icones.js';
import { depoisDaTransicao } from './util.js';
const Contexto = createContext(null);
const DURACAO = 5000;
function Item({ texto, aoFechar }) {
    const [parado, definirParado] = useState(false);
    const caixa = useRef(null);
    const sair = useCallback(() => {
        const elemento = caixa.current;
        if (!elemento)
            return;
        elemento.dataset.saindo = '';
        depoisDaTransicao(elemento, aoFechar);
    }, [aoFechar]);
    // Com o ponteiro ou o foco em cima, espera: a pessoa está lendo.
    useEffect(() => {
        if (parado)
            return;
        const espera = setTimeout(sair, DURACAO);
        return () => clearTimeout(espera);
    }, [parado, sair]);
    return (_jsxs("div", { ref: caixa, className: "ds-aviso-rapido ds-tom-sucesso", onMouseEnter: () => definirParado(true), onMouseLeave: () => definirParado(false), onFocus: () => definirParado(true), onBlur: () => definirParado(false), children: [_jsx(IconeCerto, {}), _jsx("span", { children: texto }), _jsx("button", { type: "button", className: "ds-fechar", "aria-label": "Fechar aviso", onClick: sair, children: _jsx(IconeFechar, {}) })] }));
}
/** Fica uma vez só, em volta do sistema. Quem mostra o aviso é o `useAvisoRapido`. */
export function AvisosRapidos({ children }) {
    const [avisos, definirAvisos] = useState([]);
    const avisar = useCallback((texto) => {
        definirAvisos((atuais) => {
            const id = (atuais[atuais.length - 1]?.id ?? 0) + 1;
            const fechar = () => definirAvisos((lista) => lista.filter((aviso) => aviso.id !== id));
            return [...atuais, { id, texto, fechar }];
        });
    }, []);
    return (_jsxs(Contexto.Provider, { value: avisar, children: [children, _jsx("div", { className: "ds-avisos-rapidos", role: "status", children: avisos.map((aviso) => (_jsx(Item, { texto: aviso.texto, aoFechar: aviso.fechar }, aviso.id))) })] }));
}
/** Para dizer que deu certo: `avisar('Documento enviado')`. Erro vai em `Aviso`. */
export function useAvisoRapido() {
    const avisar = useContext(Contexto);
    if (!avisar)
        throw new Error('useAvisoRapido precisa de <AvisosRapidos> em volta.');
    return avisar;
}
