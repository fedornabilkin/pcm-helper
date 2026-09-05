# Деплой PCM Helper на VPS

Схема повторяет frontend-деплой `../3d-market`: GitHub Actions проверяет и собирает `app`, передаёт `dist` по SSH, а системный nginx обслуживает `/var/www/pcmhelper.ru`. Код подготовлен; настройка GitHub/VPS и первый production-запуск выполняются отдельно.

Файлы: [workflow](../.github/workflows/node.js.yml), [серверный скрипт](frontend-deploy.sh), [пример nginx](nginx/pcmhelper.ru.conf.example), [соглашение](../agreements/deployment.md).

## 1. Подготовить сервер

На Ubuntu нужны nginx, rsync, curl и стандартные GNU utilities (включая `flock` из util-linux):

```bash
sudo apt update
sudo apt install -y nginx rsync curl util-linux
sudo adduser --disabled-password --gecos '' deploy
sudo install -d -o deploy -g deploy -m 0750 \
  /opt/pcm-helper-frontend \
  /opt/pcm-helper-frontend/incoming \
  /opt/pcm-helper-frontend/releases
```

Если web-root уже существует, сначала сделайте резервную копию:

```bash
sudo cp -a /var/www/pcmhelper.ru "/var/www/pcmhelper.ru.backup-$(date +%Y%m%d-%H%M%S)"
```

Создайте web-root, если его ещё нет, и выдайте права на него:

```bash
sudo install -d -o deploy -g www-data -m 02755 /var/www/pcmhelper.ru
sudo chown -R deploy:www-data /var/www/pcmhelper.ru
sudo find /var/www/pcmhelper.ru -type d -exec chmod 0755 {} +
sudo find /var/www/pcmhelper.ru -type f -exec chmod 0644 {} +
sudo -u deploy test -w /var/www/pcmhelper.ru
sudo -u deploy test -w /opt/pcm-helper-frontend
```

Пути `/var/www/pcmhelper.ru` и `/opt/pcm-helper-frontend` — выбранная схема проекта. Если сервер использует другие пути, согласованно измените workflow, nginx-пример и соглашение перед запуском. В web-root хранится только публикуемая статика и `.well-known`: остальные файлы, отсутствующие в релизе, удаляются.

## 2. Настроить nginx и Node-RED

Внесите нужные location-блоки из [примера](nginx/pcmhelper.ru.conf.example) в действующий vhost, сохранив HTTPS, сертификаты и HTTP → HTTPS redirect. `map` и `upstream` размещаются в контексте `http`, вне `server`. Замените `NODE_RED_HOST` и `NODE_RED_PORT` фактическими значениями.

- `/` использует SPA fallback на `/index.html`.
- `/assets/` отдаёт существующие файлы с длительным кешированием; отсутствующие assets получают 404.
- `index.html` требует перепроверки кеша, `deploy-version.txt` не кешируется.
- `POST /api/ai/pollinations` и WebSocket `/ws/ai/queue` проксируются в Node-RED с сохранением исходного URI (`proxy_pass` без завершающего `/`).
- Неизвестные `/api/` и `/ws/` получают 404 вместо HTML приложения.

Пример использует HTTP до Node-RED в доверенной сети. Если действующий upstream использует HTTPS/WSS, сохраните его TLS-настройки: используйте `proxy_pass https://...` в обоих маршрутах, корректные `proxy_ssl_server_name`, `proxy_ssl_name`, `proxy_ssl_trusted_certificate` и `proxy_ssl_verify on`. Dev-настройка `VITE_AI_PROXY_REJECT_UNAUTHORIZED=false` не переносится на сервер.

```bash
sudo nginx -t
sudo systemctl reload nginx
curl -I https://pcmhelper.ru/
```

Frontend-релиз не перезаписывает nginx и не разворачивает Node-RED. Vite dev-прокси работает только локально, поэтому серверные HTTP/WS-маршруты должны быть готовы отдельно.

## 3. Подготовить SSH

На доверенной машине создайте отдельный ключ и установите публичную часть пользователю `deploy` (подставьте сервер и SSH-порт):

