# Наш 2026

Новогодний календарь для Telegram: письма по дням, три главы года, 3D-игры, купоны, кошелёк и гардероб.

- `src/days.js` — всё содержание: письма, даты, главы, воспоминания, купоны, вещи, цены. **Перед подарком поставить `TEST_ALL_OPEN=false`.**
- `src/main.js` — экраны и переходы, `core.js` и `world.js` — 3D, `exchange.js` — «Обменник», `street.js` — улица и байк, `ride.js` — торг с таксистом и гонка, `store.js` — сохранение, `sound.js` — звуки.
- `game.js` собирается: `npm i three@0.188 esbuild && npx esbuild src/main.js --bundle --minify --format=iife --target=es2020,safari15 --outfile=game.js`
- `assets/` — запечённые модели, фоны, открытки, иконки и шрифты Onest и Yeseva One (OFL).
- После правок поднять номер `?v=` в `index.html` и `VER` в `src/core.js`.
- Репозиторий открытый: личные тексты, фотографии и токены сюда не класть.
