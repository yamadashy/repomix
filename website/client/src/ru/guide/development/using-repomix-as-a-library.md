---
title: "Использование Repomix как библиотеки"
description: "Используйте Repomix как библиотеку Node.js для упаковки локальных директорий или удалённых репозиториев, доступа к основным API и интеграции AI-ready вывода кода в приложения."
---

# Использование Repomix как библиотеки

Помимо использования Repomix как CLI-инструмента, вы можете интегрировать его функциональность напрямую в ваши Node.js-приложения.

## Установка

Установите Repomix как зависимость в вашем проекте:

```bash
npm install repomix
```

## Базовое использование

Передайте в `runCli` массив путей к директориям для упаковки, рабочую директорию и параметры.

```typescript
import { runCli, type CliOptions } from 'repomix';

// Обработка текущей директории с пользовательскими опциями
async function packProject() {
  const options: CliOptions = {
    output: 'output.xml',
    style: 'xml',
    compress: true,
    quiet: true
  };

  const result = await runCli(['.'], process.cwd(), options);
  return result?.packResult;
}
```

В примере используется `?.`, потому что с такими параметрами, как `version: true`, функция `runCli` не возвращает значения.

`result.packResult` содержит информацию об обработанных файлах, включая:
- `totalFiles`: Количество обработанных файлов
- `totalCharacters`: Общее количество символов
- `totalTokens`: Общее количество токенов (полезно для ограничений контекста LLM)
- `fileCharCounts`: Количество символов по файлам
- `fileTokenCounts`: Количество токенов по файлам

Для локальных каталогов `runCli`, как и CLI, также загружает файл конфигурации: по умолчанию из рабочего каталога, а если его там нет, глобальный. О том, как файл сочетается с переданными опциями, см. в разделе [Конфигурация](/ru/guide/configuration).

## Обработка удалённых репозиториев

Чтобы скачать и упаковать удалённый репозиторий, укажите его URL в параметре `remote`.

```typescript
import { runCli, type CliOptions } from 'repomix';

// Скачать и обработать репозиторий с GitHub
async function processRemoteRepo(repoUrl: string) {
  const options: CliOptions = {
    remote: repoUrl,
    output: 'output.xml',
    compress: true
  };

  return await runCli(['.'], process.cwd(), options);
}
```

> [!NOTE]
> В целях безопасности конфигурационные файлы удалённых репозиториев по умолчанию не загружаются. Чтобы доверять конфигурации удалённого репозитория, добавьте `remoteTrustConfig: true` в параметры или задайте переменную окружения `REPOMIX_REMOTE_TRUST_CONFIG=true`.

## Использование базовых компонентов

Для большего контроля вы можете использовать низкоуровневые API Repomix напрямую:

```typescript
import { mergeConfigs, searchFiles, collectFiles, processFiles, TokenCounter } from 'repomix';

async function analyzeFiles(directory: string) {
  // Найти и собрать файлы
  const config = mergeConfigs(directory, {}, {});
  const { filePaths } = await searchFiles(directory, config);
  const { rawFiles } = await collectFiles(filePaths, directory, config);
  const processedFiles = await processFiles(rawFiles, config, () => {});

  // Подсчитать токены
  const tokenCounter = new TokenCounter('o200k_base');
  await tokenCounter.init();

  // Вернуть результаты анализа
  return processedFiles.map(file => ({
    path: file.path,
    tokens: tokenCounter.countTokens(file.content)
  }));
}
```

## Бандлинг

При бандлинге repomix с помощью инструментов вроде Rolldown или esbuild, некоторые зависимости должны оставаться внешними, и WASM-файлы необходимо скопировать:

**Внешние зависимости (не могут быть забандлены):**
- `tinypool` - Запускает рабочие потоки, используя пути к файлам

**WASM-файлы для копирования:**
- `web-tree-sitter.wasm` → В ту же директорию, что и забандленный JS (требуется для функции сжатия кода)
- Языковые файлы Tree-sitter → Директория, указанная переменной окружения `REPOMIX_WASM_DIR`

Рабочий пример можно посмотреть в [website/server/scripts/bundle.mjs](https://github.com/yamadashy/repomix/blob/main/website/server/scripts/bundle.mjs).

## Реальный пример

Сайт Repomix ([repomix.com](https://repomix.com)) использует Repomix как библиотеку для обработки удалённых репозиториев. Вы можете увидеть реализацию в [website/server/src/domains/pack/remoteRepo.ts](https://github.com/yamadashy/repomix/blob/main/website/server/src/domains/pack/remoteRepo.ts).
