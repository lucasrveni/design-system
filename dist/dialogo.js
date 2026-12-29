'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef, useState } from 'react';
import { Botao } from './botao.js';
import { IconeFechar } from './icones.js';
import { classes, depoisDaTransicao, useEfeitoDeLayout } from './util.js';
const PRIMEIRO_CAMPO = ['input:not([type=hidden])', 'select', 'textarea'].map((c) => `${c}:not(:disabled)`).join();
/**
 * Usa o <dialog> do navegador, que já prende o foco, trava o resto da página e devolve o
 * foco ao botão de origem. Como ele fica no mesmo lugar do HTML, herda o perfil e o tema.
 */
export function Janela({ aberto, aoFechar, titulo, descricao, children, acoes, className, confirmacao = false, travada = false, }) {
    const janela = useRef(null);
    const apertouFora = useRef(false);
    const id = useId();
    // O conteúdo fica até a saída terminar. `vez` faz cada abertura começar do zero.
    const [cena, definirCena] = useState({ aberto, presente: aberto, vez: 0 });
    if (aberto !== cena.aberto) {
        definirCena({ aberto, presente: true, vez: aberto ? cena.vez + 1 : cena.vez });
    }
    const ultimo = useRef(null);
    useEfeitoDeLayout(() => {
        const elemento = janela.current;
        if (!aberto) {
            // Está saindo: ninguém clica nem entra com o Tab.
            elemento.inert = true;
            return depoisDaTransicao(elemento, () => definirCena((atual) => (atual.presente ? { ...atual, presente: false } : atual)));
        }
        elemento.inert = false;
        elemento.showModal();
        // O navegador escolheria o primeiro item, que pode ser o botão de ajuda do rótulo.
        elemento.querySelector(PRIMEIRO_CAMPO)?.focus();
        return () => elemento.close();
    }, [aberto]);
    function pedirParaFechar() {
        if (!travada)
            aoFechar();
    }
    const conteudo = (_jsxs("div", { className: "ds-janela", children: [_jsx("h2", { id: `${id}-titulo`, className: "ds-janela-titulo", children: titulo }), descricao ? _jsx("div", { id: `${id}-descricao`, children: descricao }) : null, children, acoes ? _jsx("div", { className: "ds-janela-acoes", children: acoes }) : null, confirmacao ? null : (_jsx("button", { type: "button", className: "ds-fechar ds-janela-fechar", "aria-label": "Fechar", onClick: pedirParaFechar, children: _jsx(IconeFechar, {}) }))] }, cena.vez));
    // Ao fechar, o sistema costuma limpar os dados. A saída mostra o que estava na tela.
    useEfeitoDeLayout(() => {
        if (aberto)
            ultimo.current = conteudo;
    });
    const clicouNoFundo = (evento) => evento.target === janela.current;
    return (_jsx("dialog", { ref: janela, className: className, role: confirmacao ? 'alertdialog' : undefined, "aria-labelledby": `${id}-titulo`, "aria-describedby": descricao ? `${id}-descricao` : undefined, 
        // Esc, ou o gesto de voltar no celular.
        onCancel: (evento) => {
            if (evento.target !== janela.current)
                return;
            evento.preventDefault();
            pedirParaFechar();
        }, 
        // O navegador pode fechar por conta própria no segundo Esc seguido.
        onClose: (evento) => {
            if (evento.target !== janela.current || !aberto || janela.current.open)
                return;
            if (travada)
                janela.current.showModal();
            else
                aoFechar();
        }, 
        // Só fecha se o clique começou e terminou fora: selecionar um texto e soltar fora não fecha.
        onMouseDown: (evento) => {
            apertouFora.current = clicouNoFundo(evento);
        }, onClick: (evento) => {
            if (!confirmacao && apertouFora.current && clicouNoFundo(evento))
                pedirParaFechar();
        }, children: aberto ? conteudo : cena.presente ? ultimo.current : null }));
}
/** Uma tarefa curta, sem sair da tela. */
export function Dialogo(props) {
    return _jsx(Janela, { ...props, className: "ds-dialogo" });
}
/** Espiar o detalhe de uma linha, ou escolher filtros, sem perder a lista. */
export function PainelLateral(props) {
    return _jsx(Janela, { ...props, className: classes('ds-dialogo', 'ds-painel') });
}
export function DialogoDeConfirmacao({ aberto, aoFechar, titulo, children, acao, aoConfirmar, perigo = false, voltar = 'Voltar', mensagemDeErro = () => 'Não conseguimos concluir. Tente de novo em alguns minutos.', }) {
    const [trabalhando, definirTrabalhando] = useState(false);
    const [erro, definirErro] = useState(null);
    useEffect(() => {
        if (aberto)
            definirErro(null);
    }, [aberto]);
    async function confirmar() {
        definirErro(null);
        definirTrabalhando(true);
        try {
            await aoConfirmar();
            aoFechar();
        }
        catch (falha) {
            definirErro(mensagemDeErro(falha));
        }
        finally {
            definirTrabalhando(false);
        }
    }
    return (_jsx(Janela, { aberto: aberto, aoFechar: aoFechar, titulo: titulo, descricao: children, className: "ds-dialogo", confirmacao: true, travada: trabalhando, acoes: _jsxs(_Fragment, { children: [_jsx(Botao, { onClick: aoFechar, disabled: trabalhando, children: voltar }), _jsx(Botao, { variante: perigo ? 'perigo' : 'principal', carregando: trabalhando, onClick: confirmar, children: acao })] }), children: erro ? _jsx("p", { className: "ds-campo-erro", role: "alert", children: erro }) : null }));
}
