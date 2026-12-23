export type Mascara = 'cpf' | 'cnpj' | 'cep' | 'telefone' | 'data';
/** Só letras e números no CNPJ, que tem letras desde julho de 2026. Nos outros, só números. */
export declare function soOQueConta(tipo: Mascara, texto: string): string;
/** O valor para gravar: `tirarMascara('cpf', '000.000.000-00')` dá `'00000000000'`. */
export declare function tirarMascara(tipo: Mascara, texto: string): string;
/** O texto para mostrar. Aceita valor incompleto. */
export declare function aplicarMascara(tipo: Mascara, texto: string): string;
/** Confere a conta do CPF. Não diz se ele existe. */
export declare function cpfValido(cpf: string): boolean;
/** Confere a conta do CNPJ, com ou sem letras. Não diz se ele existe. */
export declare function cnpjValido(cnpj: string): boolean;
/** De `'10032027'` para `'2027-03-10'`. Vazio se a data não existe. */
export declare function lerData(numeros: string): string;
/** De `'2027-03-10'` para `'10032027'`. */
export declare function numerosDaData(data: string): string;
