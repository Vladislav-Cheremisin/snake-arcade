# Змейка (snake-arcade)

Классическая браузерная «Змейка»: поле 20×20, +10 очков за съеденную еду, столкновение со стеной или с собой завершает игру. Лучший результат (рекорд) сохраняется в localStorage и показывается в HUD рядом со счётом. Каждые 5 съеденных яблок — новый уровень: тик ускоряется от базового интервала выбранного пресета скорости (спокойный 200 мс / нормальный 160 мс / быстрый 120 мс) до минимума 70 мс, текущий уровень показан в HUD.

## Управление

- **Стрелки** или **WASD** — движение
- **Свайп** по полю — движение на тач-устройствах
- Экранные кнопки-стрелки под полем — на мобильных (показываются только на тач-устройствах)
- **Space** или **P** — пауза/продолжить; то же делает кнопка «Пауза» в HUD (работает и на тач-устройствах)
- Кнопка **🔊/🔇** в HUD — включить/выключить звук (выбор сохраняется в localStorage, ключ `snake-arcade-sound`)
- Кнопка **⚙️** в HUD — настройки стартовой скорости: пресеты «Спокойный»/«Нормальный»/«Быстрый»; выбор сохраняется в localStorage (ключ `snake-arcade-speed`) и применяется к новой игре (работает и на тач-устройствах, закрывается кнопкой «Закрыть» или Escape)
- Автопауза при сворачивании вкладки (`visibilitychange`)
- Первая клавиша/свайп/тап запускает игру
- **«Начать заново»** — рестарт после Game Over (рекорд сохраняется)

> Очки и рекорд: +10 за каждую еду; при Game Over рекорд обновляется, если счёт его побил, и хранится в localStorage (ключ `snake-arcade-best`).

> Звук: короткие сигналы (еда, новый уровень, Game Over) синтезируются через Web Audio API — без аудиофайлов; AudioContext создаётся лениво по первому жесту, при недоступности API (jsdom) звук молча отключается.

> Мобильная поддержка: свайпы (порог 30 px, `useSwipe` в `src/shared/hooks/`), экранный D-pad через медиа-запрос `(hover: none), (pointer: coarse)`, скролл при свайпе отключён (`touch-action: none` на доске).

## Стек

- **React 19 + Vite + TypeScript (strict)**
- Состояние — **Zustand**: лёгкий стор без бойлерплейта, удобный доступ вне React (полезно для тестов и чистых тиков), нет провайдеров-обёрток.

## Архитектура (FSD)

- `src/app/` — bootstrap (`main.tsx`), композиция `App`, глобальные стили
- `src/widgets/game-board/` — виджет игры: рендер доски, клавиатура, Game Over, HUD со счётом и рекордом
- `src/features/snake/model/` — чистая игровая логика (без React): `step`, `checkCollision`, `spawnFood` (детерминированный rng), `bestScore` (load/save в localStorage, сравнение со рекордом), `levels` (`levelForApples`, `tickMsForLevel`, `tickMsForPreset`), `settings` (пресеты стартовой скорости: normalize, load/save в localStorage), `sound` (синтез сигналов через Web Audio API + флаг звука в localStorage), константы
- `src/features/snake/store/` — zustand-стор и actions (`start`, `restart`, `changeDirection`, `togglePause`, `tick`); запись рекорда в localStorage при game over
- `src/shared/` — `useInterval`, `useSwipe` (свайп-управление), тестовый setup

Игровой тик — через `useInterval` в компоненте, не в сторе: интервал зависит от уровня (`tickMsForLevel`), на паузе/Game Over остановлен.

## Команды

```bash
npm install
npm run dev        # dev-сервер
npm run typecheck  # проверка типов (strict)
npm test           # тесты (Vitest + Testing Library, jsdom)
npm run build      # сборка
```

## Демо

GitHub Pages: https://vladislav-cheremisin.github.io/snake-arcade/

---

**Разработано и дорабатывается автоматически с помощью Kimi Work**
