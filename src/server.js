require('dotenv').config();
const app = require('./app');
const { inicializarBanco, sequelize } = require('./models');
async function iniciar() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET === 'troque-por-uma-chave-aleatoria-longa') {
    throw new Error('Defina JWT_SECRET com uma chave aleatória de pelo menos 32 caracteres no .env.');
  }
  await inicializarBanco();
  const port = Number(process.env.PORT || 3000);
  const server = app.listen(port, () => console.log(`API disponível em http://localhost:${port}`));
  server.on('error', err => { console.error(err.message); process.exitCode = 1; sequelize.close(); });
  for (const sinal of ['SIGINT', 'SIGTERM']) process.once(sinal, () => server.close(async () => { await sequelize.close(); }));
}
iniciar().catch(async err => { console.error('Falha ao iniciar:', err.message); await sequelize.close(); process.exitCode = 1; });
