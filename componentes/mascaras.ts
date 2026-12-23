// Funções puras: servem também no servidor, para conferir o que chegou.

export type Mascara = 'cpf' | 'cnpj' | 'cep' | 'telefone' | 'data';

const TAMANHO: Record<Mascara, number> = { cpf: 11, cnpj: 14, cep: 8, telefone: 11, data: 8 };

function desenho(tipo: Mascara, tamanho: number): string {
  if (tipo === 'cpf') return '###.###.###-##';
  if (tipo === 'cnpj') return '##.###.###/####-##';
  if (tipo === 'cep') return '#####-###';
  if (tipo === 'data') return '##/##/####';
  return tamanho > 10 ? '(##) #####-####' : '(##) ####-####';
}

/** Só letras e números no CNPJ, que tem letras desde julho de 2026. Nos outros, só números. */
export function soOQueConta(tipo: Mascara, texto: string): string {
  return tipo === 'cnpj' ? texto.toUpperCase().replace(/[^0-9A-Z]/g, '') : texto.replace(/\D/g, '');
}

/** O valor para gravar: `tirarMascara('cpf', '000.000.000-00')` dá `'00000000000'`. */
export function tirarMascara(tipo: Mascara, texto: string): string {
  let valor = soOQueConta(tipo, texto);
  // Telefone colado ou preenchido com o +55 do Brasil.
  if (tipo === 'telefone' && valor.length > 11 && valor.startsWith('55')) valor = valor.slice(2);
  return valor.slice(0, TAMANHO[tipo]);
}

/** O texto para mostrar. Aceita valor incompleto. */
export function aplicarMascara(tipo: Mascara, texto: string): string {
  const valor = tirarMascara(tipo, texto);
  let saida = '';
  let usados = 0;
  for (const parte of desenho(tipo, valor.length)) {
    if (usados === valor.length) break;
    saida += parte === '#' ? valor[usados++] : parte;
  }
  return saida;
}

/** Os dois últimos números conferem os anteriores. */
function digitosConferem(valor: string, maiorPeso: number): boolean {
  const base = valor.length - 2;
  for (let fim = base; fim < valor.length; fim++) {
    let soma = 0;
    for (let i = fim - 1, peso = 2; i >= 0; i--, peso = peso === maiorPeso ? 2 : peso + 1) {
      soma += (valor.charCodeAt(i) - 48) * peso;
    }
    const resto = soma % 11;
    if (Number(valor[fim]) !== (resto < 2 ? 0 : 11 - resto)) return false;
  }
  return true;
}

const tudoIgual = (valor: string) => /^(.)\1*$/.test(valor);

/** Confere a conta do CPF. Não diz se ele existe. */
export function cpfValido(cpf: string): boolean {
  const valor = soOQueConta('cpf', cpf);
  return valor.length === 11 && !tudoIgual(valor) && digitosConferem(valor, 11);
}

/** Confere a conta do CNPJ, com ou sem letras. Não diz se ele existe. */
export function cnpjValido(cnpj: string): boolean {
  const valor = soOQueConta('cnpj', cnpj);
  return /^[0-9A-Z]{12}\d{2}$/.test(valor) && !tudoIgual(valor) && digitosConferem(valor, 9);
}

/** De `'10032027'` para `'2027-03-10'`. Vazio se a data não existe. */
export function lerData(numeros: string): string {
  const [, dia, mes, ano] = /^(\d{2})(\d{2})([1-9]\d{3})$/.exec(numeros) ?? [];
  if (!ano) return '';
  const data = new Date(Date.UTC(Number(ano), Number(mes) - 1, Number(dia)));
  const existe = data.getUTCDate() === Number(dia) && data.getUTCMonth() === Number(mes) - 1;
  return existe ? `${ano}-${mes}-${dia}` : '';
}

/** De `'2027-03-10'` para `'10032027'`. */
export function numerosDaData(data: string): string {
  const [, ano, mes, dia] = /^(\d{4})-(\d{2})-(\d{2})/.exec(data) ?? [];
  return ano ? dia + mes + ano : '';
}
