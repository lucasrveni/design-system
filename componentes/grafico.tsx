'use client';

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';

import { Tabela } from './tabela.js';
import { useEfeitoDeLayout } from './util.js';

type Formato = Intl.NumberFormatOptions;

interface PropsDeGrafico {
  /** Diz o que se vê, com o período: "Pedidos recebidos por mês, em 2027". */
  titulo: ReactNode;
  descricao?: ReactNode;
  /** Como escrever os números. Dinheiro: `{ style: 'currency', currency: 'BRL' }`. */
  formato?: Formato;
}

export interface SerieDoGrafico {
  nome: string;
  /** Um valor por categoria. `null` é "sem dado", e a linha se interrompe ali. */
  valores: (number | null)[];
}

export interface PropsGraficoDeLinhas extends PropsDeGrafico {
  /** O que vai no eixo de baixo: os meses, por exemplo. */
  categorias: string[];
  /** O nome dessa coluna na tabela: "Mês". */
  nomeDasCategorias: string;
  /** Até seis. */
  series: SerieDoGrafico[];
  /** A posição da primeira categoria que é previsão. Dali em diante, a linha é tracejada. */
  previsaoDesde?: number;
  /** Uma linha de referência, como um teto. */
  limite?: { nome: string; valor: number };
  altura?: number;
}

// Um símbolo por série, para não depender da cor.
const SIMBOLOS = [
  'M-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0z',
  'M-4-4h8v8h-8z',
  'M0-5 5 4H-5z',
  'M0-5.5 5.5 0 0 5.5-5.5 0z',
  'M0 5 5-4H-5z',
  'M-2-5h4v3h3v4H2v3h-4V2h-3v-4h3z',
];
const cor = (posicao: number) => `var(--ds-serie-${posicao + 1})`;

const LETRA = 7;
const TOPO = 12;

/** De quatro a seis marcas redondas que cobrem os valores, sempre com o zero. */
function marcasDoEixo(valores: number[]): number[] {
  const menor = Math.min(0, ...valores);
  const maior = Math.max(0, ...valores);
  const bruto = (maior - menor || 1) / 5;
  const potencia = 10 ** Math.floor(Math.log10(bruto));
  const passo = [1, 2, 2.5, 5, 10].map((n) => n * potencia).find((n) => n >= bruto * 0.999)!;
  const primeira = Math.floor(menor / passo + 1e-9);
  const ultima = Math.max(primeira + 1, Math.ceil(maior / passo - 1e-9));
  return Array.from({ length: ultima - primeira + 1 }, (_, i) => Number(((primeira + i) * passo).toPrecision(12)));
}

