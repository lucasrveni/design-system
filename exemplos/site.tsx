import '../tokens/fontes.css';
import '../tokens/tokens.css';
import '../tokens/base.css';
import '../componentes/componentes.css';
import './site.css';

import { StrictMode, useEffect, useRef, useState, useSyncExternalStore, type ComponentType, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';

import codigoAvisos from 'codigo:./paginas/avisos.tsx';
import codigoBotoes from 'codigo:./paginas/botoes.tsx';
import codigoCampos from 'codigo:./paginas/campos.tsx';
import codigoFormulario from 'codigo:./paginas/formulario.tsx';
import codigoGraficos from 'codigo:./paginas/graficos.tsx';
import codigoJanelas from 'codigo:./paginas/janelas.tsx';
import codigoTabela from 'codigo:./paginas/tabela.tsx';

import { AvisosRapidos, Campo, Cartao, EstruturaInterna, Selecao, SeletorDeTema } from '../componentes/index.js';
import * as icones from './icones.js';
import { Avisos } from './paginas/avisos.js';
import { Botoes } from './paginas/botoes.js';
import { CamposEspeciais } from './paginas/campos.js';
import { Formulario } from './paginas/formulario.js';
import { Graficos } from './paginas/graficos.js';
import { Janelas } from './paginas/janelas.js';
import { Lista } from './paginas/tabela.js';

const REPOSITORIO = 'https://github.com/lucasrveni/design-system';

interface Pagina {
  href: string;
  rotulo: string;
  icone?: ReactNode;
  resumo: string;
  regras: string;
  Exemplo: ComponentType;
  codigo: string;
}

const GRUPOS: { titulo: string; itens: Pagina[] }[] = [
  {
    titulo: 'Pedir informação',
    itens: [
      {
        href: '#/botoes',
        rotulo: 'Botões',
        icone: icones.formulario,
        resumo: 'O botão diz o que faz. O verde é a ação da tela, e só há um por tela.',
        regras: 'componentes.md#botões',
        Exemplo: Botoes,
        codigo: codigoBotoes,
      },
      {
        href: '#/formulario',
        rotulo: 'Formulário',
        icone: icones.formulario,
        resumo: 'Envie sem preencher para ver os erros junto dos campos e o resumo no topo.',
        regras: 'formularios.md',
        Exemplo: Formulario,
        codigo: codigoFormulario,
      },
      {
        href: '#/campos',
        rotulo: 'Máscara, data e arquivo',
        icone: icones.formulario,
        resumo: 'A tela mostra com pontuação, e o sistema recebe sem.',
        regras: 'formularios.md#campos',
        Exemplo: CamposEspeciais,
        codigo: codigoCampos,
      },
    ],
  },
  {
    titulo: 'Responder à pessoa',
    itens: [
      {
        href: '#/janelas',
        rotulo: 'Diálogos e painel',
        icone: icones.mensagem,
        resumo: 'Para uma tarefa curta, confirmar algo importante ou espiar um detalhe.',
        regras: 'componentes.md#mostrar-algo-sem-sair-da-tela',
        Exemplo: Janelas,
        codigo: codigoJanelas,
      },
      {
        href: '#/avisos',
        rotulo: 'Avisos e selos',
        icone: icones.mensagem,
        resumo: 'A cor nunca fala sozinha: sempre há ícone e texto.',
        regras: 'componentes.md#avisos',
        Exemplo: Avisos,
        codigo: codigoAvisos,
      },
    ],
  },
  {
    titulo: 'Mostrar dados',
    itens: [
      {
        href: '#/tabela',
        rotulo: 'Tabela',
        icone: icones.tabela,
        resumo: 'Número à direita, com páginas de 25, 50 ou 100 linhas.',
        regras: 'tabelas-e-numeros.md',
        Exemplo: Lista,
        codigo: codigoTabela,
      },
      {
        href: '#/graficos',
        rotulo: 'Gráficos',
        icone: icones.grafico,
        resumo: 'Passe o ponteiro, toque ou use as setas do teclado para ver os números.',
        regras: 'tabelas-e-numeros.md#gráficos',
        Exemplo: Graficos,
        codigo: codigoGraficos,
      },
    ],
  },
];

const INICIO = { href: '#/', rotulo: 'Início', icone: icones.inicio };
const PAGINAS = GRUPOS.flatMap(({ itens }) => itens);

function acompanharEndereco(avisar: () => void) {
  addEventListener('hashchange', avisar);
  return () => removeEventListener('hashchange', avisar);
}

function Inicio() {
  return (
    <>
      <p>
        A base comum para os sistemas da Prefeitura. Aqui os componentes funcionam de verdade. Troque
        o perfil e a aparência no topo para ver como ficam.
      </p>
      <div className="exemplo-colunas">
        {PAGINAS.map(({ href, rotulo, resumo }) => (
          <Cartao key={href} titulo={<a href={href}>{rotulo}</a>}>
            {resumo}
          </Cartao>
        ))}
      </div>
      <Cartao titulo="Para usar no seu sistema">
        <ul className="exemplo-lista">
          <li><a href={`${REPOSITORIO}/blob/main/docs/projeto-novo.md`}>Vou criar um sistema</a></li>
          <li><a href={`${REPOSITORIO}/blob/main/docs/projeto-existente.md`}>Meu sistema já existe</a></li>
          <li><a href={`${REPOSITORIO}/blob/main/docs/react.md`}>Meu sistema usa React</a></li>
          <li><a href="exemplos/perfis.html">Meu sistema não usa React: exemplo só com HTML e CSS</a></li>
        </ul>
      </Cartao>
    </>
  );
}

function Site() {
  const endereco = useSyncExternalStore(acompanharEndereco, () => location.hash || '#/');
  const [perfil, definirPerfil] = useState('publico');
  const titulo = useRef<HTMLHeadingElement>(null);
  const [codigoAberto, definirCodigoAberto] = useState(false);
  const pagina = PAGINAS.find(({ href }) => href === endereco);
  const anterior = useRef(pagina);
  const nome = pagina?.rotulo ?? 'Design system da Prefeitura';

  // Trocar de página sem recarregar: o título da aba e o foco acompanham.
  useEffect(() => {
    document.title = pagina ? `${pagina.rotulo} · Design system da Prefeitura` : 'Design system da Prefeitura';
    if (anterior.current === pagina) return;
    anterior.current = pagina;
    scrollTo(0, 0);
    titulo.current?.focus();
  }, [pagina]);

  return (
    <EstruturaInterna
      sistema="Design system"
      menu={[{ itens: [INICIO] }, ...GRUPOS]}
      caminho={pagina?.href ?? INICIO.href}
      local={pagina?.rotulo ?? INICIO.rotulo}
      conta={<a href={REPOSITORIO}>GitHub</a>}
      rodape="Versão 0.4, em teste"
    >
      <div key={endereco} className="exemplo-pagina ds-aparecer" data-perfil={perfil}>
        <h1 ref={titulo} tabIndex={-1}>{nome}</h1>
        <div className="exemplo-colunas">
          <Campo rotulo="Perfil">
            <Selecao value={perfil} onChange={(evento) => definirPerfil(evento.target.value)}>
              <option value="publico">Público, para o cidadão</option>
              <option value="interno">Interno, para a equipe</option>
            </Selecao>
          </Campo>
          <SeletorDeTema />
        </div>
        {pagina ? (
          <>
            <p>
              {pagina.resumo} <a href={`${REPOSITORIO}/blob/main/docs/${pagina.regras}`}>Ver as regras</a>
            </p>
            <pagina.Exemplo key={pagina.href} />
            <details className="exemplo-codigo" onToggle={(evento) => definirCodigoAberto(evento.currentTarget.open)}>
              <summary>Ver o código desta página</summary>
              {codigoAberto ? <pre tabIndex={0}><code>{pagina.codigo}</code></pre> : null}
            </details>
          </>
        ) : (
          <Inicio />
        )}
      </div>
    </EstruturaInterna>
  );
}

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <AvisosRapidos>
      <Site />
    </AvisosRapidos>
  </StrictMode>,
);
