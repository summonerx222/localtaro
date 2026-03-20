# Gothic Tarot Archive — Cloudflare Pages version

Это полностью статический сайт без сборки.
Подходит для:
- GitHub repository
- Cloudflare Pages через Git integration

## Что загружать в репозиторий
Загрузи в корень репозитория все файлы из этой папки:
- index.html
- styles.css
- app.js
- cards.json
- _headers
- README.md

## Как задеплоить через Cloudflare Pages
В Cloudflare Pages:
- Framework preset: None
- Build command: оставить пустым
- Build output directory: `/`

## Если хочешь менять тексты
Основные данные лежат в `cards.json`.

## Если позже захочешь добавить изображения карт
Для каждой карты можно заполнить поле `imageUrl` в `cards.json`.
Текущий сайт уже умеет их показывать автоматически.
