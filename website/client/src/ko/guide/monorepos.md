---
title: 모노레포와 대규모 저장소
description: "Repomix로 모노레포의 패키지 하나만 패킹하는 방법과 의존하는 내부 패키지 추가, 설정 파일과 무시 파일 구성, 토큰 절감, CI 실행 방법을 설명합니다."
---

# 모노레포와 대규모 저장소

모노레포 루트에서 Repomix를 실행하고 `--include`로 패키지를 선택합니다.

```bash
repomix --include "packages/client/**"
```

이 페이지의 예시는 pnpm 워크스페이스인 [tRPC](https://github.com/trpc/trpc)의 폴더 이름을 사용합니다. 자신의 저장소에 맞게 바꾸세요.

## 패키지 하나만 패킹하기

`--include-full-directory-structure`를 추가하면 패키지가 저장소의 어디에 있는지 AI에 보여줄 수 있습니다.

```bash
repomix --include "packages/client/**" --include-full-directory-structure
```

`packages/client`의 파일만 패킹되지만 디렉토리 트리에는 저장소 전체가 표시됩니다. 대규모 저장소에서는 트리만으로도 토큰을 많이 쓰므로, 해당 패키지에 관한 질문만 한다면 이 옵션을 빼세요.

`repomix packages/client`로도 패키지 하나를 패킹할 수 있지만, 이때는 그 폴더가 루트가 됩니다. 파일 경로는 `src/index.ts`처럼 그 폴더 기준의 상대 경로가 되고, 저장소의 나머지 부분은 트리에 표시할 수 없습니다.

클론하지 않은 GitHub 저장소라면 `--include` 명령에 `--remote owner/repo`를 추가하세요. 자세한 내용은 [GitHub 저장소를 하나의 텍스트 파일로 변환하기](/ko/guide/remote-repository-processing)를 참고하세요.

## 의존하는 내부 패키지 추가하기

Repomix는 패키지 간 의존성을 따라가지 않으므로 필요한 폴더를 모두 지정해야 합니다.

```bash
repomix --include "packages/tanstack-react-query/**,packages/client/**,packages/server/**"
```

어떤 패키지가 필요한지 알아보려면 해당 패키지의 `package.json`에서 같은 저장소에 있는 패키지의 이름을 찾으세요. pnpm 워크스페이스에서는 다음 명령으로 해당 패키지의 폴더와, 그 패키지가 직간접적으로 의존하는 모든 워크스페이스 패키지의 폴더를 출력할 수 있습니다([pnpm 필터링](https://pnpm.io/filtering)).

```bash
pnpm --filter "@trpc/tanstack-react-query..." list --depth -1 --parseable
```

### 의존 패키지의 내용 줄이기

AI에 전체 코드가 필요한 패키지는 하나뿐이고 나머지는 구조만 알면 되는 경우가 많습니다. 선택한 내용을 루트의 설정 파일에 저장하세요. 여기서는 `repomix.tanstack.json`이라는 이름을 사용합니다.

```json
{
  "include": [
    "packages/tanstack-react-query/**",
    "packages/client/**",
    "packages/server/**"
  ],
  "output": {
    "filePath": "tanstack-react-query.xml",
    "patterns": [
      { "pattern": "packages/client/**", "compress": true },
      { "pattern": "packages/server/**", "compress": true }
    ]
  }
}
```

```bash
repomix --config repomix.tanstack.json
```

패키지를 내용 없이 트리에만 표시하려면 `"compress": true` 대신 `"directoryStructureOnly": true`를 사용하세요. 자세한 내용은 [파일별 포함 수준](/ko/guide/configuration#파일별-포함-수준)을 참고하세요.

## 설정 파일을 둘 위치 정하기

Repomix는 실행한 폴더에서만 `repomix.config.*`를 찾고, 없으면 전역 설정을 찾습니다. 상위 폴더나 인수로 전달한 폴더에서는 찾지 않으며, 루트 설정과 패키지 설정을 병합하지도 않습니다.

| 구성 | 실행 방법 |
|------|-----------|
| 위 예시처럼 패키지별 설정 파일을 루트에 두기 | 루트에서: `repomix --config repomix.tanstack.json` |
| 각 패키지에 `repomix.config.json` 두기 | 패키지에서: `cd packages/client && repomix` |

여러 패키지나 전체 디렉토리 트리가 필요하면 설정 파일을 루트에 두고 루트에서 실행하세요.

`--config`는 설정 파일만 선택합니다. 패킹할 폴더는 바뀌지 않습니다.

- `include`, `ignore.customPatterns`, `output.patterns`의 패턴은 패킹할 폴더를 기준으로 합니다. `"include": ["src/**"]`가 있는 설정은 `packages/client` 안에서는 잘 동작하지만, 루트에서는 루트 바로 아래의 `src` 폴더를 찾습니다.
- `output.filePath`는 Repomix를 실행한 폴더 기준의 상대 경로입니다.

`--include`는 설정의 `include` 패턴을 대체하지 않고 거기에 추가됩니다. 명령줄에서 패키지를 고르고 싶다면 루트의 `repomix.config.json`에 `include`를 넣지 마세요.

### 적용되는 무시 파일

| 무시 파일 | 루트에서 `--include`로 실행 | 패키지 안에서 실행하거나 `repomix packages/client` 사용 |
|-----------|-----------------------------|---------------------------------------------------------|
| 루트의 `.gitignore` | 적용됨 | 적용됨 |
| 루트의 `.repomixignore` 또는 `.ignore` | 적용됨 | **적용되지 않음** |
| 패키지 안에 있는 위의 파일 | 해당 패키지에 적용됨 | 적용됨 |

패키지 안에서 Repomix를 실행한다면 각 패키지에 필요한 규칙을 그 패키지의 `.repomixignore`에 넣으세요.

## 토큰을 많이 쓰는 부분을 찾아 줄이기

먼저 패키지의 토큰 수를 측정한 다음, 질문에 필요 없는 내용을 제외하세요.

```bash
# 토큰이 3,000개 이상인 폴더와 파일 표시
repomix --include "packages/client/**" --token-count-tree 3000

# 테스트를 제외하고, 그래도 60,000토큰을 넘으면 오류로 종료
repomix --include "packages/client/**" --ignore "**/*.test.ts,**/__tests__/**" --token-budget 60000
```

그래도 너무 크면 질문 대상 패키지를 압축하기 전에 위에서 설명한 방법으로 의존 패키지부터 압축하세요. `--compress`와 `--split-output`이 도움이 되는 경우를 비롯한 나머지 단계는 [생성된 파일이 너무 큽니다](/ko/guide/faq#생성된-파일이-너무-큽니다-어떻게-해야-하나요)에서 설명합니다.

## 패키지에서 변경된 파일만 패킹하기

루트에서 다음 명령을 실행하면 한 패키지에서 `main`과 다른 파일의 전체 내용을 패킹합니다.

```bash
git -c core.quotePath=false diff --name-only --diff-filter=d main -- packages/client | repomix --stdin
```

패킹할 변경 파일이 없으면 Repomix는 오류로 종료합니다. 새 파일이나 `include`가 있는 설정을 다루는 방법은 [변경 사항만 패키징](/ko/guide/usage#변경-사항만-패키징)을 참고하세요.

`--include-diffs`와 `--include-logs`는 패키지 하나만 패킹할 때도 저장소 전체를 대상으로 합니다.

## CI에서 패키지 하나만 패킹하기

다음 GitHub Actions 워크플로는 풀 리퀘스트에서 패키지가 변경되면 실행되고, 출력이 토큰 한도를 넘으면 실패합니다.

```yaml
name: Pack the client package

on:
  pull_request:
    paths:
      - 'packages/client/**'

permissions:
  contents: read

jobs:
  pack:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 26
      - name: Pack the package
        run: npx --yes repomix@latest --include "packages/client/**" --token-budget 100000 --output client.xml
      - uses: actions/upload-artifact@v7
        with:
          name: client
          path: client*.xml
```

여기서 `npx`를 사용하는 이유는 [Repomix 액션](/ko/guide/github-actions)이 먼저 루트에서 `npm install`을 실행하기 때문입니다. 많은 pnpm 워크스페이스처럼 루트의 `package.json`에 `workspace:`나 `catalog:` 의존성이 있으면 이 설치가 실패합니다. 다른 저장소에서는 같은 `include` 값으로 액션을 사용해도 됩니다. 액션은 기본적으로 코드를 압축하므로 전체 코드가 필요하면 `compress: false`를 설정하세요.

## 관련 리소스

- [설정](/ko/guide/configuration) - 모든 설정 옵션과 무시 규칙
- [명령행 옵션](/ko/guide/command-line-options) - 전체 CLI 레퍼런스
- [코드 압축](/ko/guide/code-compress) - `--compress`가 남기는 것과 생략하는 것
