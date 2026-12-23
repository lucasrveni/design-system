'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useSyncExternalStore } from 'react';
import { Campo, Selecao } from './formulario.js';
const CHAVE = 'ds-tema';
const NOMES = { claro: 'Claro', escuro: 'Escuro', auto: 'Igual ao aparelho' };
function valido(valor) {
    return valor === 'claro' || valor === 'escuro' || valor === 'auto' ? valor : null;
}
function lerGuardado() {
    try {
        return valido(localStorage.getItem(CHAVE));
    }
    catch {
        return null; // Navegador sem armazenamento: vale só nesta visita.
    }
}
// Quem manda é o atributo do <html>, para todos os seletores da página concordarem.
const lerAtual = () => valido(document.documentElement.dataset.tema) ?? 'claro';
function acompanhar(avisar) {
    const observador = new MutationObserver(avisar);
    observador.observe(document.documentElement, { attributeFilter: ['data-tema'] });
    return () => observador.disconnect();
}
function mudarTema(tema) {
    document.documentElement.dataset.tema = tema;
    try {
        localStorage.setItem(CHAVE, tema);
    }
    catch {
        // Sem armazenamento, a escolha vale até fechar a página.
    }
}
/** O tema da página e a função que o troca e guarda. */
export function useTema() {
    const tema = useSyncExternalStore(acompanhar, lerAtual, () => 'claro');
    useEffect(() => {
        const guardado = lerGuardado();
        if (guardado && guardado !== lerAtual())
            document.documentElement.dataset.tema = guardado;
    }, []);
    return { tema, mudarTema };
}
export function SeletorDeTema({ rotulo = 'Aparência' }) {
    const { tema, mudarTema } = useTema();
    return (_jsx(Campo, { rotulo: rotulo, children: _jsx(Selecao, { value: tema, onChange: (evento) => mudarTema(evento.target.value), children: Object.keys(NOMES).map((opcao) => (_jsx("option", { value: opcao, children: NOMES[opcao] }, opcao))) }) }));
}
