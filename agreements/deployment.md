# Соглашение по деплою frontend

## Схема

- Используется схема frontend-деплоя из `../3d-market`: GitHub Actions собирает SPA, передаёт архив статики по SSH и публикует его через системный nginx на VPS.
- Основная ветка — `master`. Pull request выполняет проверки без деплоя; push в `master` и ручной `workflow_dispatch` из `master` публикуют успешно проверенный артефакт.
- Приложение собирается из `app` на Node.js 24 командой `npm ci` → `npm run typecheck` → `npm run test:e2e:heavy` → `npm run build`. В CI Playwright использует Chromium; локально — системный Edge.
- На frontend-VPS передаётся только содержимое `app/dist` и служебный скрипт релиза. Docker, Node.js и Git на этом сервере не нужны.
- Web-root по принятой схеме — `/var/www/pcmhelper.ru`, архивы и releases — `/opt/pcm-helper-frontend`. Перед первым запуском эти пути необходимо сверить с действующим сервером.

## Публикация и откат

- Каждый релиз привязан к SHA коммита; архив проверяется по SHA-256. Каталоги releases после подготовки не изменяются. Повторный запуск для того же SHA использует сохранённый релиз; для новой сборки нужен новый коммит.
- Публикации сериализуются через GitHub concurrency и серверный `flock`.
- Статика обновляется через `rsync --delete-after --delay-updates`, каталог `.well-known` сохраняется. Другие файлы web-root, отсутствующие в релизе, удаляются; пользовательские загрузки здесь хранить нельзя.
- Перед первой публикацией сохраняется резервная копия существующего web-root. При ошибке публикации или проверки версии скрипт восстанавливает предыдущую статику.
- Health check запрашивает `deploy-version.txt` через публичный origin и сверяет SHA. Эта проверка не заменяет проверку API, WebSocket и пользовательских сценариев.
- Старые releases автоматически не удаляются. Очистку согласуют отдельно после выбора срока хранения и проверки доступного места.

## Конфигурация и доступ

- Environment GitHub — `production-frontend`; обязательные secrets и variables перечислены в [deploy/README.md](../deploy/README.md).
- SSH использует отдельный ключ пользователя `deploy` и заранее проверенный host key. Пользователю достаточно прав на web-root и deploy-каталог, `sudo` при релизе не используется.
- Production-сборка использует `VITE_AI_PROVIDER=pollinations` и `VITE_AI_PROXY_PROVIDER=same-origin`. Браузер обращается к `POST /api/ai/pollinations` и `/ws/ai/queue` на домене приложения.
- nginx проксирует эти маршруты в Node-RED с сохранением URI. Адрес, порт и TLS upstream настраиваются на сервере. Dev-прокси из `vite.config.mjs` не входит в production-сборку.
- `VITE_*` — публичные build-time значения. SSH-ключи, токены AI-провайдеров и иные секреты нельзя включать в frontend bundle. `.env.local` не коммитится и не переносится на VPS.
- Workflow не меняет nginx, Node-RED, DNS, TLS и firewall. Их настройка выполняется отдельно; пример nginx хранится в `deploy/nginx/pcmhelper.ru.conf.example`.
- Изменения этого процесса сопровождаются обновлением соглашения и инструкции. Bash-скрипты и workflow хранятся с LF.
