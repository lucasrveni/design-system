'use client';

import { useId, useRef, useState } from 'react';

import { Botao } from './botao.js';
import { useLigacoesDoCampo } from './formulario.js';
import { IconeArquivo, IconeEnviar } from './icones.js';
import { classes } from './util.js';

const MB = 1024 * 1024;
const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

function tamanho(bytes: number): string {
  return bytes < MB ? `${numero.format(Math.max(1, Math.round(bytes / 1024)))} KB` : `${numero.format(bytes / MB)} MB`;
}

function combina(arquivo: File, aceita: string[]): boolean {
  if (aceita.length === 0) return true;
  const nome = arquivo.name.toLowerCase();
  return aceita.some((tipo) => {
    if (tipo.startsWith('.')) return nome.endsWith(tipo);
    return tipo.endsWith('/*') ? arquivo.type.startsWith(tipo.slice(0, -1)) : arquivo.type === tipo;
  });
}

/** `.pdf,.jpg` com 10 vira "PDF ou JPG, até 10 MB". */
function descrever(aceita: string[], tamanhoMaximo?: number): string {
  const extensoes = aceita.every((tipo) => tipo.startsWith('.')) ? aceita.map((tipo) => tipo.slice(1).toUpperCase()) : [];
  const tipos = [extensoes.slice(0, -1).join(', '), extensoes[extensoes.length - 1]].filter(Boolean).join(' ou ');
  return [tipos, tamanhoMaximo ? `até ${numero.format(tamanhoMaximo)} MB` : ''].filter(Boolean).join(', ');
}

export interface PropsEnvioDeArquivo {
  arquivos: File[];
  aoMudar: (arquivos: File[]) => void;
  varios?: boolean;
  /** Os tipos aceitos, como no HTML: `.pdf,.jpg`. */
  aceita?: string;
  /** Em MB, por arquivo. */
  tamanhoMaximo?: number;
  /** Troca o texto que diz os tipos e o tamanho. */
  instrucao?: string;
  enviando?: boolean;
  /** De 0 a 100, se você souber. */
  progresso?: number;
  disabled?: boolean;
}

/**
 * Escolher ou arrastar arquivos. Vai dentro de um `Campo`. Só escolhe: quem envia é o
 * sistema, e o servidor confere tudo de novo.
 */
export function EnvioDeArquivo({
  arquivos,
  aoMudar,
  varios = false,
  aceita = '',
  tamanhoMaximo,
  instrucao,
  enviando = false,
  progresso,
  disabled = false,
}: PropsEnvioDeArquivo) {
  const { 'aria-describedby': descricaoDoCampo, required, ...ligacoes } = useLigacoesDoCampo();
  const id = useId();
  const campo = useRef<HTMLInputElement>(null);
  const [emCima, definirEmCima] = useState(false);
  const [recusas, definirRecusas] = useState<string[]>([]);

  const tipos = aceita.toLowerCase().split(',').map((tipo) => tipo.trim()).filter(Boolean);
  const texto = instrucao ?? descrever(tipos, tamanhoMaximo);
  const parado = disabled || enviando;

  function escolher(lista: FileList | null) {
    const novas: string[] = [];
    const bons = [...(lista ?? [])].filter((arquivo) => {
      if (!combina(arquivo, tipos)) novas.push(`"${arquivo.name}" não é de um tipo aceito.`);
      else if (tamanhoMaximo && arquivo.size > tamanhoMaximo * MB) {
        novas.push(`"${arquivo.name}" tem ${tamanho(arquivo.size)}. O limite é ${numero.format(tamanhoMaximo)} MB.`);
      } else return true;
      return false;
    });
    definirRecusas(novas);
    if (bons.length === 0) return;
    if (!varios) return aoMudar(bons.slice(0, 1));
    const chave = (arquivo: File) => `${arquivo.name}/${arquivo.size}/${arquivo.lastModified}`;
    const existentes = new Set(arquivos.map(chave));
    aoMudar([...arquivos, ...bons.filter((arquivo) => !existentes.has(chave(arquivo)))]);
  }

  return (
    <div className="ds-envio">
      <div className={classes('ds-envio-area', emCima && 'ds-envio-em-cima', parado && 'ds-envio-parado')}>
        <IconeEnviar />
        <span className="ds-envio-texto">
          <strong>
            {varios ? 'Arraste os arquivos para cá' : 'Arraste o arquivo para cá'}
          </strong>
          {texto ? <span id={`${id}-instrucao`}>{texto}</span> : null}
        </span>
        <span className="ds-botao ds-botao-secundario" aria-hidden="true">
          {arquivos.length === 0 ? 'Escolher arquivo' : varios ? 'Escolher mais' : 'Trocar arquivo'}
        </span>
        {/* Cobre a área toda: clicar, arrastar ou usar o teclado dá no mesmo. */}
        <input
          {...ligacoes}
          ref={campo}
          type="file"
          accept={aceita || undefined}
          multiple={varios}
          disabled={parado}
          required={required && arquivos.length === 0}
          aria-describedby={[texto && `${id}-instrucao`, descricaoDoCampo].filter(Boolean).join(' ') || undefined}
          onDragEnter={() => definirEmCima(true)}
          onDragLeave={() => definirEmCima(false)}
          onDrop={() => definirEmCima(false)}
          onChange={(evento) => {
            escolher(evento.target.files);
            // Para poder escolher de novo o mesmo arquivo depois de tirar.
            evento.target.value = '';
          }}
        />
      </div>
      <div role="alert" className="ds-envio-recusas">
        {recusas.map((recusa) => (
          <p key={recusa} className="ds-campo-erro">{recusa}</p>
        ))}
      </div>
      {arquivos.length > 0 ? (
        <ul className="ds-envio-lista">
          {arquivos.map((arquivo, posicao) => (
            <li key={`${arquivo.name}-${arquivo.size}-${arquivo.lastModified}`}>
              <IconeArquivo />
              <span className="ds-envio-texto">
                <span>{arquivo.name}</span>
                <span>{tamanho(arquivo.size)}</span>
              </span>
              {parado ? null : (
                <Botao
                  variante="texto"
                  aria-label={`Tirar ${arquivo.name}`}
                  onClick={() => {
                    aoMudar(arquivos.filter((_, i) => i !== posicao));
                    campo.current?.focus();
                  }}
                >
                  Tirar
                </Botao>
              )}
            </li>
          ))}
        </ul>
      ) : null}
      {enviando && progresso !== undefined ? (
        <progress className="ds-envio-progresso" max={100} value={progresso} aria-label="Envio" />
      ) : null}
      <span role="status" className={enviando ? 'ds-campo-ajuda' : 'ds-so-leitor'}>
        {enviando
          ? 'Enviando. Não feche esta página.'
          : arquivos.length === 0
            ? ''
            : arquivos.length === 1
              ? '1 arquivo escolhido'
              : `${arquivos.length} arquivos escolhidos`}
      </span>
    </div>
  );
}
