---
title: 설정
description: "JSON, JSONC, JSON5, JavaScript, TypeScript 파일로 출력 형식, 포함 및 무시 패턴, 고급 옵션을 포함한 Repomix 설정 방법을 설명합니다."
---

# 설정

Repomix는 설정 파일 또는 명령줄 옵션을 사용하여 설정할 수 있습니다. 설정 파일을 사용하면 코드베이스의 처리 및 출력 방식을 사용자 정의할 수 있습니다.

## 설정 파일 형식

Repomix는 유연성과 사용 편의성을 위해 여러 설정 파일 형식을 지원합니다.

Repomix는 다음 우선순위 순서로 설정 파일을 자동으로 검색합니다:

1. **TypeScript** (`repomix.config.ts`, `repomix.config.mts`, `repomix.config.cts`)
2. **JavaScript/ES Module** (`repomix.config.js`, `repomix.config.mjs`, `repomix.config.cjs`)
3. **JSON** (`repomix.config.json5`, `repomix.config.jsonc`, `repomix.config.json`)

### JSON 설정

프로젝트 디렉토리에 설정 파일을 생성합니다:
```bash
repomix --init
```

이렇게 하면 기본 설정이 포함된 `repomix.config.json` 파일이 생성됩니다. 로컬 설정이 없을 때 대체로 사용될 전역 설정 파일을 생성할 수도 있습니다:

```bash
repomix --init --global
```

### TypeScript 설정

TypeScript 설정 파일은 완전한 타입 검사 및 IDE 지원으로 최고의 개발자 경험을 제공합니다.

**설치:**

`defineConfig`와 함께 TypeScript 또는 JavaScript 설정을 사용하려면 Repomix를 dev dependency로 설치해야 합니다:

```bash
npm install -D repomix
```

**예제:**

```typescript
// repomix.config.ts
import { defineConfig } from 'repomix';

export default defineConfig({
  output: {
    filePath: 'output.xml',
    style: 'xml',
    removeComments: true,
  },
  ignore: {
    customPatterns: ['**/node_modules/**', '**/dist/**'],
  },
});
```

**장점:**
- ✅ IDE에서 완전한 TypeScript 타입 검사
- ✅ 탁월한 IDE 자동 완성 및 IntelliSense
- ✅ 동적 값 사용 가능 (타임스탬프, 환경 변수 등)

**동적 값 예제:**

```typescript
// repomix.config.ts
import { defineConfig } from 'repomix';

// 타임스탬프 기반 파일명 생성
const timestamp = new Date().toISOString().slice(0, 19).replace(/[:.]/g, '-');

export default defineConfig({
  output: {
    filePath: `output-${timestamp}.xml`,
    style: 'xml',
  },
});
```

### JavaScript 설정

JavaScript 설정 파일은 TypeScript와 동일하게 작동하며 `defineConfig` 및 동적 값을 지원합니다.

## 설정 옵션

