const { preco } = require('../utils/validacao');

function classificarVeiculo(valor) {
  const centavos = Number(preco(valor).replace('.', ''));
  if (centavos < 5_000_000) return 'popular';
  if (centavos < 10_000_000) return 'luxo';
  return 'super luxo';
}
module.exports = { classificarVeiculo };