function escreverEixo(marcas: number[], formato?: Formato): (valor: number) => string {
  const grande = Math.max(...marcas.map(Math.abs)) >= 10000;
  const curto = new Intl.NumberFormat('pt-BR', {
    ...formato,
    ...(grande ? { notation: 'compact' as const } : {}),
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return (valor) => curto.format(valor);
}

function Simbolo({ serie, x, y, grande }: { serie: number; x: number; y: number; grande?: boolean }) {
  return (
    <path
      className="ds-grafico-ponto"
      d={SIMBOLOS[serie]}
      transform={`translate(${x} ${y})${grande ? ' scale(1.4)' : ''}`}
      fill={cor(serie)}
    />
  );
}

/** Como um valor muda no tempo. Traz a tabela com os mesmos números. */
export function GraficoDeLinhas({
  titulo,
  descricao,
  formato,
  categorias,
  nomeDasCategorias,
  series,
  previsaoDesde = Infinity,
  limite,
  altura = 280,
}: PropsGraficoDeLinhas) {
  const id = useId();
  const area = useRef<HTMLDivElement>(null);
  const [largura, definirLargura] = useState(0);
  const [aberta, definirAberta] = useState<number | null>(null);

  // O desenho depende da largura, então só existe no navegador. No servidor sai a tabela.
  useEfeitoDeLayout(() => {
    const elemento = area.current!;
    const observador = new ResizeObserver(() => definirLargura(elemento.clientWidth));
    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  const completo = new Intl.NumberFormat('pt-BR', formato);
  const escrever = (valor: number | null | undefined) => (valor == null ? 'Sem dado' : completo.format(valor));
  const temPrevisao = previsaoDesde < categorias.length;
  const ultimo = categorias.length - 1;

  const todos = series.flatMap(({ valores }) => valores.filter((valor): valor is number => valor !== null));
  const marcas = marcasDoEixo(limite ? [...todos, limite.valor] : todos);
  const noEixo = escreverEixo(marcas, formato);

  const larguraDaCategoria = Math.max(...categorias.map((nome) => nome.length), 1) * LETRA + 12;
  const esquerda = Math.max(...marcas.map((marca) => noEixo(marca).length)) * LETRA + 12;
  const direita = Math.max(16, larguraDaCategoria / 2);
  const base = altura - 28;
  const larguraUtil = Math.max(1, largura - esquerda - direita);
  const x = (i: number) => esquerda + (ultimo > 0 ? (i / ultimo) * larguraUtil : larguraUtil / 2);
  const y = (valor: number) =>
    base - ((valor - marcas[0]) / (marcas[marcas.length - 1] - marcas[0])) * (base - TOPO);

  const cabem = Math.max(1, Math.floor(larguraUtil / larguraDaCategoria));
  const salto = Math.ceil(categorias.length / cabem);
  const comTodosOsPontos = larguraUtil / Math.max(1, ultimo) >= 24;

  function apontar(evento: PointerEvent<HTMLDivElement>) {
    const posicao = evento.clientX - area.current!.getBoundingClientRect().left - esquerda;
    definirAberta(Math.min(ultimo, Math.max(0, Math.round((posicao / larguraUtil) * ultimo))));
  }

  function teclar(evento: KeyboardEvent) {
    const atual = aberta ?? -1;
    const destino = {
      ArrowRight: Math.min(ultimo, atual + 1),
      ArrowLeft: Math.max(0, atual - 1),
      Home: 0,
      End: ultimo,
      Escape: null,
    }[evento.key];
    if (destino === undefined || (evento.key === 'Escape' && aberta === null)) return;
    evento.preventDefault();
    definirAberta(destino);
  }

  return (
    <figure className="ds-grafico" aria-labelledby={`${id}-titulo`}>
      <figcaption>
        <span id={`${id}-titulo`} className="ds-grafico-titulo">{titulo}</span>
        {descricao ? <span className="ds-grafico-descricao">{descricao}</span> : null}
      </figcaption>
      {series.length > 1 || temPrevisao ? (
        <ul className="ds-grafico-legenda" aria-hidden="true">
          {series.length > 1
            ? series.map(({ nome }, serie) => (
                <li key={nome}>
                  <svg width="24" height="14" viewBox="-12 -7 24 14">
                    <path d="M-12 0h24" stroke={cor(serie)} strokeWidth="2" />
                    <Simbolo serie={serie} x={0} y={0} />
                  </svg>
                  {nome}
                </li>
              ))
            : null}
          {temPrevisao ? (
            <li>
              <svg width="24" height="14" viewBox="-12 -7 24 14">
                <path d="M-12 0h24" stroke="currentColor" strokeWidth="2" strokeDasharray="6 4" />
              </svg>
              Previsão
            </li>
          ) : null}
        </ul>
      ) : null}
      <div
        ref={area}
        className="ds-grafico-area"
        style={{ height: altura }}
        role="group"
        tabIndex={0}
        aria-label="Gráfico. Use as setas para ler cada ponto"
        onPointerMove={apontar}
        onPointerDown={apontar}
        onPointerLeave={() => definirAberta(null)}
        onBlur={() => definirAberta(null)}
        onKeyDown={teclar}
      >
        {largura > 0 ? (
          <svg width={largura} height={altura} aria-hidden="true">
            {marcas.map((marca) => (
              <g key={marca}>
                <path
                  className={marca === 0 ? 'ds-grafico-eixo' : 'ds-grafico-grade'}
                  d={`M${esquerda} ${y(marca)}H${largura - direita + 8}`}
                />
                <text x={esquerda - 8} y={y(marca)} dy="0.35em" textAnchor="end">{noEixo(marca)}</text>
              </g>
            ))}
            {categorias.map((nome, i) =>
              i % salto === 0 ? (
                <text key={i} x={x(i)} y={altura - 6} textAnchor="middle">{nome}</text>
              ) : null,
            )}
            {limite ? (
              <path className="ds-grafico-limite" d={`M${esquerda} ${y(limite.valor)}H${largura - direita + 8}`} />
            ) : null}
            {aberta !== null ? <path className="ds-grafico-guia" d={`M${x(aberta)} ${TOPO}V${base}`} /> : null}
            {series.map(({ nome, valores }, serie) => (
              <g key={nome}>
                {[false, true].map((previsto) => (
                  <path
                    key={String(previsto)}
                    className="ds-grafico-linha"
                    stroke={cor(serie)}
                    strokeDasharray={previsto ? '6 4' : undefined}
                    d={valores
                      .map((valor, i) => {
                        const anterior = valores[i - 1];
                        if (valor == null || anterior == null || i >= previsaoDesde !== previsto) return '';
                        return `M${x(i - 1)} ${y(anterior)}L${x(i)} ${y(valor)}`;
                      })
                      .join('')}
                  />
                ))}
                {valores.map((valor, i) => {
                  const sozinho = valores[i - 1] == null && valores[i + 1] == null;
                  const comSimbolo = comTodosOsPontos || i % salto === 0 || sozinho || i === aberta;
                  if (valor == null || !comSimbolo) return null;
                  return <Simbolo key={i} serie={serie} x={x(i)} y={y(valor)} grande={i === aberta} />;
                })}
              </g>
            ))}
            {limite ? (
              <text
                className="ds-grafico-limite-nome"
                x={esquerda + 4}
                y={y(limite.valor) + (y(limite.valor) - TOPO < 20 ? 16 : -6)}
              >
                {limite.nome}: {escrever(limite.valor)}
              </text>
            ) : null}
          </svg>
        ) : null}
        <div role="status">
          {aberta !== null ? (
            <div
              className="ds-grafico-detalhe"
              style={x(aberta) > largura / 2 ? { right: largura - x(aberta) + 12 } : { left: x(aberta) + 12 }}
            >
              <strong>
                {categorias[aberta]}
                {aberta >= previsaoDesde ? ' (previsão)' : ''}
              </strong>
              {series.map(({ nome, valores }, serie) => (
                <span key={nome}>
                  <svg width="14" height="14" viewBox="-7 -7 14 14" aria-hidden="true">
                    <Simbolo serie={serie} x={0} y={0} />
                  </svg>
                  {nome}: <b>{escrever(valores[aberta])}</b>
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      <details className="ds-grafico-tabela">
        <summary>Ver em tabela</summary>
        <Tabela legenda={titulo} fixarPrimeiraColuna>
          <thead>
            <tr>
              <th scope="col">{nomeDasCategorias}</th>
              {series.map(({ nome }) => (
                <th key={nome} scope="col" className="ds-numero">{nome}</th>
              ))}
              {limite ? <th scope="col" className="ds-numero">{limite.nome}</th> : null}
            </tr>
          </thead>
          <tbody>
            {categorias.map((categoria, i) => (
              <tr key={i}>
                <th scope="row">
                  {categoria}
                  {i >= previsaoDesde ? ' (previsão)' : ''}
                </th>
                {series.map(({ nome, valores }) => (
                  <td key={nome} className="ds-numero">{escrever(valores[i])}</td>
                ))}
                {limite ? <td className="ds-numero">{escrever(limite.valor)}</td> : null}
              </tr>
            ))}
          </tbody>
        </Tabela>
      </details>
    </figure>
  );
}

export interface PropsGraficoDeBarras extends PropsDeGrafico {
  /** Na ordem em que devem aparecer. `null` é "sem dado". */
  itens: { rotulo: string; valor: number | null }[];
}

/** Comparar valores entre si. Cada barra já traz o seu número escrito. */
export function GraficoDeBarras({ titulo, descricao, formato, itens }: PropsGraficoDeBarras) {
  const id = useId();
  const completo = new Intl.NumberFormat('pt-BR', formato);
  const valores = itens.map(({ valor }) => valor ?? 0);
  const menor = Math.min(0, ...valores);
  const total = Math.max(0, ...valores) - menor || 1;
  const parte = (valor: number) => `${(valor / total) * 100}%`;

  return (
    <figure className="ds-grafico" aria-labelledby={`${id}-titulo`}>
      <figcaption>
        <span id={`${id}-titulo`} className="ds-grafico-titulo">{titulo}</span>
        {descricao ? <span className="ds-grafico-descricao">{descricao}</span> : null}
      </figcaption>
      <ul className="ds-barras">
        {itens.map(({ rotulo, valor }) => (
          <li key={rotulo}>
            <span className="ds-barras-rotulo">{rotulo}</span>
            <span className="ds-barras-trilho" aria-hidden="true">
              {valor ? (
                <span
                  className={valor < 0 ? 'ds-barras-barra ds-barras-negativa' : 'ds-barras-barra'}
                  style={{ left: parte(Math.min(0, valor) - menor), width: parte(Math.abs(valor)) }}
                />
              ) : null}
            </span>
            <span className="ds-barras-valor">{valor === null ? 'Sem dado' : completo.format(valor)}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