```bash
ssh-keygen -t ed25519 -C github-actions-pcm-helper-frontend -f ./github-actions-pcm-helper-frontend
ssh-copy-id -i ./github-actions-pcm-helper-frontend.pub -p 22 deploy@FRONTEND_SERVER
ssh -i ./github-actions-pcm-helper-frontend -p 22 deploy@FRONTEND_SERVER \
  'command -v rsync && command -v flock && test -w /var/www/pcmhelper.ru && test -w /opt/pcm-helper-frontend'
ssh-keyscan -p 22 FRONTEND_SERVER
```

Fingerprint host key сверьте через доверенную консоль сервера. Приватный ключ хранится в GitHub secret, не в репозитории. Для Actions нужен ключ без интерактивного запроса passphrase. `sudo` для релизов не требуется.

## 4. Настроить GitHub

Создайте `Settings → Environments → production-frontend` и добавьте secrets:

| Secret | Значение |
|---|---|
| `FRONTEND_DEPLOY_HOST` | IP или DNS frontend-VPS |
| `FRONTEND_DEPLOY_PORT` | SSH-порт, например `22` |
| `FRONTEND_DEPLOY_USER` | `deploy` |
| `FRONTEND_DEPLOY_SSH_KEY` | Полный приватный SSH-ключ |
| `FRONTEND_DEPLOY_KNOWN_HOSTS` | Проверенная строка known_hosts для этого хоста и порта |

В этом же environment добавьте variable:

| Variable | Значение |
|---|---|
| `FRONTEND_HEALTHCHECK_URL` | `https://pcmhelper.ru` — публичный origin без пути |

Production-сборка задаёт `VITE_AI_PROVIDER=pollinations` и `VITE_AI_PROXY_PROVIDER=same-origin` прямо в workflow. Дополнительные build variables не требуются. Любые `VITE_*` публичны; секреты провайдеров остаются на Node-RED.

CI работает на Node.js 24, устанавливает зависимости через `npm ci`, проверяет типы, запускает существующие тяжёлые Playwright-тесты в Chromium и собирает приложение. Установка браузера следует [инструкции Playwright для CI](https://playwright.dev/docs/ci). Артефакт содержит только `app/dist` и хранится 14 дней. Для `master` можно включить обязательную проверку `Frontend checks`.

## 5. Запустить и проверить релиз

Pull request в `master` выполняет только проверки. Push в `master` либо ручной запуск `Frontend CI and production deploy` из `master` после успешных проверок публикует артефакт. Ручной запуск из другой ветки не публикует frontend.

Скрипт проверяет SHA-256 архива, готовит `/opt/pcm-helper-frontend/releases/<commit-sha>` и копирует файлы в web-root через `rsync --delete-after --delay-updates`. Перед первым релизом сохраняет прежнюю статику в `releases/pre-automation-*`; каталог `.well-known` остаётся на месте.

После публикации скрипт запрашивает `https://pcmhelper.ru/deploy-version.txt?deploy=<sha>` и сравнивает ответ с SHA коммита. При ошибке публикации или health check автоматически восстанавливает предыдущую статику и завершает job с ошибкой.

```bash
cat /opt/pcm-helper-frontend/releases/.current
curl --fail https://pcmhelper.ru/deploy-version.txt
curl -I https://pcmhelper.ru/mymra-creation
```

После первого запуска проверьте в браузере главную страницу, прямой переход на маршрут SPA, загрузку JS/CSS, Мымру, AI-запрос и подключение очереди WebSocket. Проверка версии подтверждает публикацию файлов, но не доступность Node-RED. На тестовом сервере проверьте второй релиз и откат при недоступном health check перед использованием автоматического отката в production.

## Повторный запуск и хранение

- Готовый release для того же SHA используется повторно. Для изменённой сборки нужен новый коммит.
- Если распаковка прервалась до создания `<sha>.ready`, скрипт сообщит о незавершённом каталоге. Проверьте его и переместите в резервный каталог вне `releases/<sha>` перед повторным запуском.
- При failed health check `.current` продолжает указывать на предыдущий успешный релиз. При первом неудачном запуске восстанавливается `pre-automation-*`.
- Старые releases автоматически не очищаются. Отдельно задайте срок хранения; сохраняйте текущий релиз и минимум один предыдущий для отката.
- nginx, TLS, DNS, firewall и Node-RED workflow не изменяет.
