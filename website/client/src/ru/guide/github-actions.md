---
title: "Использование Repomix с GitHub Actions"
description: "Автоматизируйте Repomix в GitHub Actions для упаковки репозиториев под AI-анализ, CI-процессы, артефакты, ревью кода и сжатый вывод."
---

# Использование Repomix с GitHub Actions

Вы можете автоматизировать процесс упаковки вашей кодовой базы для анализа ИИ, интегрировав Repomix в рабочие процессы GitHub Actions. Это полезно для непрерывной интеграции (CI), код-ревью или подготовки репозитория для инструментов на основе LLM.

Про GitLab CI, другие системы CI и shell-скрипты читайте на странице [Скрипты и CI](/ru/guide/scripting-and-ci).

## Базовое использование

Добавьте следующий шаг в ваш workflow YAML для упаковки репозитория:

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    output: repomix-output.xml
```

## Использование различных форматов вывода

Вы можете указать различные форматы вывода с помощью параметра `style` (по умолчанию `xml`). Какой из них выбрать, описано на странице [Форматы вывода](/ru/guide/output).

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    output: repomix-output.md
    style: markdown
```

```yaml
- name: Pack repository with Repomix (JSON format)
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    output: repomix-output.json
    style: json
```

```yaml
- name: Pack repository with Repomix (Plain text format)
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    output: repomix-output.txt
    style: plain
```

## Упаковка нескольких директорий со сжатием

Вы можете указать несколько директорий, паттерны включения/исключения и включить умное сжатие:

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    directories: src tests
    include: "**/*.ts,**/*.md"
    ignore: "**/*.test.ts"
    output: repomix-output.xml
    compress: true
```

По умолчанию action сжимает код, поэтому [тела большинства функций не попадают в вывод](/ru/guide/code-compress). Чтобы отключить сжатие, укажите `compress: false` и убедитесь, что `output.compress` и `output.patterns` в вашем файле конфигурации не включают его снова.

## Загрузка вывода как артефакта

Чтобы сделать упакованный файл доступным для последующих шагов workflow или для скачивания, загрузите его как артефакт:

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    directories: src
    output: repomix-output.xml
    compress: true

- name: Upload Repomix output
  uses: actions/upload-artifact@v7
  with:
    name: repomix-output
    path: repomix-output.xml
```

Repomix не включает в вывод файлы, в которых [проверка безопасности](/ru/guide/security) нашла секрет, но просмотрите вывод, прежде чем делиться артефактом.

## Входные параметры Action

| Имя               | Описание                                    | По умолчанию      |
|-------------------|---------------------------------------------|-------------------|
| `directories`     | Список директорий для упаковки через пробел | `.`               |
| `include`         | Glob-паттерны для включения через запятую   | `""`             |
| `ignore`          | Паттерны `.gitignore` для игнорирования через запятую | `""`             |
| `output`          | Путь к выходному файлу                      | `repomix-output.xml`     |
| `compress`        | Включить умное сжатие                       | `true`            |
| `style`           | Стиль вывода (xml, markdown, json, plain)   | `xml`             |
| `additional-args` | Дополнительные CLI-аргументы для repomix    | `""`             |
| `repomix-version` | Версия npm-пакета для установки             | `latest`          |
| `node-version`    | Версия Node.js для использования            | `26`              |

## Выходные параметры Action

| Имя           | Описание                           |
|---------------|------------------------------------|
| `output_file` | Путь к сгенерированному выходному файлу |

## Пример: Полный Workflow

Вот полный пример workflow GitHub Actions с использованием Repomix:

```yaml
name: Pack repository with Repomix

on:
  workflow_dispatch:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  pack-repo:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v7

      - name: Pack repository with Repomix
        uses: yamadashy/repomix/.github/actions/repomix@main
        with:
          output: repomix-output.xml

      - name: Upload Repomix output
        uses: actions/upload-artifact@v7
        with:
          name: repomix-output.xml
          path: repomix-output.xml
          retention-days: 30
```

Смотрите [полный пример workflow](https://github.com/yamadashy/repomix/blob/main/.github/workflows/pack-repository.yml).
