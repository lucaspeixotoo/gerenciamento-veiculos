use gerenciamento_veiculos;

--Inventário detalhado de veículos

create or replace view vw_inventario_veiculos as
select
    v.placa_veiculo,
    v.modelo_veiculo,
    v.preco_veiculo,
    t.tipo as categoria,
    p.cpf,
    p.nome as proprietario,
    p.fone
from veiculo v
inner join proprietario p
    on v.cpf_proprietario = p.cpf
inner join tipo_veiculo t
    on v.id_tipo = t.id_tipo;

--Proprietários sem veículos

create or replace view vw_proprietarios_sem_veiculos as
select
    p.cpf,
    p.nome,
    p.fone
from proprietario p
left join veiculo v
    on p.cpf = v.cpf_proprietario
where v.placa_veiculo is null;