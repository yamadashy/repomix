---
title: "Установка"
description: "Установите Repomix через npx, npm, Yarn, Bun, Homebrew, Docker, расширения VS Code или браузерные расширения и проверьте настройку CLI."
---

# Установка

## Использование npx (без установки)

```bash
npx repomix@latest
```

## Глобальная установка

::: code-group
```bash [npm]
npm install -g repomix
```
```bash [yarn]
yarn global add repomix
```
```bash [pnpm]
pnpm add -g repomix
```
```bash [bun]
bun add -g repomix
```
```bash [Homebrew]
brew install repomix
```
:::

## Установка Docker

Скачайте и запустите Docker-образ:

```bash
# Текущая директория
docker run -v .:/app -it --rm ghcr.io/yamadashy/repomix

# Конкретная директория
docker run -v .:/app -it --rm ghcr.io/yamadashy/repomix path/to/directory

# Удалённый репозиторий
docker run -v ./output:/app -it --rm ghcr.io/yamadashy/repomix --remote yamadashy/repomix
```

## Расширение VSCode

Запускайте Repomix прямо в VSCode с помощью расширения [Repomix Runner](https://marketplace.visualstudio.com/items?itemName=DorianMassoulier.repomix-runner), поддерживаемого сообществом.

Возможности:
- Упаковка любой папки несколькими кликами
- Выбор между режимом файла или контента для копирования
- Автоматическая очистка выходных файлов
- Работает с repomix.config.json

Установите из [VSCode Marketplace](https://marketplace.visualstudio.com/items?itemName=DorianMassoulier.repomix-runner).

Настольное приложение и другие инструменты от сообщества собраны на странице [Проекты сообщества](/ru/guide/community-projects).

## Расширение для браузера

Получите мгновенный доступ к Repomix прямо с любой страницы репозитория GitHub! Наше расширение для Chrome добавляет удобную кнопку «Repomix» на страницы репозиториев GitHub.

![Repomix Browser Extension](/images/docs/browser-extension.png)

### Установка
- Расширение для Chrome: [Repomix - Chrome Web Store](https://chromewebstore.google.com/detail/repomix/fimfamikepjgchehkohedilpdigcpkoa)
- Дополнение для Firefox: [Repomix - Firefox Add-ons](https://addons.mozilla.org/firefox/addon/repomix/)

### Возможности
- Доступ к Repomix для любого репозитория GitHub одним кликом
- Скоро появятся новые функции!

## Системные требования

- Node.js: ≥ 22.18.0
- Git: Требуется только для [некоторых удалённых репозиториев](/ru/guide/remote-repository-processing#требования), а также для включения диффов или логов и сортировки файлов по частоте изменений в локальном репозитории

## Проверка

После установки убедитесь, что Repomix работает:

```bash
repomix --version
repomix --help
```

## Связанные ресурсы

- [Базовое использование](/ru/guide/usage) - Узнайте, как использовать Repomix
- [Конфигурация](/ru/guide/configuration) - Настройте Repomix под свои нужды
- [Параметры командной строки](/ru/guide/command-line-options) - Полная справка по CLI
