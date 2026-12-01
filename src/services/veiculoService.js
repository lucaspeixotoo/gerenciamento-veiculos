const { Proprietario, TipoVeiculo } = require('../models');
const { classificarVeiculo } = require('./classificacao');
const v = require('../utils/validacao');
const HttpError = require('../utils/HttpError');

async function prepararVeiculo(dados) {
  v.corpo(dados);
  const cpf_proprietario = v.cpf(dados.cpf_proprietario);
  const preco_veiculo = v.preco(dados.preco_veiculo);
  const modelo_veiculo = v.texto(dados.modelo_veiculo, 'Modelo', 120);
  if (!(await Proprietario.findByPk(cpf_proprietario))) throw new HttpError(404, 'Proprietário não encontrado.');
  const tipo = await TipoVeiculo.findOne({ where: { tipo: classificarVeiculo(preco_veiculo) } });
  if (!tipo) throw new HttpError(500, 'Tipo de veículo não configurado no banco.');
  return { cpf_proprietario, preco_veiculo, modelo_veiculo, id_tipo: tipo.id_tipo };
}
module.exports = { prepararVeiculo };
