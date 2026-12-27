# Instalar o Bolinha Music em uma VM Ubuntu


Permita SSH (TCP 22) somente do seu IP e mantenha a saída para internet, inclusive UDP para voz, DNS e HTTPS. Não exponha portas do Docker. Guarde a chave SSH fora do projeto e confira a impressão digital do servidor no primeiro acesso.

No PowerShell, nesta pasta, substitua o IP e o caminho da chave. O primeiro comando verifica os arquivos e testes. O segundo prepara o Docker, instala o FFmpeg na imagem e testa as dependências sem transferir o .env.

~~~powershell
./deploy.ps1 -CheckOnly
./deploy.ps1 -Server 192.0.2.1 -Key "$HOME/.ssh/bolinha.key"
~~~

Depois de confirmar que a VM é sua e que o bot local está parado, execute a ativação. Ela transfere as seis variáveis do .env do Bolinha Music por SSH e guarda o arquivo no servidor. O usuário ubuntu e administradores da VM terão acesso. Não envie chaves para o GitHub ou chat. O script substitui apenas o contêiner identificado como bolinha-music deste instalador. Ao iniciar, o bot registra seus comandos substituindo os comandos do mesmo aplicativo nesse servidor.

~~~powershell
./deploy.ps1 -Server 192.0.2.1 -Key "$HOME/.ssh/bolinha.key" -Activate
~~~

No canal configurado, teste /buscar e, em uma chamada, /play com um anexo seu. Teste /insert, /fila, /skip e /stop. A busca do Spotify não fornece áudio. A fila é temporária. Para parar o serviço na VM use sudo docker stop bolinha-music. Para acompanhar, use sudo docker logs --tail 30 bolinha-music.


O script usa SSH com o usuário ubuntu e sudo. Verifique a cobrança de computação, IP, armazenamento e tráfego antes de criar uma VM. Créditos temporários não garantem hospedagem gratuita permanente.

A biblioteca fica em /var/lib/bolinha-music-library na VM, montada em /library no contêiner. Ela sobrevive à substituição do contêiner. A exclusão do disco pode apagar os cadastros. A implantação não copia a biblioteca local.
