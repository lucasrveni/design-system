import assert from 'node:assert/strict';
import { test } from 'node:test';

import { aplicarMascara, cnpjValido, cpfValido, lerData, tirarMascara } from '../dist/mascaras.js';

test('a máscara aceita valor incompleto e não sobra pontuação no fim', () => {
  assert.equal(aplicarMascara('cpf', '529'), '529');
  assert.equal(aplicarMascara('cpf', '5299'), '529.9');
  assert.equal(aplicarMascara('telefone', '6'), '(6');
  assert.equal(aplicarMascara('cep', '00000000'), '00000-000');
  assert.equal(aplicarMascara('cnpj', ''), '');
});

test('o +55 sai do telefone, mas o DDD 55 fica', () => {
  assert.equal(tirarMascara('telefone', '+55 11 90000-0000'), '11900000000');
  assert.equal(tirarMascara('telefone', '(55) 90000-0000'), '55900000000');
});

test('confere os números de CPF e CNPJ', () => {
  assert.ok(cpfValido('529.982.247-25'));
  assert.ok(!cpfValido('529.982.247-26'));
  assert.ok(!cpfValido('111.111.111-11'));
  assert.ok(!cpfValido(''));
  assert.ok(cnpjValido('11.222.333/0001-81'));
  assert.ok(cnpjValido('12.ABC.345/01DE-35'));
  assert.ok(!cnpjValido('12.ABC.345/01DE-36'));
  assert.ok(!cnpjValido('00.000.000/0000-00'));
});

test('só aceita data que existe', () => {
  assert.equal(lerData('29022028'), '2028-02-29');
  assert.equal(lerData('29022027'), '');
  assert.equal(lerData('00012027'), '');
  assert.equal(lerData('1003202'), '');
});
