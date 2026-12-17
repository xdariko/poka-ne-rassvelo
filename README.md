# Пока не рассвело

Визуальная новелла на Vue и TypeScript. Vite собирает веб-версию, а Capacitor упаковывает ту же сборку для Android.

## Как устроен проект

- [`src/content/before-v1/story.json`](src/content/before-v1/story.json) содержит игровую версию первых восьми глав. `start` задаёт первый фрагмент, `next` ведёт к следующему, а `choices` задаёт варианты выбора и их переходы.
- [`src/content/story.ts`](src/content/story.ts) подключает сценарий к сборке и сопоставляет `frame` и `frameSequence` с файлами из [`src/assets/before-v1/`](src/assets/before-v1/).
- [`src/App.vue`](src/App.vue) управляет меню, паузой и переходами. [`SceneReader.vue`](src/components/SceneReader.vue) показывает фон, реплику и варианты выбора. Позиция и настройки хранятся до перезагрузки страницы.

## Локальный запуск

```sh
mise trust
mise install
mise exec -- npm ci
mise exec -- npm run dev
```

## Веб-сборка

`npm run build` проверяет типы и собирает сайт в `dist/`. [GitHub Actions](.github/workflows/pages.yml) публикует эту папку на GitHub Pages при пуше в `main`.

## Android

С Android Studio и Android SDK Platform 36:

```sh
mise exec -- npm run android:sync
```

