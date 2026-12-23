'use client';

import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useRef,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';

import { classes } from './util.js';

interface LigacoesDoCampo {
  id?: string;
  required?: boolean;
  'aria-invalid'?: true;
  'aria-describedby'?: string;
}

const ContextoDoCampo = createContext<LigacoesDoCampo>({});

/**
 * As ligações entre rótulo, erro e controle. Use para pôr no `Campo` um controle de
 * outra biblioteca: `<Mascara {...useLigacoesDoCampo()} />`.
 */
export function useLigacoesDoCampo(): LigacoesDoCampo {
  return useContext(ContextoDoCampo);
}

function Textos({ id, ajuda, erro }: { id: string; ajuda?: ReactNode; erro?: ReactNode }) {
  return (
    <>
      {ajuda ? <span id={`${id}-ajuda`} className="ds-campo-ajuda">{ajuda}</span> : null}
      {erro ? <span id={`${id}-erro`} className="ds-campo-erro">{erro}</span> : null}
    </>
  );
}

function ligar(id: string, ajuda: ReactNode, erro: ReactNode, obrigatorio?: boolean): LigacoesDoCampo {
  const descricao = [ajuda ? `${id}-ajuda` : '', erro ? `${id}-erro` : ''].filter(Boolean).join(' ');
  return {
    id,
    ...(obrigatorio ? { required: true } : {}),
    ...(erro ? { 'aria-invalid': true as const } : {}),
    ...(descricao ? { 'aria-describedby': descricao } : {}),
  };
}

function Asterisco() {
  return <span className="ds-campo-asterisco" aria-hidden="true"> *</span>;
}

export interface PropsCampo {
  rotulo: ReactNode;
  /** Informe quando for usar o `ResumoDeErros`. */
  id?: string;
  ajuda?: ReactNode;
  /** O que está errado e como resolver. */
  erro?: ReactNode;
  obrigatorio?: boolean;
  /** Um `Ajuda`, ao lado do rótulo. */
  aoLado?: ReactNode;
  /** Uma `Entrada`, `Selecao` ou `AreaDeTexto`. */
  children: ReactNode;
}

/** Rótulo, controle, ajuda e erro, já ligados para o leitor de tela. */
export function Campo({ rotulo, id, ajuda, erro, obrigatorio, aoLado, children }: PropsCampo) {
  const gerado = useId();
  const idDoCampo = id ?? gerado;
  return (
    <div className="ds-campo">
      <div className="ds-campo-topo">
        <label htmlFor={idDoCampo} className="ds-campo-rotulo">
          {rotulo}
          {obrigatorio ? <Asterisco /> : null}
        </label>
        {aoLado}
      </div>
      <ContextoDoCampo.Provider value={ligar(idDoCampo, ajuda, erro, obrigatorio)}>
        {children}
      </ContextoDoCampo.Provider>
      <Textos id={idDoCampo} ajuda={ajuda} erro={erro} />
    </div>
  );
}

export const Entrada = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Entrada({ className, ...resto }, ref) {
    return <input {...useLigacoesDoCampo()} {...resto} ref={ref} className={classes('ds-entrada', className)} />;
  },
);

export const Selecao = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  function Selecao({ className, ...resto }, ref) {
    return <select {...useLigacoesDoCampo()} {...resto} ref={ref} className={classes('ds-entrada', className)} />;
  },
);

export const AreaDeTexto = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function AreaDeTexto({ className, rows = 4, ...resto }, ref) {
    return (
      <textarea
        {...useLigacoesDoCampo()}
        {...resto}
        rows={rows}
        ref={ref}
        className={classes('ds-entrada', 'ds-area-de-texto', className)}
      />
    );
  },
);

export interface PropsMarcacao extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'> {
  rotulo: ReactNode;
  ajuda?: ReactNode;
  erro?: ReactNode;
}

/** Uma caixa de marcar, como o aceite de um termo. */
export const Marcacao = forwardRef<HTMLInputElement, PropsMarcacao>(function Marcacao(
  { rotulo, ajuda, erro, id, required, className, ...resto },
  ref,
) {
  const gerado = useId();
  const idDoCampo = id ?? gerado;
  return (
    <div className={classes('ds-campo', className)}>
      <label className="ds-opcao">
        <input {...ligar(idDoCampo, ajuda, erro, required)} {...resto} ref={ref} type="checkbox" />
        <span>
          {rotulo}
          {required ? <Asterisco /> : null}
        </span>
      </label>
      <Textos id={idDoCampo} ajuda={ajuda} erro={erro} />
    </div>
  );
});

export interface PropsOpcoes {
  rotulo: ReactNode;
  opcoes: { valor: string; rotulo: ReactNode; desabilitada?: boolean }[];
  valor: string | null;
  aoMudar: (valor: string) => void;
  id?: string;
  nome?: string;
  ajuda?: ReactNode;
  erro?: ReactNode;
  obrigatorio?: boolean;
}

/** Escolher uma entre poucas opções, todas à vista. Com muitas, use `Selecao`. */
export function Opcoes({ rotulo, opcoes, valor, aoMudar, id, nome, ajuda, erro, obrigatorio }: PropsOpcoes) {
  const gerado = useId();
  const idDoCampo = id ?? gerado;
  const { 'aria-describedby': descricao } = ligar(idDoCampo, ajuda, erro);
  return (
    <fieldset className="ds-campo" aria-describedby={descricao}>
      <legend className="ds-campo-rotulo">
        {rotulo}
        {obrigatorio ? <Asterisco /> : null}
      </legend>
      {opcoes.map((opcao, posicao) => (
        <label key={opcao.valor} className="ds-opcao">
          <input
            type="radio"
            // O resumo de erros leva à primeira opção.
            id={posicao === 0 ? idDoCampo : undefined}
            name={nome ?? gerado}
            value={opcao.valor}
            checked={opcao.valor === valor}
            disabled={opcao.desabilitada}
            required={obrigatorio}
            onChange={() => aoMudar(opcao.valor)}
          />
          <span>{opcao.rotulo}</span>
        </label>
      ))}
      <Textos id={idDoCampo} ajuda={ajuda} erro={erro} />
    </fieldset>
  );
}

export interface PropsResumoDeErros {
  /** `id` é o mesmo do `Campo`. */
  erros: { id: string; mensagem: ReactNode }[];
  titulo?: ReactNode;
}

/** No topo do formulário, depois de tentar enviar. Recebe o foco quando aparece. */
export function ResumoDeErros({ erros, titulo }: PropsResumoDeErros) {
  const caixa = useRef<HTMLDivElement>(null);
  const idDoTitulo = useId();
  const temErros = erros.length > 0;

  useEffect(() => {
    if (temErros) caixa.current?.focus();
  }, [temErros]);

  if (!temErros) return null;
  return (
    <div ref={caixa} className="ds-aviso ds-tom-erro" role="group" aria-labelledby={idDoTitulo} tabIndex={-1}>
      <div className="ds-aviso-conteudo">
        <p id={idDoTitulo} className="ds-aviso-titulo">
          {titulo ?? (erros.length === 1 ? 'Falta corrigir 1 campo' : `Falta corrigir ${erros.length} campos`)}
        </p>
        <ul className="ds-resumo-lista">
          {erros.map(({ id, mensagem }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={(evento) => {
                  const campo = document.getElementById(id);
                  if (!campo) return;
                  evento.preventDefault();
                  campo.focus();
                }}
              >
                {mensagem}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
