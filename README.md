<div align="center">
  <img src="assets/logo.png" alt="GG Store" width="150" />
  <h1>GG Store Bot</h1>
  <p>Central de atendimento e gerenciamento de tickets da GG Store.</p>
  <img src="https://img.shields.io/badge/Node.js-22%2B-339933?logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/discord.js-v14-5865F2?logo=discord&logoColor=white" alt="discord.js" />
  <img src="https://img.shields.io/badge/Firebase-Firestore-FFCA28?logo=firebase&logoColor=black" alt="Firebase" />
  <img src="https://img.shields.io/badge/Release-1.2.1-F49AC2" alt="Release 1.2.1" />
  <br /><br />
  <img src="assets/ticket.webp" alt="Banner de atendimento GG Store" width="800" />
</div>

## Sobre o projeto

O GG Store Bot é uma aplicação desenvolvida para automatizar o atendimento da GG Store no Discord, voltada à comercialização de mapas e projetos personalizados para FiveM. O sistema centraliza solicitações, organiza canais privados, facilita o trabalho da equipe e preserva o histórico dos atendimentos.

## Funcionalidades

### Atendimento

- Painel principal com identidade visual da GG Store e botão de abertura.
- Formulário com categoria, descrição obrigatória e pronomes opcionais.
- Numeração sequencial com no mínimo quatro dígitos.
- Limite padrão de três tickets simultâneos por usuário.
- Criação automática de canais privados no formato `0001-suporte`.
- Confirmação privada com link direto para o ticket.
- Painel interno fixado com informações da solicitação e ações administrativas.

| Categoria | Finalidade |
| --- | --- |
| Suporte | Auxílio com instalação e utilização dos mapas. |
| Encomenda | Solicitação de mapas e projetos personalizados. |
| Compras | Aquisição de produtos disponíveis na loja. |
| Relatar Bug | Comunicação de erros encontrados nos mapas. |

### Gerenciamento administrativo

| Ação | Descrição |
| --- | --- |
| Assumir | Define o responsável pelo atendimento. |
| Fechar | Solicita motivo obrigatório e inicia a contagem regressiva. |
| Transferir | Move o ticket para outra categoria e atualiza seu nome padrão. |
| Adicionar membro | Concede acesso a participantes selecionados. |
| Remover membros | Revoga o acesso de participantes adicionados. |
| Renomear | Permite editar o nome atual preservando o identificador. |
| Notificar membros | Envia notificações privadas aos participantes e ao atendente designado. |

Os controles administrativos são restritos aos cargos CEO, COO e membros com permissão Administrator. O solicitante e os convidados têm acesso ao atendimento, mas não recebem acesso aos controles administrativos. Administradores nativos do Discord podem ignorar restrições de visualização de canais.

### Encerramento e arquivamento

- Contagem regressiva padrão de 15 segundos.
- Remoção do acesso do solicitante e dos convidados.
- Transferência do mesmo canal para a categoria de backup correspondente, preservando mensagens.
- Painel finalizado sem botões administrativos.
- Criação de categorias adicionais de backup quando necessário e permitido.
- Tickets arquivados não podem ser reabertos pelo bot.
- Recuperação de encerramentos pendentes após reinicialização.

### Restauração automática de painéis

O bot monitora exclusões individuais, exclusões em massa e alterações nas mensagens fixadas. Também realiza uma verificação periódica a cada cinco minutos.

| Situação | Comportamento previsto |
| --- | --- |
| Painel geral excluído | Recriação e fixação automática. |
| Painel interno excluído | Recuperação dos dados do Firestore e recriação. |
| Painel desafixado | Nova fixação automática. |
| Exclusão durante indisponibilidade | Recuperação após inicialização ou verificação periódica. |
| Painel arquivado excluído | Restauração sem ações administrativas. |
| Canal inteiro excluído | Registro da falha, sem recriação automática. |

O sistema persiste os IDs das mensagens e serializa operações para reduzir duplicações. A restauração depende das permissões do bot e da disponibilidade do Discord e do Firestore.

### Notificações e auditoria

As mensagens privadas de abertura, encerramento, inclusão de membros e solicitação de atenção utilizam embeds personalizadas. Falhas de envio de DM são registradas e não impedem o atendimento. O canal administrativo recebe registros de operações, restaurações, criação de backups e falhas.

