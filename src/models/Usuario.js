const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

module.exports = sequelize.define('Usuario', {
  id_usuario: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  usuario: { type: DataTypes.STRING(80), allowNull: false, unique: true },
  senha_hash: { type: DataTypes.STRING(255), allowNull: false }
}, { tableName: 'usuario' });