| 옵션                             | 설명                                                                                                                         | 기본값                 |
|----------------------------------|------------------------------------------------------------------------------------------------------------------------------|------------------------|
| `input.maxFileSize`              | 처리할 최대 파일 크기(바이트). 이 크기를 초과하는 파일은 건너뜁니다. 큰 바이너리 파일이나 데이터 파일을 제외하는 데 유용합니다 | `52428800`            |
| `input.processors`               | 매칭되는 파일을 패키징하기 전에 외부 명령을 실행하여 변환하는 `{ pattern, command, timeout?, onError? }` 항목의 순서가 있는 배열입니다(예: JSON→TOON). 처음으로 일치하는 glob이 우선합니다. 임의의 명령을 실행하므로 로컬 CLI 실행(및 `--remote-trust-config`를 사용하는 원격 저장소)에서만 실행됩니다. [파일 프로세서](#파일-프로세서)를 참조하세요 | 미설정                 |
| `output.filePath`                | 출력 파일 이름. XML, Markdown, 일반 텍스트 형식을 지원합니다                                                                | `"repomix-output.xml"` |
| `output.style`                   | 출력 스타일(`xml`, `markdown`, `json`, `plain`). 각 형식은 다른 AI 도구에 대해 서로 다른 장점이 있습니다                          | `"xml"`                |
| `output.filePathStyle`           | 출력에 파일 경로를 표시하는 방식 (`target-relative`는 각 대상 루트에 대한 상대 경로를 유지하고, `cwd-relative`는 현재 작업 디렉토리에 대한 상대 경로를 유지합니다) | `"target-relative"`    |
| `output.parsableStyle`           | 선택한 스타일 스키마에 따라 출력을 이스케이프할지 여부. 더 나은 구문 분석이 가능하지만 토큰 수가 증가할 수 있습니다      | `false`                |
| `output.compress`                | Tree-sitter를 사용하여 구조를 유지하면서 토큰 수를 줄이기 위해 지능적인 코드 추출을 수행할지 여부                         | `false`                |
| `output.patterns`                | 파일별 포함 수준. `{ pattern, compress?, directoryStructureOnly? }` 항목의 순서가 있는 배열이며, 처음으로 일치하는 glob이 우선하여 해당 파일에 대한 전역 `output.compress`를 덮어씁니다. [파일별 포함 수준](#파일별-포함-수준)을 참조하세요 | 미설정                 |
| `output.headerText`              | 파일 헤더에 포함할 사용자 정의 텍스트. AI 도구에 컨텍스트나 지침을 제공하는 데 유용합니다                                | 미설정 |
| `output.instructionFilePath`     | AI 처리를 위한 상세한 사용자 정의 지침이 포함된 파일 경로                                                                  | 미설정 |
| `output.fileSummary`             | 출력 시작 부분에 파일 수, 크기 및 기타 메트릭을 보여주는 요약 섹션을 포함할지 여부                                        | `true`                 |
| `output.directoryStructure`      | 출력에 디렉토리 구조를 포함할지 여부. AI가 프로젝트 구성을 이해하는 데 도움이 됩니다                                     | `true`                 |
| `output.files`                   | 출력에 파일 내용을 포함할지 여부. false로 설정하면 구조와 메타데이터만 포함됩니다                                         | `true`                 |
| `output.removeComments`          | 지원되는 파일 유형에서 주석을 제거할지 여부. 노이즈와 토큰 수를 줄일 수 있습니다                                         | `false`                |
| `output.removeEmptyLines`        | 출력에서 빈 줄을 제거하여 토큰 수를 줄일지 여부                                                                            | `false`                |
| `output.showLineNumbers`         | 각 줄에 줄 번호를 추가할지 여부. 코드의 특정 부분을 참조하는 데 도움이 됩니다                                            | `false`                |
| `output.truncateBase64`          | 토큰 수를 줄이기 위해 긴 base64 데이터 문자열(예: 이미지)을 자를지 여부                                                  | `false`                |
| `output.copyToClipboard`         | 파일 저장 외에도 출력을 시스템 클립보드에 복사할지 여부                                                                    | `false`                |
| `output.splitOutput`             | 파트당 최대 크기로 출력을 여러 번호가 매겨진 파일로 분할합니다 (예: ~1MB의 경우 `1000000`). CLI는 `500kb` 또는 `2mb`와 같이 읽기 쉬운 크기를 허용합니다. 각 파일이 제한 이하로 유지되고 단일 소스 파일이 파트 간에 분할되는 것을 방지합니다 | 미설정 |
| `output.tokenCountTree`          | `true`로 설정하면 토큰 수가 표시된 트리를 볼 수 있습니다. 최소 토큰 수는 숫자 또는 숫자로만 된 문자열로 지정할 수 있습니다. | `false`                |
| `output.tokenBudget`             | 토큰 한도를 초과하면 Repomix가 출력을 기록한 뒤 0이 아닌 종료 코드로 종료됩니다. `--watch`를 사용하면 오류를 표시하고 감시를 계속합니다. | 미설정 |
| `output.topFilesLength`          | 요약에 표시할 상위 파일 수. 0으로 설정하면 요약이 표시되지 않습니다                                                        | `5`                    |
| `output.includeEmptyDirectories` | 저장소 구조에 빈 디렉토리를 포함할지 여부                                                                                  | `false`                |
| `output.includeFullDirectoryStructure` | `include` 패턴 사용 시, 포함된 파일만 처리하면서 완전한 디렉토리 트리(무시 패턴 준수)를 표시할지 여부. AI 분석을 위한 전체 저장소 컨텍스트 제공 | `false`                |
| `output.git.sortByChanges`       | Git 변경 횟수로 파일을 정렬할지 여부. 변경이 많은 파일이 하단에 표시됩니다                                               | `true`                 |
| `output.git.sortByChangesMaxCommits` | Git 변경을 분석할 때 분석할 최대 커밋 수. 성능을 위해 이력 깊이를 제한합니다                                         | `100`                  |
| `output.git.includeDiffs`        | 처음 지정한 디렉터리가 속한 저장소의 변경 사항을 스테이징 여부에 따라 나누어 표시합니다. Git diff에는 `--include`나 `--ignore`로 제외한 파일의 변경 사항도 포함될 수 있습니다. | `false`                |
| `output.git.includeLogs`         | 출력에 Git 로그를 포함할지 여부. 커밋 히스토리의 날짜, 메시지, 파일 경로를 표시합니다                                   | `false`                |
| `output.git.includeLogsCount`    | 포함할 Git 로그 커밋 수. 개발 패턴을 이해하기 위한 히스토리 깊이를 제한합니다                                          | `50`                   |
| `include`                        | 포함할 파일 패턴([glob 패턴](https://github.com/mrmlnc/fast-glob?tab=readme-ov-file#pattern-syntax) 사용)                 | `[]`                   |
| `ignore.useGitignore`            | 프로젝트의 `.gitignore` 파일의 패턴을 사용할지 여부                                                                        | `true`                 |
| `ignore.useDotIgnore`            | 프로젝트의 `.ignore` 파일의 패턴을 사용할지 여부                                                                          | `true`                 |
| `ignore.useDefaultPatterns`      | 기본 무시 패턴(node_modules, .git 등)을 사용할지 여부                                                                     | `true`                 |
| `ignore.customPatterns`          | 추가 무시 패턴([`.gitignore` 패턴](https://git-scm.com/docs/gitignore#_pattern_format) 사용)                   | `[]`                   |
| `security.enableSecurityCheck`   | Secretlint를 사용하여 민감한 정보를 감지하는 보안 검사를 수행할지 여부                                                    | `true`                 |
| `tokenCount.encoding`            | OpenAI 호환 토큰 카운트 인코딩 (GPT-4o는 `o200k_base`, GPT-4/3.5는 `cl100k_base`). [gpt-tokenizer](https://github.com/niieani/gpt-tokenizer) 사용. | `"o200k_base"`         |

설정 파일은 [JSON5](https://json5.org/) 구문을 지원하며, 다음을 허용합니다:
- 주석(한 줄 및 여러 줄)
- 객체와 배열의 후행 쉼표
- 따옴표 없는 속성 이름
- 더 유연한 문자열 구문

## 스키마 유효성 검사

`$schema` 속성을 추가하여 설정 파일에 대한 스키마 유효성 검사를 활성화할 수 있습니다:

```json
{
  "$schema": "https://repomix.com/schemas/latest/schema.json",
  "output": {
    "filePath": "repomix-output.md",
    "style": "markdown"
  }
}
```

이렇게 하면 JSON 스키마를 지원하는 편집기에서 자동 완성 및 유효성 검사 기능을 제공합니다.

## 설정 파일 예시

다음은 전체 설정 파일(`repomix.config.json`)의 예시입니다:

```json
{
  "$schema": "https://repomix.com/schemas/latest/schema.json",
  "input": {
    "maxFileSize": 52428800,
    // "processors": [
    //   { "pattern": "**/*.json", "command": "npx @toon-format/cli {file}" }
    // ]
  },
  "output": {
    "filePath": "repomix-output.xml",
    "style": "xml",
    "filePathStyle": "target-relative",
    "parsableStyle": false,
    "compress": false,
    "headerText": "패키지된 파일의 사용자 정의 헤더 정보",
    "fileSummary": true,
    "directoryStructure": true,
    "files": true,
    "removeComments": false,
    "removeEmptyLines": false,
    "topFilesLength": 5,
    "showLineNumbers": false,
    // "patterns": [
    //   { "pattern": "docs/**/*", "compress": true },
    //   { "pattern": "website/**/*", "directoryStructureOnly": true }
    // ],
    "truncateBase64": false,
    "copyToClipboard": false,
    "includeEmptyDirectories": false,
    "git": {
      "sortByChanges": true,
      "sortByChangesMaxCommits": 100,
      "includeDiffs": false,
      "includeLogs": false,
      "includeLogsCount": 50
    }
  },
  "include": ["**/*"],
  "ignore": {
    "useGitignore": true,
    "useDefaultPatterns": true,
    // 패턴은 .repomixignore에서도 지정할 수 있습니다
    "customPatterns": [
      "additional-folder",
      "**/*.log"
    ],
  },
  "security": {
    "enableSecurityCheck": true
  },
  "tokenCount": {
    "encoding": "o200k_base"
  }
}
```

## 설정 파일 위치

Repomix는 다음 순서로 설정 파일을 찾습니다:
1. 현재 디렉토리의 로컬 설정 파일 (우선순위: TS > JS > JSON)
   - TypeScript: `repomix.config.ts`, `repomix.config.mts`, `repomix.config.cts`
   - JavaScript: `repomix.config.js`, `repomix.config.mjs`, `repomix.config.cjs`
   - JSON: `repomix.config.json5`, `repomix.config.jsonc`, `repomix.config.json`
2. 전역 설정 파일 (우선순위: TS > JS > JSON)
   - Windows:
     - TypeScript: `%LOCALAPPDATA%\Repomix\repomix.config.ts`, `.mts`, `.cts`
     - JavaScript: `%LOCALAPPDATA%\Repomix\repomix.config.js`, `.mjs`, `.cjs`
     - JSON: `%LOCALAPPDATA%\Repomix\repomix.config.json5`, `.jsonc`, `.json`
   - macOS/Linux:
     - TypeScript: `~/.config/repomix/repomix.config.ts`, `.mts`, `.cts`
     - JavaScript: `~/.config/repomix/repomix.config.js`, `.mjs`, `.cjs`
     - JSON: `~/.config/repomix/repomix.config.json5`, `.jsonc`, `.json`

같은 설정을 양쪽에 지정하면 CLI 값이 설정 파일의 값보다 우선합니다. `--include`와 `--ignore`로 지정한 패턴은 설정 파일의 패턴에 추가됩니다. [Node.js에서 `runCli`를 호출](/ko/guide/development/using-repomix-as-a-library)할 때 전달하는 옵션에도 같은 규칙이 적용되지만, 일부 불리언 옵션은 설정을 끄기만 하거나 켜기만 할 수 있습니다. 예를 들어 설정 파일에 `output.files: false`가 있으면 `files: true`를 전달해도 다시 켜지지 않습니다.

## 포함 패턴

Repomix는 [glob 패턴](https://github.com/mrmlnc/fast-glob?tab=readme-ov-file#pattern-syntax)을 사용하여 포함할 파일을 지정할 수 있습니다. 이를 통해 더욱 유연하고 강력한 파일 선택이 가능합니다:

- `**/*.js`를 사용하여 모든 디렉토리의 모든 JavaScript 파일 포함
- `src/**/*`를 사용하여 `src` 디렉토리와 하위 디렉토리 내의 모든 파일 포함
- `["src/**/*.js", "**/*.md"]`와 같이 여러 패턴을 결합하여 `src`의 JavaScript 파일과 모든 Markdown 파일 포함

설정 파일에서 포함 패턴을 지정할 수 있습니다:

```json
{
  "include": ["src/**/*", "tests/**/*.test.js"]
}
```

이번 실행에만 패턴을 추가하려면 `--include`를 사용하세요.

## 무시 패턴

Repomix는 패키징 프로세스 중에 특정 파일이나 디렉토리를 제외하기 위한 여러 방법을 제공합니다:

- **.gitignore**: 기본적으로 프로젝트의 `.gitignore` 파일과 `.git/info/exclude`에 나열된 패턴이 사용됩니다. 이 동작은 `ignore.useGitignore` 설정 또는 `--no-gitignore` CLI 옵션으로 제어할 수 있습니다.
- **.ignore**: 프로젝트 루트에 `.gitignore`와 동일한 형식의 `.ignore` 파일을 사용할 수 있습니다. 이 파일은 ripgrep 및 the silver searcher와 같은 도구에서도 사용되어 여러 무시 파일을 관리할 필요성을 줄입니다. 이 동작은 `ignore.useDotIgnore` 설정 또는 `--no-dot-ignore` CLI 옵션으로 제어할 수 있습니다.
- **기본 패턴**: Repomix에는 일반적으로 제외되는 파일 및 디렉토리의 기본 목록(예: node_modules, .git, 바이너리 파일)이 포함되어 있습니다. 이 기능은 `ignore.useDefaultPatterns` 설정 또는 `--no-default-patterns` CLI 옵션으로 제어할 수 있습니다. 자세한 내용은 [defaultIgnore.ts](https://github.com/yamadashy/repomix/blob/main/src/config/defaultIgnore.ts)를 참조하세요.
- **.repomixignore**: 프로젝트 루트에 `.repomixignore` 파일을 생성하여 Repomix 전용 무시 패턴을 정의할 수 있습니다. 이 파일은 `.gitignore`와 동일한 형식을 따릅니다.
- **사용자 정의 패턴**: Repomix는 `-i` 또는 `--ignore`로 지정한 패턴을 `ignore.customPatterns` 끝에 추가합니다.

**우선순위** (높은 순서에서 낮은 순서):

1. 사용자 정의 패턴(`ignore.customPatterns`)
2. 무시 파일(`.repomixignore`, `.ignore`, `.gitignore`, `.git/info/exclude`):
   - 중첩된 디렉터리에 있는 경우, 더 깊은 디렉터리의 파일이 더 높은 우선순위를 가집니다
   - 같은 디렉터리에 있는 경우, 이러한 파일들은 특정 순서 없이 병합됩니다
3. 기본 패턴(`ignore.useDefaultPatterns`가 true이고 `--no-default-patterns`가 사용되지 않은 경우)

사용자 정의 패턴은 패킹 대상 디렉터리의 루트에 있는 `.gitignore` 파일에 작성한 것처럼 [`.gitignore` 규칙](https://git-scm.com/docs/gitignore#_pattern_format)을 따릅니다:

- `README.md`에는 슬래시가 없으므로 모든 수준에서 일치합니다
- `/README.md`(또는 `./README.md`)는 루트에서만 일치합니다
- `*.md` 뒤에 `!README.md`를 쓰면 앞의 사용자 정의 패턴이 제외한 파일을 다시 포함합니다. 제외된 폴더 안의 파일이나 무시 파일 또는 기본 패턴이 제외한 파일은 다시 포함하지 않습니다
- `**/*.{png,jpg}`와 같은 중괄호도 사용할 수 있습니다

이 접근 방식을 통해 프로젝트의 필요에 따라 유연한 파일 제외 설정이 가능합니다. 보안에 민감한 파일과 대용량 바이너리 파일의 제외를 보장하면서 기밀 정보 유출을 방지하여 생성된 팩 파일의 크기를 최적화하는 데 도움이 됩니다.

**참고:** 바이너리 파일은 기본적으로 패킹된 출력에 포함되지 않지만, 로컬 폴더를 패킹할 때 해당 경로는 출력 파일의 "디렉토리 구조" 섹션에 나열됩니다. 이를 통해 팩 파일을 효율적이고 텍스트 기반으로 유지하면서 저장소 구조의 전체 개요를 제공합니다. 자세한 내용은 [바이너리 파일 처리](#바이너리-파일-처리)를 참조하세요.

`.repomixignore` 예시:
```text
# 캐시 디렉토리
.cache/
tmp/

# 빌드 출력
dist/
build/

# 로그
*.log
```

## 기본 무시 패턴

`ignore.useDefaultPatterns`가 true일 때 Repomix는 다음과 같은 일반적인 패턴을 자동으로 무시합니다:
```text
node_modules/**
.git/**
coverage/**
dist/**
```

전체 목록은 [defaultIgnore.ts](https://github.com/yamadashy/repomix/blob/main/src/config/defaultIgnore.ts)를 참조하세요.

## 바이너리 파일 처리

바이너리 파일(이미지, PDF, 컴파일된 바이너리, 아카이브 등)은 효율적인 텍스트 기반 출력을 유지하기 위해 특별하게 처리됩니다:

- **파일 내용**: 바이너리 파일은 파일을 텍스트 기반으로 유지하고 AI 처리에 효율적으로 만들기 위해 패킹된 출력에 **포함되지 않습니다**
- **디렉토리 구조**: 로컬 폴더를 패킹할 때 바이너리 파일 **경로는 나열되며** 디렉토리 구조 섹션에 표시되어 저장소의 완전한 개요를 제공합니다

이 접근 방식은 AI 소비에 최적화된 효율적인 텍스트 기반 출력을 유지하면서 로컬 폴더 구조의 완전한 보기를 얻을 수 있도록 보장합니다. `--remote`로 GitHub 저장소를 패킹할 때는 `.png`처럼 바이너리 확장자를 가진 파일이 보통 디렉토리 구조에 포함되지 않습니다.

**예시:**

로컬 폴더에 `logo.png`와 `app.jar`가 포함된 경우:
- 디렉토리 구조 섹션에 표시됩니다
- 해당 내용은 파일 섹션에 포함되지 않습니다

**디렉토리 구조 출력:**
```
assets/
  logo.png
libs/
  app.jar
src/
  index.ts
  utils.ts
```

이렇게 하면 AI 도구가 바이너리 내용을 처리하지 않고도 프로젝트 구조에 이러한 바이너리 파일이 존재함을 이해할 수 있습니다.

**참고:** `input.maxFileSize` 설정 옵션(기본값: 50MB)을 사용하여 최대 파일 크기 임계값을 제어할 수 있습니다. 이 제한보다 큰 파일은 완전히 건너뜁니다.

## 고급 기능

### 코드 압축

코드 압축 기능(`output.compress: true`로 활성화)은 [Tree-sitter](https://github.com/tree-sitter/tree-sitter)를 사용하여 구현 세부 사항을 제거하면서 필수 코드 구조를 지능적으로 추출합니다. 이는 중요한 구조 정보를 유지하면서 토큰 수를 줄이는 데 도움이 됩니다.

주요 이점:
- 토큰 수를 크게 줄임
- 클래스와 함수 시그니처 유지
- 임포트와 익스포트 유지
- 타입 정의와 인터페이스 유지
- 함수 본문과 구현 세부 사항 제거

자세한 정보와 예시는 [코드 압축 가이드](code-compress)를 참조하세요.

### 파일별 포함 수준

`output.compress`는 모든 파일에 단일 수준을 적용하지만, `output.patterns`를 사용하면 설정 파일에서 **glob별로** 세부 수준을 제어할 수 있습니다. 각 항목은 glob으로 파일을 대상으로 지정하며([minimatch](https://github.com/isaacs/minimatch) 구문, 루트 기준 상대 경로: `README.md`는 루트에서만, `**/README.md`는 모든 수준에서 매칭됨), 일치하는 파일에 대해 전역 `output.compress` 설정을 덮어씁니다.

```json5
{
  "output": {
    "compress": false, // 전역 기본값이 catch-all 역할을 합니다
    "patterns": [
      { "pattern": "docs/**/*", "compress": true },
      { "pattern": "website/**/*", "directoryStructureOnly": true }
    ]
  }
}
```

각 파일은 다음 세 가지 수준 중 하나로 결정됩니다:

- **전체 내용**(기본값): 파일의 전체 내용이 포함됩니다.
- **압축**(`compress: true`): `output.compress`와 동일한 Tree-sitter 파이프라인을 통해 내용이 처리됩니다.
- **디렉토리 구조만**(`directoryStructureOnly: true`): 파일이 디렉토리 구조에 나열되지만, 해당 내용 블록은 출력에서 완전히 생략됩니다.

규칙:

- 패턴은 배열 순서대로 평가되며, 주어진 파일에 대해 **처음으로 일치하는 패턴이 우선합니다**.
- 일치한 패턴의 플래그는 전역 `output.compress` 설정을 덮어씁니다. 플래그를 설정하지 않고 일치하는 패턴은 해당 파일에 대해 **전체 내용**을 강제하며, 이는 전역 `compress`에서 특정 파일을 화이트리스트로 제외하는 데 유용합니다.
- 동일한 패턴에 `directoryStructureOnly`와 `compress`가 모두 설정된 경우 `directoryStructureOnly`가 우선합니다.
- 일치하는 패턴이 없으면 전역 동작이 적용됩니다(전체 내용, 또는 `output.compress`가 `true`인 경우 압축).

이 옵션은 설정 파일 전용이며, 동등한 CLI 플래그는 없습니다.

### 파일 프로세서

`input.processors`는 파일이 패키징되기 **전에** 외부 명령을 실행하여 파일 내용을 변환합니다. 각 항목은 glob으로 파일을 대상으로 지정하며([minimatch](https://github.com/isaacs/minimatch) 구문, 루트 기준 상대 경로: `README.md`는 루트에서만, `**/README.md`는 모든 수준에서 매칭됨), 일치하는 파일의 내용을 명령의 표준 출력으로 대체합니다. 이는 토큰 수를 줄이거나 형식을 변환하는 데 유용합니다. 예를 들어 JSON을 [TOON](https://github.com/toon-format/toon)으로 변환하거나, SVG를 압축하거나, 노트북을 일반 스크립트로 변환하는 경우입니다.

```json5
{
  "input": {
    "processors": [
      {
        "pattern": "**/*.json",
        "command": "npx @toon-format/cli {file}"
      }
    ]
  }
}
```

동작 방식:

- Repomix는 일치하는 각 파일의 내용을 임시 파일에 기록하고, 명령의 `{file}` 자리표시자(placeholder)를 해당 경로로 치환합니다(이 자리표시자는 **필수**입니다).
- 명령은 셸을 통해 실행되므로 파이프와 `npx` 같은 도구가 작동합니다. 표준 출력이 파일의 새 내용이 되며, 이후 다른 파일과 마찬가지로 나머지 파이프라인(보안 검사, 토큰 계산, 출력 생성)을 거칩니다.
- 패턴은 배열 순서대로 평가되며 **처음으로 일치하는 패턴이 우선합니다** — 파일은 최대 하나의 프로세서로만 변환됩니다(체이닝 없음).

프로세서별 옵션:

- `timeout`: 명령을 기다리는 최대 시간(밀리초). 기본값: `60000`(60초). `npx`는 캐시가 비어 있을 때 패키지를 다운로드하는 데 추가 시간이 필요할 수 있습니다.
- `onError`: 명령이 0이 아닌 상태로 종료되거나 시간이 초과될 때의 동작. `"fail"`(기본값)은 전체 패키징을 중단합니다; `"skip"`은 경고를 기록하고 파일의 원본 내용으로 대체합니다.

예제 명령(각각 적절한 `pattern`과 짝을 이루는 `command` 값입니다):

| 패턴 | `command` | 하는 일 |
| --- | --- | --- |
| `**/*.json` | `jq -c . {file}` | 공백을 제거하여 JSON을 압축 |
| `**/*.json` | `npx @toon-format/cli {file}` | JSON을 [TOON](https://github.com/toon-format/toon)(간결하고 토큰 효율적인 포맷)으로 변환 |
| `**/*.svg` | `npx svgo -i {file} -o -` | SVG 최소화 |
| `**/*.ipynb` | `jupyter nbconvert --to script --stdout {file}` | Jupyter 노트북을 일반 Python 스크립트로 변환 |

처음으로 일치하는 패턴이 우선하므로 파일당 하나의 프로세서만 적용하세요. 예를 들어 `**/*.json`에는 `jq`나 TOON 변환기 중 하나만 선택합니다. 명령은 변환된 내용을 표준 출력으로 써야 하며, 호출하는 도구는 `PATH`에서 사용할 수 있어야 합니다(`npx` 기반 명령은 최초 사용 시 도구를 다운로드합니다).

::: warning 보안
파일 프로세서는 설정 파일에서 **임의의 명령**을 실행하므로 엄격한 신뢰 모델을 따릅니다:

- **로컬 CLI 실행에서만** 동작하며, 이때 Repomix는 작업 디렉터리의 설정 파일을 사용자 본인의 것으로 간주합니다 — npm 스크립트나 Makefile과 동일한 신뢰 경계입니다. 마찬가지로, 다른 사람에게서 받은 저장소 안에서 `repomix`를 실행할 때 **`repomix.config.json`을 먼저 검토하지 않으면**, 해당 프로세서 명령이 사용자의 컴퓨터에서 실행됩니다. 신뢰할 수 없는 저장소를 패키징하기 전에 설정 파일을 먼저 검토하세요.
- 라이브러리 API(`pack()` / `runCli()`), MCP 서버, 호스팅되는 [repomix.com](https://repomix.com)에서는 **비활성화**되어 있어 이들 중 어느 것도 설정에서 명령을 실행할 수 없습니다.
- 원격 저장소(`--remote`)의 경우, 복제된 저장소의 설정 — 그리고 그 프로세서 — 은 `--remote-trust-config`를 명시적으로 전달한 경우에만 신뢰됩니다. 전달하지 않으면 원격 설정 자체가 로드되지 않습니다.

활성화된 프로세서는 시작 시 로그에 기록되므로, 낯선 설정에서 예상치 못한 프로세서가 있는지 확인할 수 있습니다. 명령은 시작 시와 오류 메시지에 그대로 출력되므로, 자격 증명은 명령에 직접 포함하지 말고 펼쳐지지 않은 채로 로그에 기록되는 환경 변수(예: `$TOKEN`)를 통해 참조하세요.
:::

참고:

- **형식을 변경하는** 프로세서를 같은 파일에서 `output.compress`, `output.removeComments`, 또는 `output.patterns`의 `compress`와 함께 사용하는 것은 권장하지 않습니다: 이러한 단계는 파일의 원래 확장자를 기준으로 처리 방식을 결정하므로, 변환된 내용에 대해 잘못된 언어 핸들러가 실행될 수 있습니다. 같은 이유로 Markdown 출력에서는 코드 펜스도 원래 확장자로 표시됩니다(예: JSON→TOON으로 변환된 파일은 `json`으로 펜스됩니다). 압축은 최선의 노력으로 동작하며, 파싱에 실패하면 조용히 변환된 내용으로 대체됩니다.
- `--watch`를 사용하면 일치하는 파일이 매번 다시 빌드될 때마다 재처리되며, 그때마다 명령이 다시 실행됩니다.
- 시간이 초과되면 Repomix는 명령의 셸을 종료합니다. 명령이 자체적으로 오래 실행되는 백그라운드 프로세스를 생성한 경우, 해당 프로세스는 계속 실행된 채로 남아 있을 수 있습니다.
- 프로세서는 텍스트 파일만 처리하며(바이너리 파일은 처리 전에 제외됨), 출력은 UTF-8로 읽습니다.

### Git 통합

`output.git` 설정은 강력한 Git 인식 기능을 제공합니다:

- `sortByChanges`: true로 설정하면 파일이 Git 변경 횟수(해당 파일을 수정한 커밋 수)로 정렬됩니다. 변경이 많은 파일이 출력 하단에 나타납니다. 이는 더 활발하게 개발되는 파일을 우선시하는 데 도움이 됩니다. 기본값: `true`
- `sortByChangesMaxCommits`: 파일 변경 횟수를 계산할 때 분석할 최대 커밋 수. 기본값: `100`
- `includeDiffs`: 처음 지정한 디렉터리가 속한 저장소의 변경 사항을 스테이징 여부에 따라 나누어 표시합니다. Git diff에는 `--include`나 `--ignore`로 제외한 파일의 변경 사항도 포함될 수 있습니다. 기본값: `false`
- `includeLogs`: true로 설정하면 Git 로그를 출력에 포함합니다. 커밋 히스토리의 날짜, 메시지, 파일 경로가 표시되어 AI가 어떤 파일들이 일반적으로 함께 변경되는지 이해할 수 있습니다. 기본값: `false`
- `includeLogsCount`: 포함할 Git 로그 커밋 수입니다. 개발 패턴 분석에 사용되는 히스토리 깊이를 제어합니다. 기본값: `50`

설정 예시:
```json
{
  "output": {
    "git": {
      "sortByChanges": true,
      "sortByChangesMaxCommits": 100,
      "includeDiffs": true,
      "includeLogs": true,
      "includeLogsCount": 30
    }
  }
}
```

### 보안 검사

`security.enableSecurityCheck`가 활성화되면 Repomix는 [Secretlint](https://github.com/secretlint/secretlint)를 사용하여 코드베이스를 출력에 포함하기 전에 민감한 정보를 감지합니다. 이는 다음과 같은 정보의 우발적 노출을 방지하는 데 도움이 됩니다:

- API 키
- 액세스 토큰
- 개인 키
- 비밀번호
- 기타 민감한 자격 증명

### 주석 제거

`output.removeComments`를 `true`로 설정하면 지원되는 파일 유형에서 주석이 제거되어 출력 크기를 줄이고 핵심 코드 내용에 집중할 수 있습니다. 이는 다음과 같은 경우에 특히 유용합니다:

- 많은 문서화가 된 코드 처리
- 토큰 수 줄이기 시도
- 코드 구조와 로직에 집중

지원되는 언어와 자세한 예시는 [주석 제거 가이드](comment-removal)를 참조하세요.

## 관련 리소스

- [명령행 옵션](/ko/guide/command-line-options) - 전체 CLI 레퍼런스
- [출력 형식](/ko/guide/output) - 각 출력 형식의 상세 정보
- [보안](/ko/guide/security) - Repomix의 민감한 정보 감지 방식
- [코드 압축](/ko/guide/code-compress) - Tree-sitter로 토큰 수 줄이기
- [GitHub 저장소 처리](/ko/guide/remote-repository-processing) - 원격 저장소 처리 옵션
