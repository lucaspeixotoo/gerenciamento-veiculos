use gerenciamento_veiculos;

-- transferência de veículo

delimiter //

create or replace procedure sp_transferir_veiculo(
    in p_placa varchar(7),
    in p_novo_cpf varchar(11)
)
begin

    if not exists (
        select 1 from veiculo
        where placa_veiculo = p_placa
    ) then
        signal sqlstate '45000'
            set message_text = 'Veículo não encontrado';
    end if;

    if not exists (
        select 1 from proprietario
        where cpf = p_novo_cpf
    ) then
        signal sqlstate '45000'
            set message_text = 'Proprietário não encontrado';
    end if;

    update veiculo
    set cpf_proprietario = p_novo_cpf
    where placa_veiculo = p_placa;

end //

delimiter ;

--relatório de frota por faixa de preço

delimiter //

create or replace procedure sp_relatorio_frota(
    in p_preco_minimo decimal(12,2),
    in p_preco_maximo decimal(12,2)
)
begin

    select
        p.nome as proprietario,
        t.tipo as categoria,
        count(v.placa_veiculo) as quantidade_veiculos,
        sum(v.preco_veiculo) as valor_total,
        round(avg(v.preco_veiculo), 2) as preco_medio
    from proprietario p
    inner join veiculo v
        on p.cpf = v.cpf_proprietario
    inner join tipo_veiculo t
        on v.id_tipo = t.id_tipo
    where v.preco_veiculo between p_preco_minimo and p_preco_maximo
    group by p.cpf, p.nome, t.tipo
    order by valor_total desc;

end //

delimiter ;