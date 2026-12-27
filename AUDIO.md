# Fonte de áudio sob demanda

Queremos que quatro amigos no Brasil consigam pedir uma faixa pelo nome e escutá-la na mesma chamada, usando nosso bot. O custo recorrente precisa ser zero. Hoje a voz aceita anexos e faixas cadastradas. O Spotify fornece metadados. A busca não concede direitos sobre as gravações.

## Problema em aberto — tocar pelo link do YouTube

Um amigo publicou um vídeo autoral. Outro participante da chamada só tem o link, sem acesso ao canal ou ao arquivo original. Queremos que ele possa usar /play link ou /insert link sem cadastrar cada faixa antes.

### Como reproduzir na versão deste repositório

1. Entre numa chamada e use o canal de texto configurado.
2. Envie /play link com um vídeo próprio ainda ausente da biblioteca.
3. O bot solicita /cadastrar link arquivo. O ID do vídeo serve como chave para localizar uma cópia do áudio. O bot não recebe o áudio do YouTube. O comando /youtube abre uma pesquisa no navegador.

### Critérios de aceite

- O ouvinte informa apenas o link. Ninguém precisa cadastrar ou reenviar cada arquivo pelo Discord.
- Usar conteúdo próprio ou autorizado e uma fonte que permita a reprodução na chamada. Documentar a configuração exigida do dono do conteúdo.
- Preservar a ordem de vários inserts e a reprodução de anexos.
- Tratar URLs inválidas, vídeos indisponíveis e falhas de rede sem interromper a faixa atual.
- Evitar custos adicionais, dependência de créditos temporários e exposição de credenciais.
- Demonstrar o fluxo com dois participantes e registrar os testes de voz realizados.

## Como avaliar uma proposta

1. Indique o provedor, a documentação oficial e a licença que cobre reprodução sob demanda em uma chamada compartilhada no Brasil. Confira os direitos da composição e da gravação.
2. Confirme o que é gratuito, a duração disponível, os limites de requisições, a necessidade de cartão ou assinatura e o comportamento quando a cota acabar.
3. Mostre uma prova de conceito usando áudio próprio ou autorizado. Mantenha o teste independente do Spotify e use credenciais de desenvolvimento.
4. Teste duas pessoas na call, ordem dos inserts, pausa, skip, fim de fila e falha na fonte. Documente exatamente o que foi testado.

## Restrições conhecidas

- [Spotify](https://developer.spotify.com/policy) restringe a integração com conteúdo de outros serviços. Não use resultados do Spotify para buscar automaticamente áudio em outro catálogo.
- [SoundCloud](https://developers.soundcloud.com/docs/api/terms-of-use) exige autorização específica para determinados serviços agregadores sob demanda.
- [YouTube](https://developers.google.com/youtube/terms/developer-policies-guide) restringe a separação do áudio dos vídeos.

Não há provedor de catálogo comercial validado. Se uma proposta só atender a uma parte do repertório, explique essa limitação. Não coloque segredos nem arquivos de terceiros nas issues.
