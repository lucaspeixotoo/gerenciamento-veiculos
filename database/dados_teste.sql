use gerenciamento_veiculos;

insert into proprietario (cpf, nome, fone) values
('52998224725', 'João Silva', '47999999999'),
('11144477735', 'Maria Souza', '47988888888'),
('12345678909', 'Carlos Oliveira', '47977777777'),
('98765432100', 'Ana Santos', '47966666666'),
('12312312387', 'Pedro Almeida', '47955555555');

insert into veiculo (
    placa_veiculo,
    modelo_veiculo,
    preco_veiculo,
    cpf_proprietario,
    id_tipo
) values
('ABC1D23', 'Fiat Uno', 65000.00, '52998224725', 2),
('DEF2G34', 'Honda Civic', 85000.00, '52998224725', 2),
('GHI4J56', 'Volkswagen Gol', 35000.00, '52998224725', 1),
('JKL5M67', 'Fiat Palio', 28000.00, '11144477735', 1),
('MNO6P78', 'Hyundai HB20', 75000.00, '11144477735', 2),
('PQR7S89', 'Toyota Corolla', 150000.00, '12345678909', 3),
('STU8V90', 'BMW 320i', 250000.00, '12345678909', 3),
('VWX9Y01', 'Honda Fit', 45000.00, '12345678909', 1),
('BRA1A23', 'Volkswagen Polo', 90000.00, '98765432100', 2),
('BRA2B34', 'Jeep Compass', 180000.00, '98765432100', 3);

select * from proprietario;

select * from veiculo;

select * from tipo_veiculo;