const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Usuario } = require('../models');
const v = require('../utils/validacao');
const HttpError = require('../utils/HttpError');
function senha(valor) {
  if (typeof valor !== 'string' || valor.length < 8 || Buffer.byteLength(valor, 'utf8') > 72) throw new HttpError(400, 'Senha deve ter pelo menos 8 caracteres e no máximo 72 bytes.');
  return valor;
}
exports.cadastrar = async (req, res) => {
  const b = v.corpo(req.body);
  const usuario = v.texto(b.usuario, 'Usuário', 80).toLowerCase();
  const senha_hash = await bcrypt.hash(senha(b.senha), 12);
  const item = await Usuario.create({ usuario, senha_hash });
  res.status(201).json({ id_usuario: item.id_usuario, usuario: item.usuario });
};
exports.login = async (req, res) => {
  const b = v.corpo(req.body);
  const usuario = v.texto(b.usuario, 'Usuário', 80).toLowerCase();
  if (typeof b.senha !== 'string' || Buffer.byteLength(b.senha, 'utf8') > 72) throw new HttpError(401, 'Usuário ou senha inválidos.');
  const item = await Usuario.findOne({ where: { usuario } });
  if (!item || !(await bcrypt.compare(b.senha, item.senha_hash))) throw new HttpError(401, 'Usuário ou senha inválidos.');
  const token = jwt.sign({ sub: String(item.id_usuario), usuario: item.usuario }, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: process.env.JWT_EXPIRES_IN || '1h' });
  res.json({ token, tipo: 'Bearer' });
};
