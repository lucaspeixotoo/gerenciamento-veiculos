USE gerenciamento_veiculos;

-- Relatorio patrimonial por proprietario e categoria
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

-- Proprietarios com multiplos veiculos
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

-- Estatisticas financeiras por categoria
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