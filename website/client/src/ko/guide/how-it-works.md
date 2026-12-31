---
title: "Repomix의 작동 방식"
description: "명령을 실행한 뒤 출력 파일이 만들어지기까지 Repomix가 코드를 어떻게 처리하는지 설명합니다. 파일 선택, 비밀 정보 검사, 압축, 토큰 계산, 분할까지 순서대로 다룹니다."
---

# Repomix의 작동 방식

Repomix는 프로젝트에서 텍스트 파일을 찾아 불필요한 것을 제외하고, 원하면 나머지를 줄인 다음 모두 하나의 파일에 씁니다. 읽어 온 내용의 사본으로 작업하므로 원본 파일은 바뀌지 않습니다.

로컬 폴더를 패키징할 때는 모든 과정이 내 컴퓨터에서 이루어집니다. Repomix 자체는 코드를 외부로 보내거나 AI 모델을 호출하지 않습니다.

## 처리 단계

1. **[설정 불러오기](#load-settings)**: 기본값, 설정 파일, 명령줄 옵션을 합칩니다.
2. **[파일 찾기](#find-files)**: 무시 규칙을 적용합니다.
3. **[파일 읽기](#read-files)**: 바이너리 파일과 매우 큰 파일의 내용은 제외합니다.
4. **[비밀 정보 검사](#check-secrets)**: 비밀 정보가 발견된 파일의 내용은 제외합니다.
5. **[내용 가공](#process-contents)**: 주석 제거나 코드 압축 등을 합니다.
6. **[출력 쓰기](#write-output)**: 하나의 파일로 쓰고, 분할을 지정하면 여러 파일로 나눕니다.
7. **[토큰 수 계산](#count-tokens)**: 결과 요약을 표시합니다.

일부 단계는 겹쳐서 진행됩니다. 예를 들어 토큰 계산은 출력을 쓰는 동안 시작되고, 합계는 그 뒤에 나옵니다.

## 예시

이 작은 프로젝트에는 경우별로 파일이 하나씩 있습니다.

```text
shop/
├── .gitignore            "debug.log"라는 줄이 있음
├── README.md
├── debug.log
├── assets/logo.png
├── config/deploy.pem     개인 키가 들어 있음
├── node_modules/
└── src/
    ├── cart.ts
    └── item.ts
```

`src/cart.ts`의 내용은 다음과 같습니다.

```typescript
import { Item } from './item';

// 가격 단위는 센트
export function total(items: Item[]): number {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.quantity;
  }
  return sum;
}
```

코드를 줄이는 옵션 두 개를 붙여 `shop` 폴더에서 Repomix를 실행합니다.

```bash
repomix --remove-comments --compress
```

다음은 맨 위의 요약을 뺀 `repomix-output.xml`입니다.

```xml
<directory_structure>
assets/
  logo.png
config/
  deploy.pem
src/
  cart.ts
  item.ts
.gitignore
README.md
</directory_structure>

<files>
This section contains the contents of the repository's files.

<file path="src/cart.ts">
import { Item } from './item';
⋮----
export function total(items: Item[]): number
</file>

<file path="src/item.ts">
export interface Item {
  name: string;
  price: number;
  quantity: number;
}
</file>

<file path=".gitignore">
debug.log
</file>

<file path="README.md">
# Shop

A small cart example.
</file>

</files>
```

| 파일 | 처리 결과 | 단계 |
|---|---|---|
| `node_modules/`, `debug.log` | 무시되어 어디에도 나오지 않음 | 2 |
| `assets/logo.png` | 바이너리 파일이라 경로만 표시됨 | 3 |
| `config/deploy.pem` | 개인 키가 들어 있어 내용이 제외됨 | 4 |
| `src/cart.ts` | 주석과 함수 본문이 생략됨 | 5 |
| `src/item.ts` | 압축해도 타입은 남으므로 그대로임 | 5 |

두 옵션이 없으면 `src/cart.ts`도 전체 내용이 출력됩니다.

## 단계별 설명

### 1. 설정 불러오기 {#load-settings}

Repomix는 기본값에서 시작해 설정 파일을 적용하고, 그다음 명령줄 옵션을 적용합니다. 설정 파일은 현재 디렉터리에 있는 것을 쓰고, 없으면 전역 설정 파일을 씁니다. 설정 파일과 명령줄에서 같은 항목을 지정하면 명령줄 옵션이 우선합니다. `--include`와 `--ignore`의 패턴은 설정 파일의 패턴에 추가됩니다.

[설정](/ko/guide/configuration)과 [명령줄 옵션](/ko/guide/command-line-options)을 참고하세요.

### 2. 파일 찾기 {#find-files}

Repomix는 폴더를 살펴봅니다. `--include`나 설정 파일로 포함 패턴을 지정하면 그중 하나와 일치하는 파일만 대상이 됩니다. 그런 다음 아래 항목에 해당하는 것을 모두 제외합니다.

- `node_modules`, 잠금 파일 등이 들어 있는 기본 제외 목록
- `.gitignore`, `.ignore`, `.repomixignore`
- 직접 지정한 무시 패턴

무시 규칙은 포함 패턴과 일치하는 파일에도 적용됩니다. Git에 커밋하지 않은 파일도 패키징됩니다. Repomix 자신의 출력 파일도 제외됩니다. 단, `--include-diffs`를 사용하면 제외한 파일의 변경 사항도 diff에 포함될 수 있습니다.

[포함 패턴](/ko/guide/configuration#포함-패턴)과 [무시 패턴](/ko/guide/configuration#무시-패턴)을 참고하세요.

### 3. 파일 읽기 {#read-files}

다음 파일의 내용은 출력에 넣지 않습니다.

- 이미지, 아카이브 같은 바이너리 파일
- 50MB를 넘는 파일(한도는 `input.maxFileSize`로 변경 가능)
- 텍스트로 디코딩할 수 없는 파일

로컬 폴더라면 이런 파일의 경로는 디렉터리 구조에 남습니다.

설정 파일에 [파일 프로세서](/ko/guide/configuration#파일-프로세서)를 지정했다면, 이 시점에 직접 지정한 명령이 일치하는 파일을 변환합니다. 비밀 정보 검사보다 먼저 실행됩니다. `--include-diffs`나 `--include-logs`를 사용하면 Git에서 변경 사항이나 커밋 기록도 읽습니다.

[바이너리 파일 처리](/ko/guide/configuration#바이너리-파일-처리)를 참고하세요.

### 4. 비밀 정보 검사 {#check-secrets}

Repomix는 [Secretlint](https://github.com/secretlint/secretlint)로 API 키, 액세스 토큰, 개인 키 같은 비밀 정보를 찾습니다. 발견되면 해당 파일의 내용을 제외하고 터미널에 파일 이름을 표시합니다. Git diff와 로그는 경고만 표시하고 출력에 그대로 둡니다.

이 검사는 기본적으로 켜져 있습니다. 그래도 출력을 공유하기 전에 직접 확인하세요.

[보안](/ko/guide/security)을 참고하세요.

### 5. 내용 가공 {#process-contents}

기본적으로 Repomix는 각 파일의 텍스트를 그대로 두고 앞뒤 공백만 제거합니다. 아래 옵션을 지정하면 다음 순서로 파일 내용을 추가로 가공합니다.

1. `--remove-comments`: 지원하는 언어에서 [주석을 제거](/ko/guide/comment-removal)합니다.
2. `--compress`: Tree-sitter로 코드를 분석해 구조를 남기고 함수 본문을 대부분 생략합니다. 코드의 토큰 수를 최대 70% 줄일 수 있습니다. 지원하지 않는 언어의 파일은 압축되지 않습니다. [코드 압축](/ko/guide/code-compress)을 참고하세요.
3. `--truncate-base64`: 긴 Base64 데이터를 줄입니다.
4. `--remove-empty-lines`: 빈 줄을 제거합니다.
5. `--output-show-line-numbers`: 줄 번호를 붙입니다. 압축하도록 지정한 파일에는 붙지 않습니다.

일부 폴더만 압축하거나, 내용 없이 폴더의 파일 목록만 넣으려면 [파일별 포함 수준](/ko/guide/configuration#파일별-포함-수준)을 사용하세요.

### 6. 출력 쓰기 {#write-output}

출력에는 짧은 요약, 디렉터리 구조, 그리고 각 파일의 내용이 경로와 함께 차례로 들어갑니다. Git diff와 로그를 요청했다면 파일 뒤에 나옵니다. Git 기록을 사용할 수 있으면 자주 바뀌는 파일일수록 뒤쪽에 놓입니다.

기본 형식은 XML이며 `repomix-output.xml`에 저장됩니다. 다른 [출력 형식](/ko/guide/output)을 고르거나, `--stdout`으로 터미널에 출력하거나, `--copy`로 결과를 클립보드에도 복사할 수 있습니다.

`--split-output 1mb`를 지정하면 각각 그 크기를 넘지 않는 번호 붙은 파일로 나뉩니다. 가능하면 폴더 단위로 묶고, 파일 하나를 중간에서 자르지는 않습니다. 파일 하나만으로도 지정한 크기를 초과하면 Repomix는 오류를 내고 중단합니다. 각 부분에는 자체 요약이 있고, 그 부분에 든 파일만 표시됩니다. [출력을 여러 파일로 분할](/ko/guide/usage#출력을-여러-파일로-분할)을 참고하세요.

### 7. 토큰 수 계산 {#count-tokens}

토큰 수는 내 컴퓨터에서 계산하며, 기본적으로 OpenAI 인코딩 `o200k_base`를 사용합니다. Claude나 Gemini 같은 다른 모델에서는 추정치입니다. 합계에는 요약과 디렉터리 구조를 포함한 출력 전체가 들어갑니다.

`--token-budget`은 출력을 쓴 뒤에 확인합니다. 합계가 한도를 넘으면 명령은 오류로 끝나지만 출력 파일은 남습니다.

[토큰 수 최적화](/ko/guide/usage#토큰-수-최적화)와 [파일이 너무 클 때 해결 방법](/ko/guide/faq#생성된-파일이-너무-큽니다-어떻게-해야-하나요)을 참고하세요.

## 원격 저장소일 때 다른 점

`--remote`를 사용하면 Repomix는 먼저 저장소를 내 컴퓨터의 임시 폴더로 내려받은 뒤, 거기서 같은 단계를 실행합니다. 다른 점은 다음과 같습니다.

- **네트워크**: GitHub에서는 가능하면 아카이브를 내려받고, 그렇지 않으면 Git으로 저장소를 클론합니다. 그 이후 단계는 내 컴퓨터에서 실행됩니다.
- **설정**: 저장소에 들어 있는 `repomix.config.*`는 [신뢰하겠다고 지정](/ko/guide/security#remote-repository-config-trust)하지 않으면 불러오지 않습니다. 명령줄 옵션은 그대로 적용되며, 내 전역 설정은 저장소의 설정을 불러오지 않을 때만 사용됩니다.
- **파일 프로세서**: [파일 프로세서](/ko/guide/configuration#파일-프로세서)는 내 전역 설정에 지정했더라도 저장소의 설정을 신뢰할 때만 실행됩니다.
- **Git 정보**: diff, 로그, 변경 빈도순 정렬은 사용할 수 없습니다.
- **바이너리 파일**: GitHub 아카이브에서는 `.png`처럼 바이너리 확장자를 가진 파일이 디렉터리 구조에서도 빠집니다.
- **출력**: 결과는 현재 디렉터리에 저장되고 임시 폴더는 삭제됩니다.

[GitHub 저장소를 하나의 텍스트 파일로 변환하기](/ko/guide/remote-repository-processing)를 참고하세요.

[repomix.com](https://repomix.com/ko/)은 다릅니다. 여기서는 패키징이 서버에서 이루어집니다. 파일을 어떻게 다루는지는 [개인정보 처리방침](/ko/guide/privacy)을 참고하세요.

## 관련 리소스

- [기본 사용법](/ko/guide/usage) - 자주 하는 작업별 명령
- [FAQ 및 문제 해결](/ko/guide/faq) - 파일이 빠지는 이유와 출력을 줄이는 방법
- [Repomix를 라이브러리로 사용하기](/ko/guide/development/using-repomix-as-a-library) - 내 코드에서 Repomix 실행하기
