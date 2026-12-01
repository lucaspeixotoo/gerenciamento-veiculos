const jwt = require('jsonwebtoken');
module.exports = (req, res, next) => {
  const match = /^Bearer\s+(\S+)$/i.exec(req.get('Authorization') || '');
  if (!match) return res.status(401).json({ erro: 'Informe o token no cabeçalho Authorization: Bearer TOKEN.' });
  try {
    req.usuario = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
    next();
  } catch (_err) { res.status(401).json({ erro: 'Token inválido ou expirado.' }); }
};
