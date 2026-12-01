# Roteiro de apresentação — API de gerenciamento de veículos

**Tecnologias:** Node.js, Express, Sequelize (ORM), MariaDB, JWT e bcryptjs.

**Cliente:** Thunder Client (extensão do VS Code).

**URL base:** `http://localhost:3000`

## 1. Preparação antes da apresentação

- Iniciar o serviço MariaDB no Windows.
- Abrir o projeto no VS Code e conferir se o `.env` está configurado.
- Caso as dependências ainda não estejam instaladas, executar `npm install`.
- No terminal do projeto, executar `npm start` e mantê-lo aberto.
- Abrir o Thunder Client e selecionar **New Request**.
- Para POST e PUT, selecionar **Body → JSON** e colar o conteúdo indicado.
- Para GET e DELETE, deixar o Body vazio.
- Selecionar o método HTTP no menu à esquerda; colar somente a URL no campo de endereço.

> Os dados deste roteiro são exclusivos da demonstração. Se já tiver executado o roteiro, utilize o login existente e confira se os proprietários e placas abaixo foram removidos. Não é necessário apagar o banco. Os IDs de tipos devem ser consultados, não presumidos.

## 2. Verificar se a API está online

**GET** — sem autenticação.

```text
http://localhost:3000
```

Esperado: `200 OK`.

```json
{
  "mensagem": "API de gerenciamento de veículos",
  "status": "online"
}
```

## 3. Cadastrar usuário

**POST** — Auth: None.

```text
http://localhost:3000/usuarios
```

Body:

```json
{
  "usuario": "apresentacao",
  "senha": "DemoApresentacao123!"
}
```

Esperado: `201 Created`, com `id_usuario` e `usuario`. Se já existir, faça login com a senha cadastrada (duplicidade retorna 409).

**Explicar:** bcrypt gera o hash da senha; o Sequelize persiste o usuário. A senha acima é apenas para demonstração local.

## 4. Realizar login e obter JWT

**POST** — Auth: None.

```text
http://localhost:3000/login
```

Body:

```json
{
  "usuario": "apresentacao",
  "senha": "DemoApresentacao123!"
}
```

Esperado: `200 OK`, com `token` e `tipo: Bearer`.

Copiar o valor de `token`, sem aspas. Em **todas as requisições de proprietários e veículos**, selecionar **Auth → Bearer** e colar o token. Não colocar o prefixo `Bearer` no campo do token; o cliente acrescenta esse prefixo.

Se expirar (padrão de 1 hora), repetir o login e substituir o token.

**Explicar:** o servidor consulta o usuário, compara a senha com o hash e assina o JWT. O middleware verifica a assinatura e validade nas rotas protegidas.

## 5. Demonstrar a proteção JWT

**GET** — primeiro com Auth: None (sem cabeçalho Authorization).

```text
http://localhost:3000/veiculos
```

Esperado: `401 Unauthorized`. Em seguida, informar o token e repetir: `200 OK`.

## 6. Consultar os tipos de veículos

**GET** — rota pública, sem token obrigatório.

```text
http://localhost:3000/tipos-veiculo
```

Esperado: `200 OK`, com popular, luxo e super luxo.

| Preço | Tipo |
|---|---|
| Menor que 50.000 | popular |
| Maior ou igual a 50.000 e menor que 100.000 | luxo |
| Maior ou igual a 100.000 | super luxo |

**Explicar:** os tipos são inseridos na inicialização por `findOrCreate()`.

## 7. Cadastrar dois proprietários

A partir daqui, todas as requisições exigem **Auth → Bearer**.

**POST**

```text
http://localhost:3000/proprietarios
```

Body 1:

```json
{
  "cpf": "12345678909",
  "nome": "Carlos Demo",
  "fone": "47991112233"
}
```

Body 2 (enviar separadamente, mesma URL):

```json
{
  "cpf": "98765432100",
  "nome": "Ana Demo",
  "fone": "47992223344"
}
```

Esperado: `201 Created` em cada cadastro. CPFs e telefones são exemplos para teste local; o código valida o formato do CPF (11 dígitos), não seus dígitos verificadores.

## 8. Consultar e atualizar proprietário

**GET** — listar todos:

```text
http://localhost:3000/proprietarios
```

**GET** — consultar Carlos:

```text
http://localhost:3000/proprietarios/12345678909
```

**PUT** — atualizar Carlos:

```text
http://localhost:3000/proprietarios/12345678909
```

```json
{
  "nome": "Carlos Demo Silva",
  "fone": "47993334455"
}
```

Esperado: `200 OK` nas consultas e atualização. O CPF não pode ser alterado pela API.

## 9. Cadastrar veículos (POST)

Utilizar a mesma URL para os quatro cadastros, enviando um Body de cada vez.

```text
http://localhost:3000/veiculos
```

### 9.1 Popular — Carlos

```json
{
  "placa_veiculo": "DEM1A01",
  "modelo_veiculo": "Fiat Uno Demo",
  "preco_veiculo": 35000,
  "cpf_proprietario": "12345678909"
}
```

### 9.2 Luxo — Carlos (limite de R$ 50.000)

```json
{
  "placa_veiculo": "DEM1A02",
  "modelo_veiculo": "Honda Civic Demo",
  "preco_veiculo": 50000,
  "cpf_proprietario": "12345678909"
}
```

### 9.3 Super luxo — Carlos (limite de R$ 100.000)

```json
{
  "placa_veiculo": "DEM1A03",
  "modelo_veiculo": "Toyota Corolla Demo",
  "preco_veiculo": 100000,
  "cpf_proprietario": "12345678909"
}
```

### 9.4 Luxo — Ana (para demonstrar filtros)

```json
{
  "placa_veiculo": "DEM1A04",
  "modelo_veiculo": "Volkswagen Polo Demo",
  "preco_veiculo": 75000,
  "cpf_proprietario": "98765432100"
}
```

Esperado: `201 Created` em cada cadastro, com `proprietario` e `tipoVeiculo` na resposta. Não enviar `id_tipo`: o servidor determina a classificação automaticamente.

**Explicar:** um proprietário possui vários veículos (1:N); cada veículo possui um tipo. O service valida os dados, verifica a existência do proprietário e encontra a classificação pelo preço. O Sequelize realiza a persistência.

## 10. Consultar veículos (GET)

Todas as consultas abaixo devem retornar `200 OK`.

### Todos os veículos

```text
http://localhost:3000/veiculos
```

### Veículo específico por placa

```text
http://localhost:3000/veiculos/DEM1A01
```

### Por proprietário (Carlos: três veículos)

```text
http://localhost:3000/veiculos?cpf=12345678909
```

### Por tipo (luxo: Civic e Polo da demonstração)

```text
http://localhost:3000/veiculos?tipo=luxo
```

### Por tipo popular

```text
http://localhost:3000/veiculos?tipo=popular
```

### Por tipo super luxo

```text
http://localhost:3000/veiculos?tipo=super%20luxo
```

### Filtros combinados (somente Civic da demonstração)

```text
http://localhost:3000/veiculos?cpf=12345678909&tipo=luxo
```

> Consultas sem filtro de CPF também podem retornar veículos cadastrados antes da apresentação.

**Explicar:** `req.params` recebe identificadores da rota; `req.query` recebe filtros. O Sequelize usa `where` para condições e `include` para consultar entidades relacionadas.

## 11. Atualizar veículo e demonstrar reclassificação (PUT)

```text
http://localhost:3000/veiculos/DEM1A01
```

Body completo:

```json
{
  "modelo_veiculo": "Fiat Uno Demo",
  "preco_veiculo": 120000,
  "cpf_proprietario": "12345678909"
}
```

Esperado: `200 OK`. O Fiat Uno passa de popular para super luxo automaticamente. A placa não pode ser alterada pela API.

Conferir com GET:

```text
http://localhost:3000/veiculos/DEM1A01
```

## 12. Demonstrar integridade referencial

**DELETE** — tentar excluir Carlos enquanto possui veículos.

```text
http://localhost:3000/proprietarios/12345678909
```

Esperado: `409 Conflict`. A aplicação impede a exclusão de proprietário com veículos associados. O banco também possui FK com `ON DELETE RESTRICT`.

## 13. Excluir veículo e verificar ausência

**DELETE**

```text
http://localhost:3000/veiculos/DEM1A03
```

