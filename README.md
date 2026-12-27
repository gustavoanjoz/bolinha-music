# Bolinha Music

Bot de Discord para um grupo de amigos. A pergunta em aberto é como oferecer música sob demanda na chamada, de graça e sem exigir que cada pessoa envie arquivos. Veja [a investigação sobre áudio](AUDIO.md).

**Problema em aberto** — [Tocar um vídeo autoral pelo link, sem cadastro prévio (#1)](https://github.com/gustavoanjoz/bolinha-music/issues/1). O repositório inclui um protótipo com cadastro. A última versão validada na VPS aceita anexos e consulta o Spotify. Publicar este código no GitHub não atualiza o bot em execução.

## O que funciona no código

| Comando | Função |
| --- | --- |
| `/buscar termo` | Consulta o catálogo do Spotify e retorna até cinco resultados com links do Spotify e de pesquisa no YouTube, visíveis só para quem pediu. Não controla o player. |
| `/youtube termo` | Abre uma pesquisa no navegador de quem pediu. |
| `/cadastrar link arquivo` | Associa o ID de um vídeo do YouTube a um áudio próprio de até 20 MB. |
| `/play link`, `/insert link` | Procuram o áudio cadastrado pelo ID do vídeo. Não baixam o vídeo. |
| `/descadastrar link` | Remove o áudio da biblioteca compartilhada. |
| `/play arquivo` | Entra no canal de voz do solicitante e toca um anexo MP3, WAV, FLAC ou OGG de até 20 MB. |
| `/insert arquivo` | Enfileira o anexo após os inserts anteriores e antes dos pedidos comuns. |
| `/fila`, `/skip`, `/pause`, `/resume`, `/stop` | Controlam a sessão de voz. Todos na mesma chamada podem controlar. |

O bot usa um servidor, um canal de texto e uma chamada por vez. Guarda até dez anexos pendentes em memória. A fila é perdida ao reiniciar. O código de voz passou por testes locais de conversão, mas ainda precisa de um teste de ponta a ponta no Discord. A escolha numerada e os atalhos de texto em session.mjs ainda não estão ligados ao bot.

## Rodar localmente

Use Node.js 24 e npm. Os testes podem rodar sem conta, token ou acesso à call.

```sh
npm ci
npm test
```

Para testar no Discord, use seu próprio aplicativo e servidor de testes. **Ao iniciar, o bot substitui todos os comandos desse aplicativo no servidor configurado.** Não compartilhe tokens nem rode uma segunda instância com a identidade de produção.

1. Crie um aplicativo no [Discord Developer Portal](https://discord.com/developers/applications). Instale-o com os escopos `bot` e `applications.commands`. Conceda Ver canais, Enviar mensagens, Inserir links, Conectar e Falar.
2. Copie `.env.example` para `.env`. Preencha o ID do aplicativo, o token do bot e os IDs do servidor e do canal de texto de teste. Ative o modo desenvolvedor do Discord para copiar os IDs.
3. Para testar a busca, crie um aplicativo no [Spotify for Developers](https://developer.spotify.com/dashboard) e preencha o Client ID e o Client Secret. Só a busca precisa dessas duas variáveis. O fluxo Client Credentials não usa o player pessoal.
4. Execute `npm run check` para validar os dois serviços e `npm start` para ligar o bot. Sem Spotify, a verificação completa falha, mas os comandos de voz podem ser testados separadamente.
5. Entre em um canal de voz comum e use o canal de texto configurado. Teste com um áudio seu. Confirme a ordem com dois inserts e encerre com `/stop`.

## Biblioteca e implantação

Qualquer pessoa com acesso aos comandos no canal configurado pode cadastrar e remover faixas. A biblioteca aceita até 500 faixas ou 512 MB no total. Os arquivos persistem em `.bolinha-library/` ou no diretório definido por `BOLINHA_LIBRARY`. Só a fila é temporária.

No Windows, depois de instalar as dependências, arraste um MP4 próprio para `Extrair-Audio.cmd` para gerar um MP3 ao lado do vídeo. O conversor não substitui um MP3 existente.

Veja [como implantar em uma VM](VPS.md) e [como avaliar uma fonte de áudio](AUDIO.md).

## Colaborar

Abra uma branch por alteração e envie um pull request com o resultado dos testes. Nunca inclua arquivos de áudio, tokens, links assinados ou logs com dados pessoais.

- bot.mjs registra os comandos e trata as interações.
- voice.mjs conecta à chamada, lê anexos e converte áudio com FFmpeg e Opus.
- session.mjs mantém a ordem da fila e dos inserts.
- spotify.mjs consulta os metadados do Spotify.

Este repositório contém apenas a fase 2. O serviço de compartilhamento de tela e o webhook de avisos seguem separados.
