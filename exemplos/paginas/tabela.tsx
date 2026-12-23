import { useState } from 'react';

import {
  Botao,
  Cartao,
  Paginacao,
  Selo,
  Tabela,
} from '../../componentes/index.js';

const PEDIDOS = Array.from({ length: 60 }, (_, i) => ({
  protocolo: String(i + 1).padStart(4, '0'),
  servico: ['Alvará de funcionamento', 'Certidão', 'Licença'][i % 3],
  taxa: i % 3 === 2 ? 'Sem taxa definida' : ['R$ 1.234,56', 'R$ 45,00'][i % 3],
  pronto: i % 2 === 0,
}));

export function Lista() {
  const [pagina, definirPagina] = useState(1);
  const [porPagina, definirPorPagina] = useState(25);
  return (
    <Cartao>
      <Tabela legenda="Pedidos, com serviço, situação e taxa" fixarPrimeiraColuna>
        <thead>
          <tr>
            <th scope="col">Protocolo</th>
            <th scope="col">Serviço</th>
            <th scope="col">Situação</th>
            <th scope="col" className="ds-numero">Taxa</th>
            <th scope="col">Ação</th>
          </tr>
        </thead>
        <tbody>
          {PEDIDOS.slice((pagina - 1) * porPagina, pagina * porPagina).slice(0, 5).map((pedido) => (
            <tr key={pedido.protocolo}>
              <th scope="row">{pedido.protocolo}</th>
              <td>{pedido.servico}</td>
              <td>{pedido.pronto ? <Selo tom="sucesso">Aprovado</Selo> : <Selo tom="informacao">Em análise</Selo>}</td>
              <td className="ds-numero">{pedido.taxa}</td>
              <td><Botao pequeno aria-label={`Abrir o pedido ${pedido.protocolo}`}>Abrir</Botao></td>
            </tr>
          ))}
        </tbody>
      </Tabela>
      <Paginacao
        pagina={pagina}
        porPagina={porPagina}
        total={PEDIDOS.length}
        aoMudarPagina={definirPagina}
        aoMudarPorPagina={(quantas) => {
          definirPorPagina(quantas);
          definirPagina(1);
        }}
        itens="pedidos"
      />
      <p className="exemplo-nota">Para caber aqui, o exemplo mostra só as 5 primeiras linhas de cada página.</p>
    </Cartao>
  );
}
