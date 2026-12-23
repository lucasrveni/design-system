import { Aviso, Botao, Carregando, Cartao, Selo, Vazio, useAvisoRapido } from '../../componentes/index.js';

export function Avisos() {
  const avisar = useAvisoRapido();
  return (
    <>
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
      <Cartao titulo="Aviso rápido">
        <div className="ds-acoes">
          <Botao onClick={() => avisar('Rascunho salvo')}>Salvar rascunho</Botao>
        </div>
      </Cartao>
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
      <Cartao titulo="Carregando">
        <Carregando />
      </Cartao>
      <Vazio titulo="Nenhum pedido ainda" acao={<Botao>Fazer um pedido</Botao>}>
        Quando você fizer um pedido, ele aparece aqui.
      </Vazio>
    </>
  );
}
