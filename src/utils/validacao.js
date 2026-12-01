const HttpError = require('./HttpError');
function texto(valor, campo, max) {
  if (typeof valor !== 'string' || !valor.trim() || valor.trim().length > max) {
    throw new HttpError(400, `${campo} deve ser um texto de 1 a ${max} caracteres.`);
  }
  return valor.trim();
}
function cpf(valor) {
  if (typeof valor !== 'string' || !/^\d{11}$/.test(valor.replace(/[.\-]/g, ''))) {
    throw new HttpError(400, 'CPF deve conter 11 dígitos.');
  }
  return valor.replace(/[.\-]/g, '');
}
function fone(valor) {
  if (typeof valor !== 'string' || !/^[+\d\s()\-]+$/.test(valor)) throw new HttpError(400, 'Telefone inválido.');
  const digitos = valor.replace(/\D/g, '');
  if (digitos.length < 8 || digitos.length > 15) throw new HttpError(400, 'Telefone deve conter de 8 a 15 dígitos.');
  return digitos;
}
function placa(valor) {
  if (typeof valor !== 'string') throw new HttpError(400, 'Placa inválida.');
  const normalizada = valor.trim().toUpperCase().replace(/-/g, '');
  if (!/^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(normalizada)) throw new HttpError(400, 'Placa inválida (ex.: ABC1234 ou ABC1D23).');
  return normalizada;
}
function preco(valor) {
  if (typeof valor !== 'number' && typeof valor !== 'string') throw new HttpError(400, 'Preço inválido.');
  const bruto = String(valor).trim();
  // DECIMAL(12,2): até 10 dígitos inteiros e duas casas decimais.
  if (!/^\d{1,10}(\.\d{1,2})?$/.test(bruto)) throw new HttpError(400, 'Preço deve ser não negativo, com até duas casas decimais (ex.: 50000.00).');
  const [inteiro, decimal = ''] = bruto.split('.');
  return `${Number(inteiro)}.${decimal.padEnd(2, '0')}`;
}
function corpo(valor) {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) throw new HttpError(400, 'Envie um objeto JSON.');
  return valor;
}
module.exports = { texto, cpf, fone, placa, preco, corpo };
