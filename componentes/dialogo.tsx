'use client';

import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react';

import { Botao } from './botao.js';
import { IconeFechar } from './icones.js';
import { classes, depoisDaTransicao, useEfeitoDeLayout } from './util.js';

const PRIMEIRO_CAMPO = ['input:not([type=hidden])', 'select', 'textarea'].map((c) => `${c}:not(:disabled)`).join();

interface PropsJanela {
  aberto: boolean;
  aoFechar: () => void;
  titulo: ReactNode;
  descricao?: ReactNode;
  children?: ReactNode;
  /** Os botões. O principal vem por último. */
  acoes?: ReactNode;
}

/**
 * Usa o <dialog> do navegador, que já prende o foco, trava o resto da página e devolve o
 * foco ao botão de origem. Como ele fica no mesmo lugar do HTML, herda o perfil e o tema.
 */
export function Janela({
  aberto,
  aoFechar,
  titulo,
  descricao,
  children,
  acoes,
  className,
  confirmacao = false,
  travada = false,
}: PropsJanela & { className: string; confirmacao?: boolean; travada?: boolean }) {
  const janela = useRef<HTMLDialogElement>(null);
  const apertouFora = useRef(false);
  const id = useId();
  // O conteúdo fica até a saída terminar. `vez` faz cada abertura começar do zero.
  const [cena, definirCena] = useState({ aberto, presente: aberto, vez: 0 });
  if (aberto !== cena.aberto) {
    definirCena({ aberto, presente: true, vez: aberto ? cena.vez + 1 : cena.vez });
  }
  const ultimo = useRef<ReactNode>(null);

  useEfeitoDeLayout(() => {
    const elemento = janela.current!;
    if (!aberto) {
      // Está saindo: ninguém clica nem entra com o Tab.
      elemento.inert = true;
      return depoisDaTransicao(elemento, () => 
        definirCena((atual) => (atual.presente ? { ...atual, presente: false } : atual)),
      );
    }
    elemento.inert = false;
    elemento.showModal();
    // O navegador escolheria o primeiro item, que pode ser o botão de ajuda do rótulo.
    elemento.querySelector<HTMLElement>(PRIMEIRO_CAMPO)?.focus();
    return () => elemento.close();
  }, [aberto]);

  function pedirParaFechar() {
    if (!travada) aoFechar();
  }

  const conteudo = (
    <div className="ds-janela" key={cena.vez}>
      <h2 id={`${id}-titulo`} className="ds-janela-titulo">{titulo}</h2>
      {descricao ? <div id={`${id}-descricao`}>{descricao}</div> : null}
      {children}
      {acoes ? <div className="ds-janela-acoes">{acoes}</div> : null}
      {/* Vem por último para o foco começar no primeiro campo, e não no X. */}
      {confirmacao ? null : (
        <button type="button" className="ds-fechar ds-janela-fechar" aria-label="Fechar" onClick={pedirParaFechar}>
          <IconeFechar />
        </button>
      )}
    </div>
  );

  // Ao fechar, o sistema costuma limpar os dados. A saída mostra o que estava na tela.
  useEfeitoDeLayout(() => {
    if (aberto) ultimo.current = conteudo;
  });

  const clicouNoFundo = (evento: MouseEvent) => evento.target === janela.current;

  return (
    <dialog
      ref={janela}
      className={className}
      role={confirmacao ? 'alertdialog' : undefined}
      aria-labelledby={`${id}-titulo`}
      aria-describedby={descricao ? `${id}-descricao` : undefined}
      // Esc, ou o gesto de voltar no celular.
      onCancel={(evento) => {
        if (evento.target !== janela.current) return;
        evento.preventDefault();
        pedirParaFechar();
      }}
      // O navegador pode fechar por conta própria no segundo Esc seguido.
      onClose={(evento) => {
        if (evento.target !== janela.current || !aberto || janela.current.open) return;
        if (travada) janela.current.showModal();
        else aoFechar();
      }}
      // Só fecha se o clique começou e terminou fora: selecionar um texto e soltar fora não fecha.
      onMouseDown={(evento) => {
        apertouFora.current = clicouNoFundo(evento);
      }}
      onClick={(evento) => {
        if (!confirmacao && apertouFora.current && clicouNoFundo(evento)) pedirParaFechar();
      }}
    >
      {aberto ? conteudo : cena.presente ? ultimo.current : null}
    </dialog>
  );
}

export type PropsDialogo = PropsJanela;

/** Uma tarefa curta, sem sair da tela. */
export function Dialogo(props: PropsDialogo) {
  return <Janela {...props} className="ds-dialogo" />;
}

/** Espiar o detalhe de uma linha, ou escolher filtros, sem perder a lista. */
export function PainelLateral(props: PropsDialogo) {
  return <Janela {...props} className={classes('ds-dialogo', 'ds-painel')} />;
}

export interface PropsDialogoDeConfirmacao {
  aberto: boolean;
  aoFechar: () => void;
  /** Uma pergunta: "Publicar esta lista?" */
  titulo: ReactNode;
  /** O que vai acontecer, em uma ou duas frases. */
  children: ReactNode;
  /** O nome da ação: "Publicar lista". */
  acao: string;
  /** Pode devolver uma promessa: o diálogo espera por ela e só fecha se der certo. */
  aoConfirmar: () => void | Promise<unknown>;
  /** O ato não tem volta. */
  perigo?: boolean;
  voltar?: string;
  /** O texto para mostrar quando a ação falha. */
  mensagemDeErro?: (erro: unknown) => ReactNode;
}

export function DialogoDeConfirmacao({
  aberto,
  aoFechar,
  titulo,
  children,
  acao,
  aoConfirmar,
  perigo = false,
  voltar = 'Voltar',
  mensagemDeErro = () => 'Não conseguimos concluir. Tente de novo em alguns minutos.',
}: PropsDialogoDeConfirmacao) {
  const [trabalhando, definirTrabalhando] = useState(false);
  const [erro, definirErro] = useState<ReactNode>(null);

  useEffect(() => {
    if (aberto) definirErro(null);
  }, [aberto]);

  async function confirmar() {
    definirErro(null);
    definirTrabalhando(true);
    try {
      await aoConfirmar();
      aoFechar();
    } catch (falha) {
      definirErro(mensagemDeErro(falha));
    } finally {
      definirTrabalhando(false);
    }
  }

  return (
    <Janela
      aberto={aberto}
      aoFechar={aoFechar}
      titulo={titulo}
      descricao={children}
      className="ds-dialogo"
      confirmacao
      travada={trabalhando}
      acoes={
        <>
          {/* É o primeiro da ordem, então o foco começa no botão seguro. */}
          <Botao onClick={aoFechar} disabled={trabalhando}>{voltar}</Botao>
          <Botao variante={perigo ? 'perigo' : 'principal'} carregando={trabalhando} onClick={confirmar}>
            {acao}
          </Botao>
        </>
      }
    >
      {erro ? <p className="ds-campo-erro" role="alert">{erro}</p> : null}
    </Janela>
  );
}
