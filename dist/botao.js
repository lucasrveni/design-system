'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { classesDoBotao } from './classes-do-botao.js';
import { IconeCarregando } from './icones.js';
import { classes } from './util.js';
export const Botao = forwardRef(function Botao({ variante, pequeno, carregando = false, className, type = 'button', onClick, children, ...resto }, ref) {
    function aoClicar(evento) {
        if (carregando)
            evento.preventDefault();
        else
            onClick?.(evento);
    }
    return (_jsxs("button", { ...resto, ref: ref, type: type, className: classes(classesDoBotao({ variante, pequeno }), className), onClick: aoClicar, ...(carregando ? { 'aria-disabled': true, 'aria-busy': true } : {}), children: [carregando ? _jsx(IconeCarregando, {}) : null, children] }));
});
