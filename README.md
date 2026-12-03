## Identificação da Equipe

Disciplina: DESENVOLVIMENTO DE SOFTWARE PARA DISPOSITIVOS MÓVEIS - 02A

Período: 2026.2

Projeto: Sistema-de-Gerenciamento-de-Denuncias-Urbanas-API

Equipe: 2

| Nome completo | Matrícula | Turma | Turno | GitHub |
| --- | ---: | --- | --- | --- |
| José Leonam Cunha da Silva | 555948 | T02A | Noturno | [@joseleonam](https://github.com/joseleonam/Sistema-de-Gerenciamento-de-Denuncias-Urbanas-API) |

### Descrição do projeto

O projeto é um aplicativo móvel para o registro e acompanhamento de problemas urbanos, como buracos, iluminação pública insuficiente, acúmulo de lixo e esgoto a céu aberto. O público-alvo são cidadãos que precisam informar ocorrências à prefeitura e órgãos públicos responsáveis por analisar, classificar e executar os atendimentos.

O objetivo principal é centralizar as denúncias em uma API REST e permitir que os cidadãos acompanhem o andamento de cada solicitação. Na área do órgão responsável, os atendimentos podem ser registrados, filtrados, concluídos, editados e excluídos. O aplicativo também oferece login separado para cidadãos e órgãos, cadastro de contas, localização da ocorrência, categorias, prioridade, status, filtros e balões visuais padronizados.

### API REST

**Tecnologias:** Node.js, Express 5, JavaScript, SQLite com `better-sqlite3`, Expo 58, React Native 0.88 e React Navigation.

**Execução:**

Pré-requisitos:

- Node.js e npm instalados.
- Dependências do projeto instaladas.
- Rede local disponível para acessar a API a partir de um celular.

Instalação e início:

```bash
npm install
npm run api
npx expo start
```

A API executa na porta `3000` por padrão. É possível alterar a porta com a variável de ambiente `PORT`. Para o aplicativo Expo, configure `EXPO_PUBLIC_API_URL` em `.env.local`. Em dispositivo físico, o valor deve apontar para o IP da máquina na rede local; em emulador Android, normalmente usa-se `http://10.0.2.2:3000`.

A API também lê essa variável para configurar o CORS do Expo Web nas portas `8081` a `8089`, aceitando o IP configurado e `localhost`/`127.0.0.1`. Se o IP da máquina mudar, atualize somente `EXPO_PUBLIC_API_URL` e reinicie a API e o Expo.

Exemplo de `.env.local`:

```text
EXPO_PUBLIC_API_URL=http://192.168.0.10:3000
```

**Entidades principais:**

- `Usuario`: `id`, `nome`, `email`, `cpf`, `telefone`, `senha`, `ativo` e `created_at`.
- `OrgaoResponsavel`: `id`, `nome`, `email`, `telefone`, `senha`, `ativo` e `created_at`.
- `Denuncia`: `id`, `titulo`, `descricao`, `prioridade`, `usuario_id`, `localizacao_id`, `status_id`, `created_at` e `updated_at`.
- `Localizacao`: `id`, `logradouro`, `numero`, `complemento`, `bairro`, `cidade`, `estado`, `cep`, `latitude` e `longitude`.
- `Categoria`: `id`, `nome`, `descricao` e `ativa`.
- `Status`: `id`, `situacao`, `descricao` e `updated_at`.
- `Atendimento`: `id`, `denuncia_id`, `orgao_responsavel_id`, `orgao_responsavel`, `responsavel_nome`, `observacao`, `data_inicio`, `data_conclusao` e `custo_estimado`.
- `DenunciaCategoria`: relação entre denúncias e categorias.

**Endpoints principais:**

| Método | Rota | Finalidade |
| --- | --- | --- |
| `POST` | `/auth/login` | Autenticar usuário ou órgão. |
| `POST` | `/usuarios` | Cadastrar um cidadão. |
| `POST` | `/orgaos` | Cadastrar um órgão responsável. |
| `GET` | `/denuncias` | Listar todas as denúncias. |
| `GET` | `/denuncias/:id` | Buscar uma denúncia com usuário, localização, categorias, status e atendimentos. |
| `POST` | `/denuncias` | Cadastrar uma denúncia. |
| `PUT` | `/denuncias/:id` | Atualizar título, descrição, prioridade, localização e categorias. |
| `DELETE` | `/denuncias/:id` | Excluir uma denúncia. |
| `GET` | `/categorias` | Listar categorias disponíveis. |
| `GET` | `/status` | Listar status disponíveis. |
| `GET` | `/atendimentos` | Listar todos os atendimentos. |
| `GET` | `/atendimentos/denuncia/:id` | Listar os atendimentos de uma denúncia. |
| `POST` | `/atendimentos` | Criar um atendimento vinculado à denúncia e ao órgão responsável. |
| `PUT` | `/atendimentos/:id` | Editar atendimento, concluir atendimento ou alterar o status da denúncia. |
| `DELETE` | `/atendimentos/:id` | Excluir um atendimento. |

Exemplo de login:

```json
POST /auth/login
{
  "tipo": "usuario",
  "email": "cidadao@email.com",
  "senha": "senha123"
}
```

Exemplo de criação de denúncia:

```json
POST /denuncias
{
  "titulo": "Buraco na Rua das Flores",
  "descricao": "Grande cratera no meio da via, próximo ao número 142.",
  "prioridade": "alta",
  "usuario_id": 1,
  "localizacao": {
    "logradouro": "Rua das Flores",
    "numero": "142",
    "complemento": "Próximo à praça",
    "bairro": "Centro",
    "cidade": "Cidade",
    "estado": "SP",
    "cep": "00000-000",
    "latitude": null,
    "longitude": null
  },
  "categoria_ids": [2]
}
```

Exemplo de criação de atendimento:

```json
POST /atendimentos
{
  "denuncia_id": 1,
  "orgao_responsavel_id": 1,
  "responsavel_nome": "Carlos Mendes",
  "observacao": "Equipe verificou o local e aguardará o material necessário.",
  "custo_estimado": 2500
}
```

**Validações:** são exigidos campos obrigatórios como título, descrição, localização, IDs válidos e credenciais de login. A prioridade deve pertencer a `baixa`, `media`, `alta` ou `urgente`. O status deve pertencer a `aberto`, `em_analise`, `em_andamento`, `resolvido` ou `arquivado`. Uma denúncia deve possuir pelo menos uma categoria. IDs inexistentes, órgãos inativos, custos negativos e dados obrigatórios ausentes retornam respostas HTTP de erro com uma mensagem JSON.

**Persistência:** os dados são armazenados em SQLite no arquivo `Banco.db`, criado na pasta de execução da API. A senha é armazenada como hash. Não há emissão de token ou sessão protegida; os dados públicos da conta autenticada são enviados pelo aplicativo nas operações necessárias.

### Aplicação mobile

A aplicação implementada possui:

- login e cadastro separados para cidadão e órgão;
- área da cidadã ou cidadão com suas denúncias;
- área do órgão com todas as denúncias recebidas;
- cadastro e edição de denúncias;
- uso opcional da localização atual;
- complemento e CEP opcionais;
- filtros por categoria, prioridade e status;
- filtros de atendimentos concluídos e não concluídos;
- detalhes da denúncia com localização, descrição, categorias, prioridade e histórico;
- criação, edição, conclusão e exclusão de atendimentos;
- balões reutilizáveis com cores consistentes para categorias, prioridades e status;
- navegação em pilha com React Navigation;
- comunicação com a API por serviços separados.

### Organização Git

**main:** contém o histórico estável e as versões entregáveis do projeto.

**mobile:** contém o desenvolvimento atual da aplicação Expo/React Native e suas integrações com a API.

**develop:** será utilizada para integração das funcionalidades antes da publicação em `main`.

**feature/\*:** branches específicas devem ser usadas para novas funcionalidades, por exemplo `feature/atendimentos`.

**Contribuições:** José Leonam Cunha da Silva (@joseleonam) desenvolveu a API REST, autenticação, gestão de usuários e órgãos, cadastro e listagem de denúncias, localização, categorias, status, atendimentos, telas mobile, filtros, componentes reutilizáveis e organização da navegação.

Principais commits da implementação atual:

- [Cria o aplicativo móvel para denúncias urbanas](https://github.com/joseleonam/Sistema-de-Gerenciamento-de-Denuncias-Urbanas-API/commit/49c6d23)
- [Restaura a listagem das denúncias do cidadão](https://github.com/joseleonam/Sistema-de-Gerenciamento-de-Denuncias-Urbanas-API/commit/47dfd6d)
- [Corrige campos opcionais de localização](https://github.com/joseleonam/Sistema-de-Gerenciamento-de-Denuncias-Urbanas-API/commit/9c83e58)
- [Padroniza as cores dos balões de status](https://github.com/joseleonam/Sistema-de-Gerenciamento-de-Denuncias-Urbanas-API/commit/322f654)
- [Implementa criação e gerenciamento de atendimentos](https://github.com/joseleonam/Sistema-de-Gerenciamento-de-Denuncias-Urbanas-API/commit/2c1170a)
- [Adiciona filtros de denúncias por categoria, prioridade e status](https://github.com/joseleonam/Sistema-de-Gerenciamento-de-Denuncias-Urbanas-API/commit/cc8f20c)
