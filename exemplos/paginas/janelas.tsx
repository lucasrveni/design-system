import { useState } from 'react';

import {
  Ajuda,
  Botao,
  Campo,
  Cartao,
  Dialogo,
  DialogoDeConfirmacao,
  Entrada,
  PainelLateral,
  Selo,
  useAvisoRapido,
} from '../../componentes/index.js';

const espera = (ms: number) => new Promise((pronto) => setTimeout(pronto, ms));

export function Janelas() {
  const avisar = useAvisoRapido();
  const [aberta, definirAberta] = useState<'dialogo' | 'painel' | 'publicar' | 'falha' | null>(null);
  const fechar = () => definirAberta(null);
  return (
    <Cartao>
      <div className="ds-acoes">
        <Botao onClick={() => definirAberta('dialogo')}>Trocar o nome</Botao>
        <Botao onClick={() => definirAberta('painel')}>Ver o pedido</Botao>
        <Botao onClick={() => definirAberta('publicar')}>Publicar lista</Botao>
        <Botao onClick={() => definirAberta('falha')}>Excluir pedido</Botao>
      </div>
      <Dialogo
        aberto={aberta === 'dialogo'}
        aoFechar={fechar}
        titulo="Trocar o nome"
        acoes={
          <>
            <Botao onClick={fechar}>Cancelar</Botao>
            <Botao variante="principal" onClick={fechar}>Salvar nome</Botao>
          </>
        }
      >
        <Campo rotulo="Nome" aoLado={<Ajuda assunto="nome">Como a lista aparece para todos.</Ajuda>}>
          <Entrada defaultValue="Lista de março" />
        </Campo>
      </Dialogo>
      <PainelLateral aberto={aberta === 'painel'} aoFechar={fechar} titulo="Pedido 0001">
        <Selo tom="informacao">Em análise</Selo>
        <p>Alvará pedido em 02/03/2027.</p>
      </PainelLateral>
      <DialogoDeConfirmacao
        aberto={aberta === 'publicar'}
        aoFechar={fechar}
        titulo="Publicar esta lista?"
        acao="Publicar lista"
        aoConfirmar={async () => {
          await espera(800);
          avisar('Lista publicada');
        }}
      >
        Depois de publicada, qualquer pessoa pode ver.
      </DialogoDeConfirmacao>
      <DialogoDeConfirmacao
        aberto={aberta === 'falha'}
        aoFechar={fechar}
        titulo="Excluir este pedido?"
        acao="Excluir pedido"
        perigo
        aoConfirmar={async () => {
          await espera(300);
          throw new Error('falha de exemplo');
        }}
      >
        O pedido some da lista e não dá para recuperar. (Neste exemplo, a exclusão sempre falha.)
      </DialogoDeConfirmacao>
    </Cartao>
  );
}