## Tecnologias

| Tecnologia | Utilização |
| --- | --- |
| Node.js 22+ | Ambiente de execução |
| discord.js v14 | Integração com Discord e Components V2 |
| Firebase Admin SDK | Acesso ao Firebase |
| Cloud Firestore | Persistência de tickets, contadores e painéis |
| dotenv | Variáveis de ambiente |
| PM2 | Gerenciamento e reinicialização do processo |
| Oracle Cloud / Ubuntu | Hospedagem |
| Node Test Runner | Testes automatizados |

## Estrutura do projeto

```text
gg-store-bot/
├── assets/
│   ├── logo.png
│   └── ticket.webp
├── credentials/                 # Local, não versionado
├── src/
│   ├── components/
│   │   └── panels.js
│   ├── config/
│   │   └── index.js
│   ├── modules/
│   │   ├── logs/index.js
│   │   └── tickets/index.js
│   ├── services/
│   │   └── firebase.js
│   └── index.js
├── tests/
│   └── panels.test.js
├── .env.example
├── .gitignore
├── ecosystem.config.js
├── package.json
└── README.md
```

## Instalação e configuração

### Pré-requisitos

Node.js 22 ou superior, npm, aplicação de bot no Discord Developer Portal, projeto Firebase com Firestore habilitado e credencial de conta de serviço. Para produção, utilize PM2.

```bash
npm install
cp .env.example .env
mkdir -p credentials
chmod 700 credentials
chmod 600 .env
```

Configure o `.env` e armazene a credencial Firebase na pasta `credentials/`. Ajuste `GOOGLE_APPLICATION_CREDENTIALS` para o caminho real do arquivo e aplique permissão `600` à credencial no Linux.

### Variáveis de ambiente

| Variável | Finalidade |
| --- | --- |
| `DISCORD_TOKEN` | Token privado do bot |
| `GOOGLE_APPLICATION_CREDENTIALS` | Caminho da credencial Firebase |
| `EMBED_COLOR` | Cor da identidade visual (`#F49AC2`) |
| `TICKET_PANEL_CHANNEL_ID` | Canal do painel principal |
| `ADMIN_LOG_CHANNEL_ID` | Canal privado de logs |
| `CEO_ROLE_ID`, `COO_ROLE_ID` | Cargos administrativos |
| `SUPPORT_CATEGORY_ID`, `ORDER_CATEGORY_ID` | Categorias de suporte e encomenda |
| `PURCHASE_CATEGORY_ID`, `REPORT_CATEGORY_ID` | Categorias de compras e relatos |
| `SUPPORT_BACKUP_CATEGORY_ID`, `ORDER_BACKUP_CATEGORY_ID` | Backups de suporte e encomenda |
| `PURCHASE_BACKUP_CATEGORY_ID`, `REPORT_BACKUP_CATEGORY_ID` | Backups de compras e relatos |
| `MAX_OPEN_TICKETS_PER_USER` | Limite simultâneo (3) |
| `TICKET_ID_DIGITS` | Quantidade mínima de dígitos (4) |
| `TICKET_CLOSE_DELAY_SECONDS` | Prazo de encerramento (15) |
| `AUTO_CREATE_BACKUP_CATEGORY` | Permite criação de backups adicionais |
| `TZ` | Fuso horário do processo |

Consulte `.env.example` para o modelo completo. A ausência de reabertura é uma regra do código atual, não uma opção habilitável apenas por variável de ambiente.

### Permissões do Discord

Ative **Server Members Intent** no Developer Portal. O bot utiliza os intents Guilds, GuildMembers e GuildMessages; Message Content Intent não é necessário. Conceda permissões para visualizar canais, enviar mensagens, ler histórico, anexar arquivos, incorporar links, gerenciar canais e permissões e fixar mensagens. Verifique a hierarquia dos cargos e as permissões específicas das categorias.

### Executar e testar

```bash
npm test
npm start
```

## Implantação em produção

Na instância Oracle Cloud, dentro da pasta do projeto:

```bash
cd /home/ubuntu/gg-store-bot
npm install
npm test
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

Execute a instrução adicional exibida pelo `pm2 startup` para configurar a inicialização após reinicialização do servidor. Se o processo já estiver cadastrado, use `pm2 restart gg-store-bot` em vez de iniciar outra instância. Não mantenha `npm start` e PM2 executando simultaneamente. O projeto foi configurado para uma única instância em modo fork, não cluster.

### Atualização via SCP

No PowerShell, dentro do projeto local, substitua `IP_DA_INSTANCIA` pelo endereço do servidor. Se necessário, use `-i` com o caminho da chave SSH.

```powershell
scp -r .\src ubuntu@IP_DA_INSTANCIA:/home/ubuntu/gg-store-bot/
scp -r .\tests ubuntu@IP_DA_INSTANCIA:/home/ubuntu/gg-store-bot/
ssh ubuntu@IP_DA_INSTANCIA
```

Envie também outros arquivos modificados quando a atualização exigir, preservando a estrutura de pastas. Não sobrescreva as credenciais ou o `.env` de produção.

```bash
cd /home/ubuntu/gg-store-bot
npm test && pm2 restart gg-store-bot
pm2 save
pm2 list
pm2 logs gg-store-bot --lines 30 --nostream
```

### Comandos de manutenção

| Comando | Finalidade |
| --- | --- |
| `pm2 list` | Consultar processos |
| `pm2 restart gg-store-bot` | Reiniciar |
| `pm2 stop gg-store-bot` | Interromper |
| `pm2 logs gg-store-bot` | Acompanhar logs |
| `pm2 save` | Salvar lista de processos |

## Persistência de dados

O Firestore utiliza as coleções `tickets`, `ticketUsers` e `system` para armazenar solicitações, participantes, estados, limites por usuário, contador sequencial e referências dos painéis e backups. As mensagens do atendimento permanecem nos canais do Discord; o arquivamento não é uma cópia independente do histórico.

## Testes e segurança

A suíte atual contém oito testes de componentes, formulários, renomeação, confirmação e embeds. Testes de integração no Discord e Firebase são necessários para validar permissões, restauração automática, encerramento e arquivamento em produção.

Nunca publique tokens, chaves SSH, credenciais Firebase ou o `.env`. Mantenha os logs administrativos restritos, pois podem conter informações das solicitações. Não exclua manualmente canais ou documentos de tickets ativos sem avaliar a consistência dos dados.

## Histórico de versões

| Release | Alterações |
| --- | --- |
| 1.0.0 | Sistema inicial de atendimento e arquivamento. |
| 1.1.0 | Melhorias nos painéis, renomeação e notificações privadas. |
| 1.2.0 | Restauração automática de painéis e verificação periódica. |
| 1.2.1 | Correção do arquivo principal de inicialização. |

As releases acima correspondem ao histórico de atualizações; o campo `version` do `package.json` ainda está em `1.0.0`.

---

<div align="center">
  <strong>GG Store</strong><br />
  Sistema de atendimento e gerenciamento de tickets.
</div>

### V1.3.1 — Inicialização protegida

Extraia atualizações preservando os caminhos relativos (nunca copie arquivos `index.js` individualmente para uma única pasta). Execute `npm test` antes do envio. Envie as pastas `src`, `scripts` e `tests` e os arquivos `package.json` e `ecosystem.config.js`. No servidor, execute `npm install --package-lock-only --ignore-scripts`, `npm test` e, somente se aprovados, `pm2 startOrRestart ecosystem.config.js --only gg-store-bot`. Confira os logs e a conexão no Discord antes de `pm2 save`. O PM2 utiliza `scripts/start-checked.js`, que valida a estrutura antes de carregar `src/bootstrap.js`. O teste de regressão simula a troca do arquivo principal pelo arquivo de configuração. Não substitua `.env` nem `credentials/`.

## Booster GG (v1.4.0)

Sincroniza o cargo `1252243021936853057` com o impulso ativo (`premiumSinceTimestamp`), em eventos de membro, na inicialização e a cada cinco minutos. Requer Server Members Intent e Gerenciar cargos, com o cargo do bot acima do Booster GG. Não altera o cargo gerenciado pelo Discord. Registra alterações nos logs administrativos.