Esperado: `204 No Content` (resposta sem Body).

**GET** — mesma URL:

```text
http://localhost:3000/veiculos/DEM1A03
```

Esperado: `404 Not Found`.

## 14. Excluir proprietário sem veículos

Primeiro excluir o veículo de Ana (**DELETE**):

```text
http://localhost:3000/veiculos/DEM1A04
```

Depois excluir Ana (**DELETE**):

```text
http://localhost:3000/proprietarios/98765432100
```

Esperado: `204 No Content` em ambas.

## 15. Conferir no MariaDB (comandos em uma linha)

```sql
USE gerenciamento_veiculos;
```

```sql
SHOW TABLES;
```

```sql
SELECT * FROM tipo_veiculo;
```

```sql
SELECT * FROM proprietario;
```

```sql
SELECT * FROM veiculo;
```

JOIN das três tabelas, apenas para os dados de Carlos:

```sql
SELECT p.nome, v.placa_veiculo, v.modelo_veiculo, v.preco_veiculo, t.tipo FROM veiculo v INNER JOIN proprietario p ON v.cpf_proprietario = p.cpf INNER JOIN tipo_veiculo t ON v.id_tipo = t.id_tipo WHERE p.cpf = '12345678909';
```

Ao final, devem restar dois veículos de Carlos: Fiat Uno (120000, super luxo) e Honda Civic (50000, luxo).

Estrutura e índices (opcional):

```sql
SHOW CREATE TABLE veiculo;
```

```sql
SHOW INDEX FROM veiculo;
```

Para demonstrar o hash sem expor credenciais completas:

```sql
SELECT id_usuario, usuario, LEFT(senha_hash, 7) AS prefixo_hash FROM usuario;
```

> Para mostrar as queries que o ORM gera, alterar `logging: false` para `logging: console.log` em `src/config/database.js` e reiniciar a API. Não compartilhar logs contendo dados sensíveis.

## 16. Testes extras (se houver tempo)

| Teste | Resultado esperado |
|---|---|
| POST de veículo com preço negativo | 400 |
| GET /veiculos?tipo=inexistente | 400 |
| POST de veículo com CPF de proprietário inexistente | 404 |
| POST com placa já cadastrada e demais dados válidos | 409 |
| Login com senha incorreta | 401 |
| GET /teste | 404 |

Testes unitários: abrir outro terminal na pasta do projeto e executar `npm test`.

## 17. Limpeza para repetir a demonstração

Opcional: usando DELETE com token, excluir `/veiculos/DEM1A01`, depois `/veiculos/DEM1A02` e, finalmente, `/proprietarios/12345678909`. Se Ana e os outros veículos ainda existirem, excluir primeiro os veículos e depois Ana. Não excluir registros anteriores ao roteiro. O usuário `apresentacao` permanece disponível para novo login; não há endpoint de exclusão de usuário neste projeto.

## Cola rápida — explicação ao professor

A aplicação é uma API REST monolítica em camadas, desenvolvida com Node.js e Express. As Routes direcionam as requisições aos Controllers. Os Services concentram regras de negócio, os Models do Sequelize mapeiam as entidades do MariaDB e os Middlewares tratam autenticação e erros. O ORM gera as instruções SQL de persistência. O JWT protege os endpoints de proprietários e veículos, e o bcrypt armazena hashes de senhas. A classificação é recalculada no cadastro e na atualização do veículo, conforme o preço.

| HTTP | CRUD | SQL |
|---|---|---|
| POST | Create | INSERT |
| GET | Read | SELECT |
| PUT | Update | UPDATE |
| DELETE | Delete | DELETE |

| Status | Significado |
|---|---|
| 200 | Sucesso |
| 201 | Registro criado |
| 204 | Exclusão concluída, sem corpo |
| 400 | Dados inválidos |
| 401 | Autenticação ausente ou inválida |
| 404 | Recurso não encontrado |
| 409 | Conflito, como duplicidade ou dependência |
| 500 | Erro interno |

**Ordem curta para apresentação:** API online → cadastro/login → teste sem token → proprietários → veículos e limites de preço → filtros → PUT com reclassificação → DELETE e integridade referencial → JOIN no MariaDB.
