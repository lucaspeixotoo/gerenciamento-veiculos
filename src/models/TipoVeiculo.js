const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

module.exports = sequelize.define('TipoVeiculo', {
  id_tipo: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  tipo: { type: DataTypes.STRING(30), allowNull: false, unique: true }
}, { tableName: 'tipo_veiculo' });
