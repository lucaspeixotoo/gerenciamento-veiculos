const { sequelize } = require('../models');
const { QueryTypes } = require('sequelize');

// relatório patrimonial
exports.patrimonio = async (req, res) => {
    const resultado = await sequelize.query(`
        select
            p.cpf,
            p.nome as proprietario,
            t.tipo as categoria,
            count(v.placa_veiculo) as quantidade_veiculos,
            sum(v.preco_veiculo) as valor_total
        from proprietario p
        inner join veiculo v
            on p.cpf = v.cpf_proprietario
        inner join tipo_veiculo t
            on v.id_tipo = t.id_tipo
        group by p.cpf, p.nome, t.tipo
        order by valor_total desc;
    `, { type: QueryTypes.SELECT });

    res.json(resultado);
};

// proprietários com múltiplos veículos
exports.multiplosVeiculos = async (req, res) => {
    const resultado = await sequelize.query(`
        select
            p.cpf,
            p.nome as proprietario,
            count(v.placa_veiculo) as quantidade_veiculos,
            sum(v.preco_veiculo) as valor_total,
            round(avg(v.preco_veiculo), 2) as preco_medio
        from proprietario p
        inner join veiculo v
            on p.cpf = v.cpf_proprietario
        group by p.cpf, p.nome
        having count(v.placa_veiculo) > 1
        order by quantidade_veiculos desc, valor_total desc;
    `, { type: QueryTypes.SELECT });

    res.json(resultado);
};

// estatísticas financeiras por categoria
exports.estatisticas = async (req, res) => {
    const resultado = await sequelize.query(`
        select
            t.tipo as categoria,
            count(v.placa_veiculo) as quantidade_veiculos,
            min(v.preco_veiculo) as menor_preco,
            max(v.preco_veiculo) as maior_preco,
            round(avg(v.preco_veiculo), 2) as preco_medio,
            coalesce(sum(v.preco_veiculo), 0) as valor_total
        from tipo_veiculo t
        left join veiculo v
            on t.id_tipo = v.id_tipo
        group by t.id_tipo, t.tipo
        order by t.id_tipo asc;
    `, { type: QueryTypes.SELECT });

    res.json(resultado);
};

// inventário detalhado de veículos
exports.inventario = async (req, res) => {
    const resultado = await sequelize.query(
        'select * from vw_inventario_veiculos;',
        { type: QueryTypes.SELECT }
    );

    res.json(resultado);
};

// proprietários sem veículos
exports.semVeiculos = async (req, res) => {
    const resultado = await sequelize.query(
        'select * from vw_proprietarios_sem_veiculos;',
        { type: QueryTypes.SELECT }
    );

    res.json(resultado);
};

// t1 - classificação automática no insert
exports.triggerInsert = async (req, res) => {
    const {
        placa_veiculo,
        modelo_veiculo,
        preco_veiculo,
        cpf_proprietario,
        id_tipo
    } = req.body;

    await sequelize.query(`
        insert into veiculo (
            placa_veiculo,
            modelo_veiculo,
            preco_veiculo,
            cpf_proprietario,
            id_tipo
        ) values (
            :placa_veiculo,
            :modelo_veiculo,
            :preco_veiculo,
            :cpf_proprietario,
            :id_tipo
        );
    `, {
        replacements: {
            placa_veiculo,
            modelo_veiculo,
            preco_veiculo,
            cpf_proprietario,
            id_tipo
        },
        type: QueryTypes.INSERT
    });

    const resultado = await sequelize.query(`
        select * from vw_inventario_veiculos
        where placa_veiculo = :placa_veiculo;
    `, {
        replacements: { placa_veiculo },
        type: QueryTypes.SELECT
    });

    res.status(201).json(resultado[0]);
};

// t2 - classificação automática no update
exports.triggerUpdate = async (req, res) => {
    const { placa_veiculo } = req.params;
    const { preco_veiculo } = req.body;

    await sequelize.query(`
        update veiculo
        set preco_veiculo = :preco_veiculo
        where placa_veiculo = :placa_veiculo;
    `, {
        replacements: {
            placa_veiculo,
            preco_veiculo
        },
        type: QueryTypes.UPDATE
    });

    const resultado = await sequelize.query(`
        select * from vw_inventario_veiculos
        where placa_veiculo = :placa_veiculo;
    `, {
        replacements: { placa_veiculo },
        type: QueryTypes.SELECT
    });

    if (!resultado.length) {
        return res.status(404).json({
            erro: 'Veículo não encontrado'
        });
    }

    res.json(resultado[0]);
};

// transferência de veículo
exports.transferirVeiculo = async (req, res) => {
    const { placa_veiculo } = req.params;
    const { novo_cpf } = req.body;

    await sequelize.query(`
        call sp_transferir_veiculo(:placa_veiculo, :novo_cpf);
    `, {
        replacements: {
            placa_veiculo,
            novo_cpf
        }
    });

    const resultado = await sequelize.query(`
        select * from vw_inventario_veiculos
        where placa_veiculo = :placa_veiculo;
    `, {
        replacements: { placa_veiculo },
        type: QueryTypes.SELECT
    });

    res.json(resultado[0]);
};

// relatório de frota por faixa de preço
exports.relatorioFrota = async (req, res) => {
    const { preco_minimo, preco_maximo } = req.query;

    const resultado = await sequelize.query(`
        call sp_relatorio_frota(:preco_minimo, :preco_maximo);
    `, {
        replacements: {
            preco_minimo,
            preco_maximo
        }
    });

    res.json(resultado);
};