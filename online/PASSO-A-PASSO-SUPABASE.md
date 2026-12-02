# Modo online: criar o Supabase (grátis, ~10 minutos)

O jogo continua funcionando 100% sem internet e sem conta. A conta só serve para guardar os saves na nuvem, trocar de aparelho, entrar no ranking e comparar com amigos.

## 1. Criar a conta e o projeto
1. Entre em **supabase.com** › **Start your project** e faça login com o GitHub.
2. Clique em **New project**:
   - Name: `brassfut`
   - Database Password: crie uma senha forte e guarde (não precisa me mandar).
   - Region: **South America (São Paulo)**.
   - Plano: **Free**.
3. Espere o projeto ficar pronto (1 a 2 minutos).

## 2. Criar as tabelas
1. Menu da esquerda › **SQL Editor** › **New query**.
2. Copie todo o arquivo `online/supabase-schema.sql` do repositório, cole e clique em **Run**. Deve aparecer "Success. No rows returned".

## 3. Login por e-mail
1. **Authentication** › **Sign In / Providers** › **Email**: deixe ligado.
2. Desligue **Confirm email** e salve.
   O envio de e-mails grátis do Supabase só funciona para os membros da sua equipe, então com a confirmação ligada os outros jogadores não conseguiriam criar conta.

## 4. Endereços permitidos
**Authentication** › **URL Configuration**:
- **Site URL**: `https://gabrielmarii.github.io/gestao-fc/`
- **Redirect URLs** (botão Add URL), adicione as duas:
  - `https://gabrielmarii.github.io/gestao-fc/**`
  - `br.gestaofc.app://auth`

## 5. Me mandar a URL e a chave pública
**Project Settings** (engrenagem) › **API Keys** (ou o botão **Connect** no topo):
- **Project URL**, algo como `https://abcdxyz.supabase.co`
- **Publishable key** (começa com `sb_publishable_`) ou, na aba de chaves antigas, a **anon public**.

Essas duas são públicas e podem ir no jogo. **Nunca mande a `secret` / `service_role`.**

## 6. (Opcional) Entrar com Google
Precisa criar uma credencial no Google Cloud. Quando quiser, eu te guio:
1. console.cloud.google.com › APIs e serviços › Tela de consentimento OAuth (tipo Externo, nome Brassfut).
2. Credenciais › Criar credenciais › ID do cliente OAuth › Aplicativo da Web.
   - URI de redirecionamento autorizado: `https://SEU-PROJETO.supabase.co/auth/v1/callback`
3. No Supabase: **Authentication** › **Sign In / Providers** › **Google**: ligue e cole o Client ID e o Client Secret.

No APK, o login com Google abre o navegador do celular e volta para o app sozinho.

## 7. (Opcional) "Esqueci minha senha"
Para mandar e-mail de recuperação a qualquer jogador, configure um SMTP grátis (por exemplo Brevo, 300 e-mails por dia) em **Project Settings** › **Authentication** › **SMTP Settings**. Sem isso, o resto funciona normalmente.
