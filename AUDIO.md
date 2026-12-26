# Fonte de áudio sob demanda

Queremos que quatro amigos no Brasil consigam pedir uma faixa pelo nome e escutá-la na mesma chamada, usando nosso bot. O custo recorrente precisa ser zero. Hoje a voz aceita anexos e a busca do Spotify devolve links. A busca não concede direitos sobre as gravações.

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
