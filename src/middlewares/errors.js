const { UniqueConstraintError, ForeignKeyConstraintError, ValidationError } = require('sequelize');
module.exports = (err, _req, res, _next) => {
  if (err instanceof UniqueConstraintError) return res.status(409).json({ erro: 'Registro já existente.' });
  if (err instanceof ForeignKeyConstraintError) return res.status(409).json({ erro: 'Operação viola um relacionamento do banco.' });
  if (err instanceof ValidationError) return res.status(400).json({ erro: 'Dados inválidos.' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ erro: 'JSON inválido.' });
  if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ erro: err.message });
  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor.' });
};
