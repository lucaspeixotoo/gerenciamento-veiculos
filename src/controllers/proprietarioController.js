const { Proprietario, Veiculo } = require('../models');
const v = require('../utils/validacao');
const HttpError = require('../utils/HttpError');

async function buscar(cpf) {
  const item = await Proprietario.findByPk(v.cpf(cpf));
  if (!item) throw new HttpError(404, 'Proprietário não encontrado.');
  return item;
}
exports.criar = async (req, res) => {
  const b = v.corpo(req.body);
  const item = await Proprietario.create({ cpf: v.cpf(b.cpf), nome: v.texto(b.nome, 'Nome', 120), fone: v.fone(b.fone) });
  res.status(201).location(`/proprietarios/${item.cpf}`).json(item);
};
exports.listar = async (_req, res) => res.json(await Proprietario.findAll({ order: [['nome', 'ASC']] }));
exports.obter = async (req, res) => res.json(await buscar(req.params.cpf));
exports.atualizar = async (req, res) => {
  const item = await buscar(req.params.cpf);
  const b = v.corpo(req.body);
  if (b.cpf !== undefined && v.cpf(b.cpf) !== item.cpf) throw new HttpError(400, 'CPF não pode ser alterado.');
  await item.update({ nome: v.texto(b.nome, 'Nome', 120), fone: v.fone(b.fone) });
  res.json(item);
};
exports.excluir = async (req, res) => {
  const item = await buscar(req.params.cpf);
  if (await Veiculo.count({ where: { cpf_proprietario: item.cpf } })) throw new HttpError(409, 'Exclua ou transfira os veículos deste proprietário primeiro.');
  await item.destroy();
  res.status(204).end();
};
