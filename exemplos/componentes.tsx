import '../tokens/fontes.css';
import '../tokens/tokens.css';
import '../tokens/base.css';
import '../componentes/componentes.css';
import './componentes.css';

import { StrictMode, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';

import {
  Ajuda,
  AreaDeTexto,
  Aviso,
  AvisosRapidos,
  Botao,
  Campo,
  Carregando,
  Cartao,
  Dialogo,
  DialogoDeConfirmacao,
  Entrada,
  Marcacao,
  Opcoes,
  Paginacao,
  PainelLateral,
  ResumoDeErros,
  Selecao,
  Selo,
  SeletorDeTema,
  Tabela,
  Vazio,
  classesDoBotao,
  useAvisoRapido,
} from '../componentes/index.js';

const espera = (ms: number) => new Promise((pronto) => setTimeout(pronto, ms));

function Botoes() {
  const [carregando, definirCarregando] = useState(false);
  return (
    <Cartao titulo="Botões">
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
        <a href="#tabela" className={classesDoBotao()}>Link com cara de botão</a>
      </div>
    </Cartao>
  );
}

function Formulario() {
  const avisar = useAvisoRapido();
  const [erros, definirErros] = useState<Record<string, string>>({});
  const [entrega, definirEntrega] = useState<string | null>(null);

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const novos: Record<string, string> = {};
    const digitos = String(dados.get('cpf')).replace(/\D/g, '');
    if (digitos.length !== 11) novos.cpf = `O CPF tem 11 números. Você digitou ${digitos.length}.`;
    if (!dados.get('servico')) novos.servico = 'Escolha um serviço.';
    if (!entrega) novos.entrega = 'Escolha como quer receber.';
    if (!dados.get('termo')) novos.termo = 'Marque para continuar.';
    definirErros(novos);
    if (Object.keys(novos).length === 0) avisar('Pedido enviado');
  }

  return (
    <Cartao titulo="Formulário">
      <form className="exemplo-pilha" onSubmit={enviar} noValidate>
        <ResumoDeErros erros={Object.entries(erros).map(([id, mensagem]) => ({ id, mensagem }))} />
        <Campo id="cpf" rotulo="CPF" ajuda="Só os números" erro={erros.cpf} obrigatorio>
          <Entrada name="cpf" inputMode="numeric" />
        </Campo>
        <Campo
          id="servico"
          rotulo="Serviço"
          erro={erros.servico}
          obrigatorio
          aoLado={<Ajuda assunto="serviço">O que você quer pedir à Prefeitura. Cada serviço tem o seu prazo.</Ajuda>}
        >
          <Selecao name="servico" defaultValue="">
            <option value="">Escolha</option>
            <option>Alvará</option>
            <option>Certidão</option>
          </Selecao>
        </Campo>
        <Opcoes
          id="entrega"
          rotulo="Como quer receber?"
          opcoes={[
            { valor: 'email', rotulo: 'Por e-mail' },
            { valor: 'balcao', rotulo: 'No balcão' },
          ]}
          valor={entrega}
          aoMudar={definirEntrega}
          erro={erros.entrega}
          obrigatorio
        />
        <Campo rotulo="Observação">
          <AreaDeTexto name="observacao" placeholder="Se quiser contar algo mais" />
        </Campo>
        <Marcacao id="termo" name="termo" rotulo="Li e aceito as regras do serviço" erro={erros.termo} required />
        <div className="ds-acoes">
          <Botao type="submit" variante="principal">Enviar pedido</Botao>
        </div>
      </form>
    </Cartao>
  );
}

function Janelas() {
  const avisar = useAvisoRapido();
  const [aberta, definirAberta] = useState<'dialogo' | 'painel' | 'publicar' | 'falha' | null>(null);
  const fechar = () => definirAberta(null);
  return (
    <Cartao titulo="Diálogos e painel">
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

const PEDIDOS = Array.from({ length: 60 }, (_, i) => ({
  protocolo: String(i + 1).padStart(4, '0'),
  servico: ['Alvará de funcionamento', 'Certidão', 'Licença'][i % 3],
  taxa: i % 3 === 2 ? 'Sem taxa definida' : ['R$ 1.234,56', 'R$ 45,00'][i % 3],
  pronto: i % 2 === 0,
}));

function Lista() {
  const [pagina, definirPagina] = useState(1);
  const [porPagina, definirPorPagina] = useState(25);
  return (
    <Cartao titulo="Tabela" id="tabela">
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

function Exemplo() {
  const [perfil, definirPerfil] = useState('publico');
  return (
    <AvisosRapidos>
      <main className="exemplo-pagina" data-perfil={perfil}>
        <h1>Componentes</h1>
        <div className="exemplo-ajustes">
          <Campo rotulo="Perfil">
            <Selecao value={perfil} onChange={(evento) => definirPerfil(evento.target.value)}>
              <option value="publico">Público</option>
              <option value="interno">Interno</option>
            </Selecao>
          </Campo>
          <SeletorDeTema />
        </div>
        <Botoes />
        <Formulario />
        <Janelas />
        <Cartao titulo="Selos">
          <div className="ds-acoes">
            <Selo tom="sucesso">Aprovado</Selo>
            <Selo tom="informacao">Em análise</Selo>
            <Selo tom="aviso">Falta documento</Selo>
            <Selo tom="grave">Prazo no fim</Selo>
            <Selo tom="erro">Negado</Selo>
            <Selo tom="neutro">Cancelado</Selo>
          </div>
        </Cartao>
        <Cartao titulo="Avisos">
          <Aviso tom="aviso" titulo="Falta um documento" acao={<Botao>Enviar documento</Botao>}>
            Sem ele, o pedido não avança. Envie até 10/03/2027, às 17h.
          </Aviso>
          <Aviso tom="sucesso">Seu cadastro está em dia.</Aviso>
          <Aviso>O balcão fecha às 17h.</Aviso>
          <Aviso tom="grave">O prazo termina hoje.</Aviso>
          <Aviso tom="erro">Não conseguimos salvar. Tente de novo em alguns minutos.</Aviso>
          <Aviso tom="neutro">Este pedido foi cancelado.</Aviso>
        </Cartao>
        <Lista />
        <Cartao titulo="Carregando">
          <Carregando />
        </Cartao>
        <Vazio titulo="Nenhum pedido ainda" acao={<Botao>Fazer um pedido</Botao>}>
          Quando você fizer um pedido, ele aparece aqui.
        </Vazio>
      </main>
    </AvisosRapidos>
  );
}

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <Exemplo />
  </StrictMode>,
);
