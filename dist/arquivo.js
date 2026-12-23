'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useRef, useState } from 'react';
import { Botao } from './botao.js';
import { useLigacoesDoCampo } from './formulario.js';
import { IconeArquivo, IconeEnviar } from './icones.js';
import { classes } from './util.js';
const MB = 1024 * 1024;
const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
function tamanho(bytes) {
    return bytes < MB ? `${numero.format(Math.max(1, Math.round(bytes / 1024)))} KB` : `${numero.format(bytes / MB)} MB`;
}
function combina(arquivo, aceita) {
    if (aceita.length === 0)
        return true;
    const nome = arquivo.name.toLowerCase();
    return aceita.some((tipo) => {
        if (tipo.startsWith('.'))
            return nome.endsWith(tipo);
        return tipo.endsWith('/*') ? arquivo.type.startsWith(tipo.slice(0, -1)) : arquivo.type === tipo;
    });
}
/** `.pdf,.jpg` com 10 vira "PDF ou JPG, até 10 MB". */
function descrever(aceita, tamanhoMaximo) {
    const extensoes = aceita.every((tipo) => tipo.startsWith('.')) ? aceita.map((tipo) => tipo.slice(1).toUpperCase()) : [];
    const tipos = [extensoes.slice(0, -1).join(', '), extensoes[extensoes.length - 1]].filter(Boolean).join(' ou ');
    return [tipos, tamanhoMaximo ? `até ${numero.format(tamanhoMaximo)} MB` : ''].filter(Boolean).join(', ');
}
/**
 * Escolher ou arrastar arquivos. Vai dentro de um `Campo`. Só escolhe: quem envia é o
 * sistema, e o servidor confere tudo de novo.
 */
export function EnvioDeArquivo({ arquivos, aoMudar, varios = false, aceita = '', tamanhoMaximo, instrucao, enviando = false, progresso, disabled = false, }) {
    const { 'aria-describedby': descricaoDoCampo, required, ...ligacoes } = useLigacoesDoCampo();
    const id = useId();
    const campo = useRef(null);
    const [emCima, definirEmCima] = useState(false);
    const [recusas, definirRecusas] = useState([]);
    const tipos = aceita.toLowerCase().split(',').map((tipo) => tipo.trim()).filter(Boolean);
    const texto = instrucao ?? descrever(tipos, tamanhoMaximo);
    const parado = disabled || enviando;
    function escolher(lista) {
        const novas = [];
        const bons = [...(lista ?? [])].filter((arquivo) => {
            if (!combina(arquivo, tipos))
                novas.push(`"${arquivo.name}" não é de um tipo aceito.`);
            else if (tamanhoMaximo && arquivo.size > tamanhoMaximo * MB) {
                novas.push(`"${arquivo.name}" tem ${tamanho(arquivo.size)}. O limite é ${numero.format(tamanhoMaximo)} MB.`);
            }
            else
                return true;
            return false;
        });
        definirRecusas(novas);
        if (bons.length === 0)
            return;
        if (!varios)
            return aoMudar(bons.slice(0, 1));
        const chave = (arquivo) => `${arquivo.name}/${arquivo.size}/${arquivo.lastModified}`;
        const existentes = new Set(arquivos.map(chave));
        aoMudar([...arquivos, ...bons.filter((arquivo) => !existentes.has(chave(arquivo)))]);
    }
    return (_jsxs("div", { className: "ds-envio", children: [_jsxs("div", { className: classes('ds-envio-area', emCima && 'ds-envio-em-cima', parado && 'ds-envio-parado'), children: [_jsx(IconeEnviar, {}), _jsxs("span", { className: "ds-envio-texto", children: [_jsx("strong", { children: varios ? 'Arraste os arquivos para cá' : 'Arraste o arquivo para cá' }), texto ? _jsx("span", { id: `${id}-instrucao`, children: texto }) : null] }), _jsx("span", { className: "ds-botao ds-botao-secundario", "aria-hidden": "true", children: arquivos.length === 0 ? 'Escolher arquivo' : varios ? 'Escolher mais' : 'Trocar arquivo' }), _jsx("input", { ...ligacoes, ref: campo, type: "file", accept: aceita || undefined, multiple: varios, disabled: parado, required: required && arquivos.length === 0, "aria-describedby": [texto && `${id}-instrucao`, descricaoDoCampo].filter(Boolean).join(' ') || undefined, onDragEnter: () => definirEmCima(true), onDragLeave: () => definirEmCima(false), onDrop: () => definirEmCima(false), onChange: (evento) => {
                            escolher(evento.target.files);
                            // Para poder escolher de novo o mesmo arquivo depois de tirar.
                            evento.target.value = '';
                        } })] }), _jsx("div", { role: "alert", className: "ds-envio-recusas", children: recusas.map((recusa) => (_jsx("p", { className: "ds-campo-erro", children: recusa }, recusa))) }), arquivos.length > 0 ? (_jsx("ul", { className: "ds-envio-lista", children: arquivos.map((arquivo, posicao) => (_jsxs("li", { children: [_jsx(IconeArquivo, {}), _jsxs("span", { className: "ds-envio-texto", children: [_jsx("span", { children: arquivo.name }), _jsx("span", { children: tamanho(arquivo.size) })] }), parado ? null : (_jsx(Botao, { variante: "texto", "aria-label": `Tirar ${arquivo.name}`, onClick: () => {
                                aoMudar(arquivos.filter((_, i) => i !== posicao));
                                campo.current?.focus();
                            }, children: "Tirar" }))] }, `${arquivo.name}-${arquivo.size}-${arquivo.lastModified}`))) })) : null, enviando && progresso !== undefined ? (_jsx("progress", { className: "ds-envio-progresso", max: 100, value: progresso, "aria-label": "Envio" })) : null, _jsx("span", { role: "status", className: enviando ? 'ds-campo-ajuda' : 'ds-so-leitor', children: enviando
                    ? 'Enviando. Não feche esta página.'
                    : arquivos.length === 0
                        ? ''
                        : arquivos.length === 1
                            ? '1 arquivo escolhido'
                            : `${arquivos.length} arquivos escolhidos` })] }));
}
