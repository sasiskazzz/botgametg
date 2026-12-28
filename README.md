# Сабай-сабай

Новогодний календарь для Telegram: письма по дням, 3D-игры, купоны, кошелёк и гардероб.

- `src/days.js` — всё содержание: письма, даты, купоны, вещи, цены. **Перед подарком поставить `TEST_ALL_OPEN=false`.**
- `src/main.js` — главный экран и переходы, `core.js` и `world.js` — 3D, `exchange.js` — «Обменник», `flight.js` — «Полёт к берегу», `store.js` — сохранение, `sound.js` — звуки.
- `game.js` собирается: `npm i three@0.188 esbuild && npx esbuild src/main.js --bundle --minify --format=iife --target=es2020,safari15 --outfile=game.js`
- `assets/` — запечённые модели, фоны, иконки и шрифт Nunito (OFL).
- После правок поднять номер `?v=` в `index.html` (а для файлов из `assets` — в `src/core.js`).
- Репозиторий открытый: личные тексты, фотографии и токены сюда не класть.
