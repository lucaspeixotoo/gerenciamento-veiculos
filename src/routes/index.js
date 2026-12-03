const router = require('express').Router();
const proprietario = require('../controllers/proprietarioController');
const veiculo = require('../controllers/veiculoController');
const auth = require('../controllers/authController');
const autenticar = require('../middlewares/auth');
const run = require('../utils/asyncHandler');
const { TipoVeiculo } = require('../models');
const relatorio = require('../controllers/relatorioController');

router.get('/', (_req, res) => res.json({ mensagem: 'API de gerenciamento de veículos', status: 'online' }));
router.post('/usuarios', run(auth.cadastrar));
router.post('/login', run(auth.login));
router.use('/proprietarios', autenticar);
router.post('/proprietarios', run(proprietario.criar));
router.get('/proprietarios', run(proprietario.listar));
router.get('/proprietarios/:cpf', run(proprietario.obter));
router.put('/proprietarios/:cpf', run(proprietario.atualizar));
router.delete('/proprietarios/:cpf', run(proprietario.excluir));
router.use('/veiculos', autenticar);
router.post('/veiculos', run(veiculo.criar));
router.get('/veiculos', run(veiculo.listar));
router.get('/veiculos/:placa', run(veiculo.obter));
router.put('/veiculos/:placa', run(veiculo.atualizar));
router.delete('/veiculos/:placa', run(veiculo.excluir));
router.get('/tipos-veiculo', run(async (_req, res) => res.json(await TipoVeiculo.findAll({ order: [['id_tipo', 'ASC']] }))));

// rotas de banco de dados
router.use('/relatorios', autenticar);

// consultas complexas
router.get('/relatorios/patrimonio', run(relatorio.patrimonio));
router.get('/relatorios/multiplos-veiculos', run(relatorio.multiplosVeiculos));
router.get('/relatorios/estatisticas', run(relatorio.estatisticas));

// views
router.get('/relatorios/inventario', run(relatorio.inventario));
router.get('/relatorios/sem-veiculos', run(relatorio.semVeiculos));
// triggers
router.post('/relatorios/trigger-insert', run(relatorio.triggerInsert));
router.put('/relatorios/trigger-update/:placa_veiculo', run(relatorio.triggerUpdate));
// procedures
router.put('/relatorios/transferir-veiculo/:placa_veiculo', run(relatorio.transferirVeiculo));
router.get('/relatorios/frota', run(relatorio.relatorioFrota));
module.exports = router;
