# GG Store Bot — v1.0.0

Bot de atendimento da GG Store (FiveM), Node.js, discord.js v14, Firebase Admin SDK e Firestore. Instalação em uma única instância PM2; não use cluster ou várias réplicas.

## Implantação na Oracle
1. Preserve `.env` e `credentials/gg-store-firebase.json` já configurados. O ZIP não contém esses arquivos nem node_modules.
2. Envie o ZIP por SCP para `/home/ubuntu/gg-store-bot/` e extraia nessa pasta. Exemplo: `python3 -m zipfile -e gg-store-bot-v1.0.0.zip .`.
3. Execute `npm install` e `npm test`. As versões no package.json são as observadas na instância durante a instalação inicial.
4. Execute `npm start` e confira os logs. O painel principal é criado/atualizado automaticamente e fixado se permitido.
5. Depois de testar, interrompa com Ctrl+C e execute `pm2 start ecosystem.config.js`, `pm2 save`. Confira `pm2 list` e `pm2 logs gg-store-bot --lines 50`. Se necessário, configure `pm2 startup` seguindo a instrução exibida.

## Configuração e segurança
- `.env.example` documenta as variáveis. Não substitua o `.env` existente.
- Use credenciais exclusivas, permissões 600 para arquivos privados e 700 para a pasta credentials.
- Ative Guild Members Intent. Não é necessário Message Content Intent.
- O bot precisa ver todos os canais configurados, enviar mensagens, anexar arquivos, incorporar links, ler histórico, gerenciar canais/permissões e fixar mensagens. Se a fixação falhar, confira a permissão Pin Messages e Manage Messages. Administradores nativos do Discord ignoram restrições de visualização.
- Logs administrativos devem estar em canal privado para a equipe. As descrições dos tickets são registradas conforme o escopo aprovado.
- Não publique credenciais. O `.gitignore` exclui `.env`, credentials e node_modules. Não versione o ZIP.

## Comportamento
- IDs sequenciais de no mínimo quatro dígitos, sem reutilização, e no máximo três tickets ativos por usuário, controlados por transação Firestore.
- Modal com categoria, pronomes opcionais e descrição. Painéis Components V2, logo e banner enviados pelo usuário.
- Sete ações administrativas: assumir, fechar, transferir, adicionar, remover, renomear e notificar. Renomear preserva o prefixo do ID; transferir restaura o sufixo padrão da categoria. Membros adicionados não se tornam administradores.
- Encerramento exige motivo e inicia prazo persistente de 15 segundos. Remove acesso de clientes e convidados, move o mesmo canal para backup, não exclui mensagens e não permite reabrir. Se falhar, mantém estado de encerramento e tenta novamente. Categorias de backup adicionais são criadas quando necessárias. Se o servidor inteiro atingir limite, avisa a equipe sem excluir canais.
- DMs ao abrir, ao adicionar membro, ao encerrar e na ação notificar. Falhas de DM não impedem o atendimento. Notificar envia DM aos clientes, convidados e atendente designado; não dispara DM em massa a todos os cargos.
- Recuperação de painéis e encerramentos após reinício. Use apenas uma instância do processo.

## Validação no servidor
Testar abertura de cada categoria; pronomes vazios; quarto ticket bloqueado; acesso com conta comum; botões administrativos; adição/remoção; transferência; renomeação; DMs; fechamento/backup e ausência de reabertura; reinício sem painel duplicado; logs. Os testes incluídos verificam a estrutura dos painéis, não substituem testes reais de Discord e Firebase. Se operações externas falharem parcialmente, confira os logs e o estado do canal antes de repetir; Discord e Firestore não compartilham uma transação distribuída. Não exclua canais ou documentos manualmente enquanto houver tickets ativos.
