# Denúncias Urbanas

## Executar localmente

1. Instale as dependências com `npm install`.
2. Copie `.env.example` para `.env.local` e altere `EXPO_PUBLIC_API_URL`:
   - Expo Go em um celular: use o IP local do computador, por exemplo `http://192.168.0.10:3000`.
   - Emulador Android: normalmente use `http://10.0.2.2:3000`.
   - O celular e o computador precisam estar na mesma rede; permita a porta 3000 no firewall.
3. Inicie a API em um terminal com `npm run api`.
4. Inicie o aplicativo em outro terminal com `npx expo start`.

A API grava os dados no arquivo SQLite `Banco.db` na pasta de execução do servidor.
As contas de usuário e órgão usam senhas armazenadas como hashes.

## Rotas principais

- `POST /auth/login`: autentica usuário ou órgão (`tipo`, `email`, `senha`).
- `POST /usuarios` e `POST /orgaos`: cadastro de contas.
- `/denuncias` e `/categorias`: listagem e operações CRUD usadas pelo aplicativo.

Ao registrar ou editar uma denúncia, selecione ao menos uma categoria. Denúncias antigas sem categoria podem ser corrigidas pela edição do registro. O botão **Usar minha localização atual** solicita permissão em primeiro plano e preenche latitude e longitude; o endereço ainda pode ser digitado manualmente.

O login atual valida as credenciais, mas a API ainda não emite token nem protege as demais rotas por sessão.
