const sequelize = require('../config/database');
const Proprietario = require('./Proprietario');
const TipoVeiculo = require('./TipoVeiculo');
const Veiculo = require('./Veiculo');
const Usuario = require('./Usuario');

Proprietario.hasMany(Veiculo, { as: 'veiculos', foreignKey: 'cpf_proprietario', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
Veiculo.belongsTo(Proprietario, { as: 'proprietario', foreignKey: 'cpf_proprietario', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
TipoVeiculo.hasMany(Veiculo, { as: 'veiculos', foreignKey: 'id_tipo', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
Veiculo.belongsTo(TipoVeiculo, { as: 'tipoVeiculo', foreignKey: 'id_tipo', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });

async function inicializarBanco() {
  await sequelize.authenticate();
  // Cria tabelas ausentes, sem apagar nem alterar tabelas existentes.
  await sequelize.sync();
  for (const tipo of ['popular', 'luxo', 'super luxo']) {
    await TipoVeiculo.findOrCreate({ where: { tipo } });
  }
}
module.exports = { sequelize, Proprietario, TipoVeiculo, Veiculo, Usuario, inicializarBanco };
