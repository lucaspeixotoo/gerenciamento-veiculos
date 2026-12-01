const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

module.exports = sequelize.define('Veiculo', {
  placa_veiculo: { type: DataTypes.STRING(7), primaryKey: true, allowNull: false },
  modelo_veiculo: { type: DataTypes.STRING(120), allowNull: false },
  preco_veiculo: { type: DataTypes.DECIMAL(12, 2), allowNull: false, validate: { min: 0 } },
  cpf_proprietario: { type: DataTypes.STRING(11), allowNull: false },
  id_tipo: { type: DataTypes.INTEGER, allowNull: false }
}, { tableName: 'veiculo', indexes: [{ fields: ['cpf_proprietario'] }, { fields: ['id_tipo'] }] });
