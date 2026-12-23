'use client';

import { useEffect, useId, useRef, useState, type ElementType, type ReactNode } from 'react';

import { Janela } from './dialogo.js';
import { IconeMenu } from './icones.js';

export interface ItemDoMenu {
  rotulo: string;
  href: string;
  icone?: ReactNode;
}

export interface GrupoDoMenu {
  titulo?: string;
  itens: ItemDoMenu[];
}

export interface PropsEstruturaInterna {
  /** A marca ou o nome do sistema, no alto do menu. */
  sistema: ReactNode;
  /** Só o que a pessoa pode usar, na ordem do trabalho. */
  menu: GrupoDoMenu[];
  /** O endereço da página atual, para destacar o item dela. */
  caminho: string;
  /** O link do seu roteador, que recebe `href`. Sem ele, usa `<a>`. */
  link?: ElementType;
  /** Onde a pessoa está, à esquerda da barra do topo. */
  local?: ReactNode;
  /** O nome da pessoa e o botão de sair, à direita. */
  conta?: ReactNode;
  /** No pé do menu. */
  rodape?: ReactNode;
  children: ReactNode;
}

/** Em `/pedidos/12`, o item atual é `/pedidos`. Vale o endereço mais comprido que servir. */
function itemAtual(menu: GrupoDoMenu[], caminho: string): string | undefined {
  return menu
    .flatMap((grupo) => grupo.itens.map((item) => item.href))
    .filter((href) => caminho === href || caminho.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
}

function Menu({
  menu,
  caminho,
  link: Link = 'a',
  aoEscolher,
}: Pick<PropsEstruturaInterna, 'menu' | 'caminho' | 'link'> & { aoEscolher?: () => void }) {
  const id = useId();
  const atual = itemAtual(menu, caminho);
  return (
    <nav className="ds-menu" aria-label="Menu principal">
      {menu.map(({ titulo, itens }, posicao) => (
        <div key={posicao}>
          {titulo ? <p id={`${id}-${posicao}`} className="ds-menu-titulo">{titulo}</p> : null}
          <ul aria-labelledby={titulo ? `${id}-${posicao}` : undefined}>
            {itens.map(({ rotulo, href, icone }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="ds-menu-item"
                  aria-current={href === atual ? (href === caminho ? 'page' : 'true') : undefined}
                  onClick={aoEscolher}
                >
                  {icone}
                  {rotulo}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Menu lateral, barra do topo e conteúdo. Abaixo de 1024 px, o menu vira gaveta. */
export function EstruturaInterna({
  sistema,
  menu,
  caminho,
  link,
  local,
  conta,
  rodape,
  children,
}: PropsEstruturaInterna) {
  const [aberto, definirAberto] = useState(false);
  const conteudo = useRef<HTMLElement>(null);

  // A janela cresceu, ou o tablet virou: o menu fixo voltou, e a gaveta sobra.
  useEffect(() => {
    const largo = matchMedia('(min-width: 1024px)');
    const fechar = () => definirAberto(false);
    largo.addEventListener('change', fechar);
    return () => largo.removeEventListener('change', fechar);
  }, []);

  return (
    <div className="ds-estrutura">
      <a
        href="#conteudo"
        className="ds-pular"
        onClick={(evento) => {
          evento.preventDefault();
          conteudo.current?.focus();
        }}
      >
        Pular para o conteúdo
      </a>
      <aside className="ds-estrutura-lado" aria-label="Menu e sistema">
        <div className="ds-estrutura-sistema">{sistema}</div>
        <Menu menu={menu} caminho={caminho} link={link} />
        {rodape ? <div className="ds-estrutura-rodape">{rodape}</div> : null}
      </aside>
      <Janela
        aberto={aberto}
        aoFechar={() => definirAberto(false)}
        titulo={sistema}
        className="ds-dialogo ds-gaveta"
      >
        <Menu menu={menu} caminho={caminho} link={link} aoEscolher={() => definirAberto(false)} />
        {rodape ? <div className="ds-estrutura-rodape">{rodape}</div> : null}
      </Janela>
      <header className="ds-topo">
        <button
          type="button"
          className="ds-fechar ds-topo-menu"
          aria-label="Abrir o menu"
          aria-haspopup="dialog"
          onClick={() => definirAberto(true)}
        >
          <IconeMenu />
        </button>
        <div className="ds-topo-local">{local}</div>
        {conta ? <div className="ds-topo-conta">{conta}</div> : null}
      </header>
      <main ref={conteudo} id="conteudo" className="ds-estrutura-conteudo" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
