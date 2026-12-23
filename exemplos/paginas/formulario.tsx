import { useState, type FormEvent } from 'react';

import {
  Ajuda,
  AreaDeTexto,
  Botao,
  Campo,
  Cartao,
  Entrada,
  Marcacao,
  Opcoes,
  ResumoDeErros,
  Selecao,
  useAvisoRapido,
} from '../../componentes/index.js';

export function Formulario() {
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
    <Cartao>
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
