'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useEffect, useRef, useState, } from 'react';
import { Entrada } from './formulario.js';
import { IconeCalendario } from './icones.js';
import { aplicarMascara, lerData, numerosDaData, soOQueConta, tirarMascara, } from './mascaras.js';
const Mascarada = forwardRef(function Mascarada({ mascara, valor, aoMudar, ...resto }, ref) {
    const atual = tirarMascara(mascara, valor);
    function mudou({ target: campo, nativeEvent }) {
        const acao = nativeEvent.inputType ?? '';
        let antes = soOQueConta(mascara, campo.value.slice(0, campo.selectionStart ?? undefined)).length;
        let novo = soOQueConta(mascara, campo.value);
        if (novo === atual && acao.startsWith('delete')) {
            // Apagou só a pontuação. A pessoa queria apagar o número vizinho.
            if (acao !== 'deleteContentForward')
                antes -= 1;
            if (antes >= 0)
                novo = novo.slice(0, antes) + novo.slice(antes + 1);
        }
        else if (acao === 'insertText' && novo.length === atual.length + 1 && novo !== tirarMascara(mascara, novo)) {
            // O campo está cheio: ignora a tecla, em vez de empurrar o último número para fora.
            novo = atual;
            antes -= 1;
        }
        novo = tirarMascara(mascara, novo);
        const texto = aplicarMascara(mascara, novo);
        let posicao = 0;
        for (let contados = 0; contados < antes && posicao < texto.length; posicao++) {
            if (/[0-9A-Z]/.test(texto[posicao]))
                contados += 1;
        }
        // Escreve já com a pontuação para o cursor não pular para o fim.
        campo.value = texto;
        campo.setSelectionRange(posicao, posicao);
        if (novo !== atual)
            aoMudar(novo);
    }
    return (_jsx(Entrada, { inputMode: mascara === 'cnpj' ? 'text' : mascara === 'telefone' ? 'tel' : 'numeric', ...resto, ref: ref, type: "text", value: aplicarMascara(mascara, atual), onChange: mudou }));
});
const PREENCHIMENTO = { cpf: undefined, cnpj: undefined, cep: 'postal-code', telefone: 'tel-national' };
/** Mostra com pontuação e guarda sem. Vai dentro de um `Campo`. */
export const EntradaComMascara = forwardRef(function EntradaComMascara({ name, ...props }, ref) {
    return (_jsxs(_Fragment, { children: [_jsx(Mascarada, { autoComplete: PREENCHIMENTO[props.mascara], autoCapitalize: props.mascara === 'cnpj' ? 'characters' : undefined, ...props, ref: ref }), name ? (_jsx("input", { type: "hidden", name: name, value: tirarMascara(props.mascara, props.valor), disabled: props.disabled })) : null] }));
});
/** Digitar `dd/mm/aaaa` ou escolher no calendário do aparelho. Vai dentro de um `Campo`. */
export const EntradaDeData = forwardRef(function EntradaDeData({ valor, aoMudar, minima, maxima, name, disabled, readOnly, ...resto }, ref) {
    const [numeros, definirNumeros] = useState(() => numerosDaData(valor));
    const [visto, definirVisto] = useState(valor);
    const [temCalendario, definirTemCalendario] = useState(false);
    const calendario = useRef(null);
    const botao = useRef(null);
    // O valor mudou por fora, como ao limpar o formulário.
    if (valor !== visto) {
        definirVisto(valor);
        if (valor !== lerData(numeros))
            definirNumeros(numerosDaData(valor));
    }
    useEffect(() => definirTemCalendario('showPicker' in HTMLInputElement.prototype), []);
    function mudar(novos) {
        definirNumeros(novos);
        aoMudar(lerData(novos), aplicarMascara('data', novos));
    }
    return (_jsxs("span", { className: "ds-data", children: [_jsx(Mascarada, { placeholder: "dd/mm/aaaa", ...resto, ref: ref, mascara: "data", valor: numeros, aoMudar: mudar, disabled: disabled, readOnly: readOnly }), temCalendario && !readOnly ? (_jsxs(_Fragment, { children: [_jsx("input", { ref: calendario, type: "date", className: "ds-data-calendario", form: "", tabIndex: -1, "aria-hidden": "true", value: lerData(numeros), min: minima, max: maxima, onChange: (evento) => {
                            mudar(numerosDaData(evento.target.value));
                            botao.current?.focus();
                        } }), _jsx("button", { ref: botao, type: "button", className: "ds-fechar ds-data-botao", "aria-label": "Abrir calend\u00E1rio", disabled: disabled, onClick: () => {
                            try {
                                calendario.current?.showPicker();
                            }
                            catch {
                                // Página dentro de outra, por exemplo: sobra digitar, que sempre funciona.
                            }
                        }, children: _jsx(IconeCalendario, {}) })] })) : null, name ? _jsx("input", { type: "hidden", name: name, value: lerData(numeros), disabled: disabled }) : null] }));
});
