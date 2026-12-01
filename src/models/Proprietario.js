const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

module.exports = sequelize.define('Proprietario', {
  cpf: { type: DataTypes.STRING(11), primaryKey: true, allowNull: false },
  nome: { type: DataTypes.STRING(120), allowNull: false },
  fone: { type: DataTypes.STRING(15), allowNull: false }
}, { tableName: 'proprietario' });
