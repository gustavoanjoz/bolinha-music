#!/bin/sh
set -eu
cd "$(dirname "$0")"
umask 077
if ! command -v docker >/dev/null; then
  sudo apt-get update
  sudo apt-get install -y docker.io
fi
sudo systemctl enable --now docker
sudo docker build --pull -t bolinha-music:local .
if [ "${1:-}" != activate ]; then
  echo "Imagem pronta. Nenhum bot iniciado."
  exit 0
fi
chmod 600 .env
sudo docker run --rm --env-file .env bolinha-music:local node check.mjs
if sudo docker container inspect bolinha-music >/dev/null 2>&1; then
  test "$(sudo docker inspect -f '{{index .Config.Labels "bolinha.deployment"}}' bolinha-music)" = music-v1
  sudo docker stop bolinha-music
  sudo docker rm bolinha-music
fi
sudo install -d -m 700 -o 1000 -g 1000 /var/lib/bolinha-music-library
sudo docker run -d --mount type=bind,src=/var/lib/bolinha-music-library,dst=/library -e BOLINHA_LIBRARY=/library --name bolinha-music --label bolinha.deployment=music-v1 --restart unless-stopped --init --read-only --tmpfs /tmp:size=64m --cap-drop ALL --security-opt no-new-privileges --memory=512m --pids-limit 128 --log-opt max-size=5m --log-opt max-file=2 --env-file .env bolinha-music:local
for i in $(seq 1 30); do
  if sudo docker logs bolinha-music 2>&1 | grep -q '^Online '; then
    echo 'Discord conectado e comandos registrados.'
    exit 0
  fi
  sleep 1
done
echo 'Sem confirmação de conexão. Confira sudo docker logs bolinha-music na VPS.'
exit 1
