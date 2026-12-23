import { useState } from 'react';

import {
  Botao,
  Campo,
  Cartao,
  EntradaComMascara,
  EntradaDeData,
  EnvioDeArquivo,
  cnpjValido,
  cpfValido,
} from '../../componentes/index.js';

const espera = (ms: number) => new Promise((pronto) => setTimeout(pronto, ms));

export function CamposEspeciais() {
  const [cpf, definirCpf] = useState('');
  const [cnpj, definirCnpj] = useState('');
  const [telefone, definirTelefone] = useState('');
  const [cep, definirCep] = useState('');
  const [data, definirData] = useState('');
  const [digitado, definirDigitado] = useState('');
  const [arquivos, definirArquivos] = useState<File[]>([]);
  const [progresso, definirProgresso] = useState<number>();

  async function enviar() {
    for (let parte = 0; parte <= 100; parte += 20) {
      definirProgresso(parte);
      await espera(200);
    }
    definirProgresso(undefined);
    definirArquivos([]);
  }

  return (
    <>
      <Cartao titulo="Com máscara">
        <div className="exemplo-colunas">
          <Campo
            rotulo="CPF"
            ajuda={`Vai para o banco: ${cpf || 'vazio'}`}
            erro={cpf.length === 11 && !cpfValido(cpf) ? 'Este CPF não confere. Veja se há número trocado.' : null}
          >
            <EntradaComMascara mascara="cpf" valor={cpf} aoMudar={definirCpf} />
          </Campo>
          <Campo
            rotulo="CNPJ"
            ajuda="Aceita o formato novo, com letras"
            erro={cnpj.length === 14 && !cnpjValido(cnpj) ? 'Este CNPJ não confere. Veja se há algo trocado.' : null}
          >
            <EntradaComMascara mascara="cnpj" valor={cnpj} aoMudar={definirCnpj} />
          </Campo>
          <Campo rotulo="Telefone" ajuda="Com o DDD">
            <EntradaComMascara mascara="telefone" valor={telefone} aoMudar={definirTelefone} />
          </Campo>
          <Campo rotulo="CEP">
            <EntradaComMascara mascara="cep" valor={cep} aoMudar={definirCep} />
          </Campo>
        </div>
      </Cartao>
      <Cartao titulo="Data">
        <Campo
          rotulo="Data de nascimento"
          ajuda={`Vai para o banco: ${data || 'vazio'}`}
          erro={digitado.length === 10 && !data ? 'Esta data não existe. Confira o dia e o mês.' : null}
        >
          <EntradaDeData
            valor={data}
            aoMudar={(nova, texto) => {
              definirData(nova);
              definirDigitado(texto);
            }}
          />
        </Campo>
      </Cartao>
      <Cartao titulo="Arquivo">
        <Campo rotulo="Documentos">
          <EnvioDeArquivo
            arquivos={arquivos}
            aoMudar={definirArquivos}
            varios
            aceita=".pdf,.jpg,.png"
            tamanhoMaximo={10}
            enviando={progresso !== undefined}
            progresso={progresso}
          />
        </Campo>
        <div className="ds-acoes">
          <Botao variante="principal" disabled={arquivos.length === 0} carregando={progresso !== undefined} onClick={enviar}>
            Enviar documentos
          </Botao>
        </div>
      </Cartao>
    </>
  );
}
