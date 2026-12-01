const { Veiculo, Proprietario, TipoVeiculo } = require('../models');
const { prepararVeiculo } = require('../services/veiculoService');
const v = require('../utils/validacao');
const HttpError = require('../utils/HttpError');
const include = [ { model: Proprietario, as: 'proprietario' }, { model: TipoVeiculo, as: 'tipoVeiculo' } ];
async function buscar(placa) {
  const item = await Veiculo.findByPk(v.placa(placa), { include });
  if (!item) throw new HttpError(404, 'Veículo não encontrado.');
  return item;
}
exports.criar = async (req, res) => {
  const b = v.corpo(req.body);
  const placa_veiculo = v.placa(b.placa_veiculo);
  const dados = await prepararVeiculo(b);
  await Veiculo.create({ placa_veiculo, ...dados });
  res.status(201).location(`/veiculos/${placa_veiculo}`).json(await buscar(placa_veiculo));
};
exports.listar = async (req, res) => {
  const where = {};
  if (req.query.cpf !== undefined) where.cpf_proprietario = v.cpf(req.query.cpf);
  if (req.query.tipo !== undefined) {
    const nome = v.texto(req.query.tipo, 'Tipo', 30).toLowerCase();
    const tipo = await TipoVeiculo.findOne({ where: { tipo: nome } });
    if (!tipo) throw new HttpError(400, 'Tipo inválido. Use popular, luxo ou super luxo.');
    where.id_tipo = tipo.id_tipo;
  }
  res.json(await Veiculo.findAll({ where, include, order: [['placa_veiculo', 'ASC']] }));
};
exports.obter = async (req, res) => res.json(await buscar(req.params.placa));
exports.atualizar = async (req, res) => {
  const item = await buscar(req.params.placa);
  const b = v.corpo(req.body);
  if (b.placa_veiculo !== undefined && v.placa(b.placa_veiculo) !== item.placa_veiculo) throw new HttpError(400, 'Placa não pode ser alterada.');
  await item.update(await prepararVeiculo(b));
  res.json(await buscar(item.placa_veiculo));
};
exports.excluir = async (req, res) => { await (await buscar(req.params.placa)).destroy(); res.status(204).end(); };
