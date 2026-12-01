const test = require('node:test');
const assert = require('node:assert/strict');
const { classificarVeiculo } = require('../src/services/classificacao');
const { preco, cpf, placa } = require('../src/utils/validacao');
for (const [valor, esperado] of [[0,'popular'],[49999.99,'popular'],[50000,'luxo'],[99999.99,'luxo'],[100000,'super luxo'],[250000,'super luxo'],['50000.00','luxo']]) {
  test(`classifica ${valor} como ${esperado}`, () => assert.equal(classificarVeiculo(valor), esperado));
}
for (const valor of [-1, null, '', 'abc', '50000,00', 1.123, Infinity, 10000000000]) {
  test(`rejeita preço inválido: ${valor}`, () => assert.throws(() => classificarVeiculo(valor), { status: 400 }));
}
test('normaliza preço monetário', () => assert.equal(preco('50000.5'), '50000.50'));
test('normaliza CPF formatado', () => assert.equal(cpf('123.456.789-00'), '12345678900'));
test('rejeita CPF incompleto', () => assert.throws(() => cpf('123'), { status: 400 }));
test('normaliza placa Mercosul', () => assert.equal(placa('abc1d23'), 'ABC1D23'));
test('normaliza placa antiga', () => assert.equal(placa('abc-1234'), 'ABC1234'));
test('rejeita placa inválida', () => assert.throws(() => placa('1234567'), { status: 400 }));
