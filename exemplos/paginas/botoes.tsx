import { useState } from 'react';

import { Botao, Cartao, classesDoBotao } from '../../componentes/index.js';

const espera = (ms: number) => new Promise((pronto) => setTimeout(pronto, ms));

export function Botoes() {
  const [carregando, definirCarregando] = useState(false);
  return (
    <Cartao>
      <div className="ds-acoes">
        <Botao variante="principal">Enviar pedido</Botao>
        <Botao>Salvar rascunho</Botao>
        <Botao variante="texto">Ver detalhes</Botao>
        <Botao variante="perigo">Excluir</Botao>
        <Botao disabled>Desabilitado</Botao>
        <Botao
          carregando={carregando}
          onClick={async () => {
            definirCarregando(true);
            await espera(1500);
            definirCarregando(false);
          }}
        >
          Atualizar dados
        </Botao>
        <a href="#/tabela" className={classesDoBotao()}>Link com cara de botão</a>
      </div>
    </Cartao>
  );
}
