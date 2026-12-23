import { Cartao, GraficoDeBarras, GraficoDeLinhas } from '../../componentes/index.js';

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export function Graficos() {
  return (
    <>
      <Cartao titulo="Linhas">
        <GraficoDeLinhas
          titulo="Pedidos recebidos por mês, em 2027"
          descricao="De outubro em diante, é previsão. Em abril, o sistema de licenças ficou sem registro."
          categorias={MESES}
          nomeDasCategorias="Mês"
          series={[
            { nome: 'Alvará', valores: [120, 132, 151, 149, 170, 182, 178, 195, 204, 210, 216, 220] },
            { nome: 'Certidão', valores: [80, 76, 91, 98, 95, 102, 110, 108, 115, 118, 120, 124] },
            { nome: 'Licença', valores: [40, 44, 39, null, 52, 49, 58, 61, 57, 60, 62, 65] },
          ]}
          previsaoDesde={9}
        />
      </Cartao>
      <Cartao titulo="Com limite">
        <GraficoDeLinhas
          titulo="Gasto acumulado, de janeiro a dezembro de 2027"
          categorias={MESES}
          nomeDasCategorias="Mês"
          series={[
            {
              nome: 'Gasto',
              valores: [82000, 171500, 250300, 338900, 421000, 510700, 603200, 688000, 779400, 861000, 948000, 1035000],
            },
          ]}
          previsaoDesde={9}
          limite={{ nome: 'Orçamento', valor: 1000000 }}
          formato={{ style: 'currency', currency: 'BRL' }}
        />
      </Cartao>
      <Cartao titulo="Barras">
        <GraficoDeBarras
          titulo="Pedidos por serviço, em setembro de 2027"
          itens={[
            { rotulo: 'Alvará de funcionamento', valor: 1204 },
            { rotulo: 'Certidão negativa', valor: 815 },
            { rotulo: 'Licença para evento em praça pública', valor: 257 },
            { rotulo: 'Poda de árvore', valor: 0 },
            { rotulo: 'Ligação de água', valor: null },
          ]}
        />
      </Cartao>
    </>
  );
}
