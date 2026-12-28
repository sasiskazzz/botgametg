# Волна

Первая игра адвент-календаря для Telegram. Поймать 5 больших волн и получить купон.

- `index.html`, `style.css`, `game.js` — то, что открывается в Telegram. `game.js` собирается из `src/`.
- `src/` — исходники: `main.js` сюжет и игра, `world.js` герои и вода, `sound.js` звуки.
- `assets/` — запечённые модели, фон и шрифт Nunito (OFL).
- Сборка: `npm i three@0.188 esbuild && npx esbuild src/main.js --bundle --minify --format=iife --target=es2020,safari15 --outfile=game.js`
- После правок поднять номер `?v=` в `index.html`.
- Репозиторий открытый: личные тексты, фотографии и токены сюда не класть.
