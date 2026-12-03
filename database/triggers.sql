use gerenciamento_veiculos;

--classificação automática no insert

create or replace trigger trg_classificar_veiculo_insert
before insert on veiculo
for each row
set new.id_tipo = (
    select id_tipo
    from tipo_veiculo
    where tipo = case
        when new.preco_veiculo < 50000 then 'popular'
        when new.preco_veiculo < 100000 then 'luxo'
        else 'super luxo'
    end
);

-- classificação automática no update

create or replace trigger trg_classificar_veiculo_update
before update on veiculo
for each row
set new.id_tipo = (
    select id_tipo
    from tipo_veiculo
    where tipo = case
        when new.preco_veiculo < 50000 then 'popular'
        when new.preco_veiculo < 100000 then 'luxo'
        else 'super luxo'
    end
);