# Gerenciamento de veículos — API REST

Projeto acadêmico das disciplinas Banco de Dados e Server Side. Aplicação servidora em Node.js, Express, MariaDB e Sequelize (ORM), com autenticação JWT.

## Requisitos

- Node.js 20 ou superior (recomendado 22), npm e MariaDB 10.3 ou superior em execução.
- Postman ou outro cliente HTTP (opcional).

## Instalação no Windows (PowerShell)

1. Extraia o ZIP e abra a pasta `gerenciamento-veiculos` no VS Code. No terminal da pasta, execute:

   ```powershell
   npm install
   Copy-Item .env.example .env
   ```

2. No seu cliente MariaDB (DBeaver, HeidiSQL ou terminal SQL), execute:

   ```sql
   CREATE DATABASE IF NOT EXISTS gerenciamento_veiculos
     CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

   O mesmo comando está em `database/create_database.sql`. O usuário configurado deve ter permissão para criar tabelas e realizar operações CRUD nesse banco.

3. Edite o arquivo `.env`: informe host, porta, usuário e senha do seu MariaDB. Gere uma chave JWT aleatória com o comando abaixo e cole a saída em `JWT_SECRET` (sem espaços):

   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. Inicie a aplicação:

   ```powershell
   npm start
   ```

   A aplicação conecta ao banco, cria as tabelas que ainda não existem com `sequelize.sync()` e insere os tipos popular, luxo e super luxo sem duplicá-los. Não apaga tabelas existentes. Acesse `http://localhost:3000/`.

Em Linux/macOS, substitua `Copy-Item .env.example .env` por `cp .env.example .env`. Use `npm run dev` para reiniciar o servidor automaticamente ao modificar o código.

## Modelo relacional

```mermaid
erDiagram
    PROPRIETARIO ||--o{ VEICULO : possui
    TIPO_VEICULO ||--o{ VEICULO : classifica
    PROPRIETARIO {
        varchar cpf PK
        varchar nome
        varchar fone
    }
    VEICULO {
        varchar placa_veiculo PK
        varchar modelo_veiculo
        decimal preco_veiculo
        varchar cpf_proprietario FK
        int id_tipo FK
    }
    TIPO_VEICULO {
        int id_tipo PK
        varchar tipo UK
    }
    USUARIO {
        int id_usuario PK
        varchar usuario UK
        varchar senha_hash
    }
```

Cada veículo tem um proprietário e um tipo obrigatórios. Um proprietário pode ser cadastrado antes de receber seu primeiro veículo. O banco impede excluir proprietários que ainda possuem veículos. CPF e placa são identificadores imutáveis; o proprietário do veículo pode ser alterado. A tabela de usuários é independente, pois o enunciado não exige vincular usuário ao proprietário.

O preço usa DECIMAL(12,2). A classificação é determinada no servidor, tanto no POST quanto no PUT: abaixo de 50000 = popular; de 50000 inclusive até abaixo de 100000 = luxo; a partir de 100000 = super luxo. O cliente não controla `id_tipo`. Os tipos são dados fixos de referência e possuem somente consulta, para preservar a regra de negócio.

## Endpoints

| Método | Rota | Autenticação | Descrição |
|---|---|---|---|
| GET | `/` | Não | Verificar API |
| POST | `/usuarios` | Não | Registrar usuário |
| POST | `/login` | Não | Gerar JWT |
| GET | `/tipos-veiculo` | Não | Listar tipos |
| POST | `/proprietarios` | Sim | Cadastrar proprietário |
| GET | `/proprietarios` | Sim | Listar proprietários |
| GET | `/proprietarios/:cpf` | Sim | Buscar proprietário |
| PUT | `/proprietarios/:cpf` | Sim | Atualizar nome e telefone |
| DELETE | `/proprietarios/:cpf` | Sim | Excluir proprietário sem veículos |
| POST | `/veiculos` | Sim | Cadastrar veículo |
| GET | `/veiculos` | Sim | Listar veículos com proprietário e tipo |
| GET | `/veiculos/:placa` | Sim | Buscar veículo |
| PUT | `/veiculos/:placa` | Sim | Atualizar veículo e reclassificar |
| DELETE | `/veiculos/:placa` | Sim | Excluir veículo |
| GET | `/veiculos?cpf=12345678900` | Sim | Filtrar por proprietário |
| GET | `/veiculos?tipo=luxo` | Sim | Filtrar por tipo |
| GET | `/veiculos?cpf=12345678900&tipo=super%20luxo` | Sim | Combinar os filtros |

## Testando com Postman

Importe `postman/Gerenciamento-veiculos.postman_collection.json`. A coleção tem exemplos de todas as rotas e testes de resposta. Execute as requisições em ordem (ou use o Collection Runner), de preferência em banco vazio. O login salva o token automaticamente na variável da coleção. As últimas requisições removem os veículos e o proprietário de exemplo; o usuário permanece cadastrado. Se repetir o roteiro, o cadastro desse usuário poderá responder 409; o login continua funcionando.

Para testar manualmente, envie `Content-Type: application/json` e, nas rotas protegidas, `Authorization: Bearer SEU_TOKEN`.

**POST /usuarios e POST /login** (mesmo corpo):

```json
{"usuario":"demo","senha":"Demo123456!"}
```

**POST /proprietarios**:

```json
{"cpf":"12345678900","nome":"Proprietário de exemplo","fone":"47999999999"}
```

**POST /veiculos**:

```json
{"placa_veiculo":"ABC1D23","modelo_veiculo":"Veículo de exemplo","preco_veiculo":"50000.00","cpf_proprietario":"12345678900"}
```

O retorno terá o veículo com a associação `tipoVeiculo` igual a luxo. O PUT de veículo exige modelo, preço e CPF do proprietário; o PUT de proprietário exige nome e fone. A placa/CPF da entidade é identificada pela URL. Preços podem ser números JSON ou strings decimais com ponto e até duas casas. CPF é validado pelo formato de 11 dígitos, não pelos dígitos verificadores.

### Códigos HTTP

200 consulta/atualização/login; 201 criação; 204 exclusão; 400 dados inválidos; 401 token ausente/inválido ou credenciais incorretas; 404 entidade inexistente; 409 conflito de unicidade ou relacionamento; 500 erro interno.

## Testes unitários

```bash
npm test
```

Os 21 testes usam o executor nativo do Node e verificam os limites de classificação, os preços inválidos e a normalização de CPF e placa. Não requerem banco. O roteiro Postman é destinado aos testes de integração com MariaDB real.

## Organização

- `src/config`: conexão com MariaDB.
- `src/models`: modelos Sequelize, relacionamentos e inicialização.
- `src/services`: regra de classificação e preparação do veículo.
- `src/controllers`: operações CRUD e autenticação.
- `src/routes`: endpoints REST.
- `src/middlewares`: autorização JWT e tratamento de erros.
- `src/utils`: validações e utilitários.
- `src/app.js` e `src/server.js`: aplicação Express e inicialização do servidor.

## Escopo e segurança

Aplicação didática local, sem interface gráfica. Senhas são armazenadas com hash bcrypt; JWT expira em 1 hora por padrão. Qualquer usuário autenticado pode acessar todos os registros, pois não há perfis ou autorização por proprietário no enunciado. Cadastro aberto, ausência de limitação de requisições e uso de `sync()` em vez de migrations são simplificações acadêmicas; para produção, implemente controle de acesso, HTTPS, rate limiting e migrations. Não versione o arquivo `.env` nem utilize dados pessoais reais nos testes.

Documentação do ORM: https://sequelize.org/docs/v6/other-topics/dialect-specific-things/
