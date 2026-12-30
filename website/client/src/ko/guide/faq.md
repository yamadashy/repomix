---
title: FAQ 및 문제 해결
description: Repomix의 비공개 저장소, C# 및 Python 지원, MCP 호환 에이전트, 출력 형식, 토큰 절감, 보안 점검, AI 워크플로에 대한 자주 묻는 질문입니다.
---

# FAQ 및 문제 해결

이 페이지는 Repomix 워크플로를 선택하고, 큰 출력을 줄이고, AI 어시스턴트에 전달할 코드베이스 컨텍스트를 준비할 때 자주 묻는 질문에 답합니다.

## 자주 묻는 질문

### Repomix는 무엇에 사용하나요?

Repomix는 저장소를 하나의 AI 친화적 파일로 패키징합니다. ChatGPT, Claude, Gemini 같은 AI 어시스턴트에 전체 코드베이스 컨텍스트를 제공하여 코드 리뷰, 버그 조사, 리팩터링, 문서화, 온보딩에 활용할 수 있습니다.

### Claude Code, Grok Build(구 Cursor), GitHub 커넥터가 있어도 Repomix가 필요한가요?

필요하지 않은 경우가 많습니다. Claude Code, Grok Build(구 Cursor) 같은 코딩 에이전트는 작업하면서 프로젝트의 파일을 직접 검색하고 읽습니다. 일상적인 편집과 디버깅을 위해 미리 패키징할 필요는 없습니다. 코드가 GitHub에 있고 사용 중인 AI 채팅이 GitHub에 연결할 수 있다면 커넥터만으로 충분할 수도 있습니다.

Repomix는 다음과 같은 경우에 유용합니다.

- **AI가 코드에 접근할 수 없을 때**: 커넥터가 없는 채팅이나 로컬 모델을 사용하거나, 코드가 GitHub에 없는 경우입니다.
- **모델이 읽을 내용을 직접 정하고 싶을 때**: 여러 모델이나 사람에게 같은 입력을 주고 싶을 때도 유용합니다.
- **코드베이스 전체에 대해 질문할 때**: 아키텍처에 대한 질문 등입니다. 패키징한 파일이 컨텍스트 윈도우에 들어가야 합니다.

패키징한 파일에는 만든 시점의 코드가 담깁니다. 코드가 바뀌면 다시 패키징하세요.

함께 사용할 수도 있습니다. [MCP 서버](/ko/guide/mcp-server)나 [Claude Code 플러그인](/ko/guide/claude-code-plugins)을 사용하면 에이전트가 직접 Repomix를 실행할 수 있습니다. 예를 들어 클론하지 않은 GitHub 저장소를 읽게 할 수 있습니다.

### Repomix는 gitingest와 어떻게 다른가요?

둘 다 저장소나 로컬 폴더를 LLM에 전달할 텍스트로 만듭니다. 실행 방법과 그 밖에 할 수 있는 일이 다릅니다. 공개 GitHub 저장소를 빠르게 살펴보는 용도라면 어느 쪽이든 괜찮습니다.

다음과 같은 경우에는 [Gitingest](https://github.com/coderamp-labs/gitingest)가 더 적합합니다.

- GitHub URL의 `hub`를 `ingest`로 바꿔 저장소를 열고 싶을 때
- GitHub 폴더 URL을 지정해 그 폴더만 패키징하고 싶을 때(Repomix는 URL의 폴더를 무시하므로 `--include`가 필요합니다)
- GitHub 토큰으로 브라우저에서 비공개 저장소를 읽고 싶을 때(repomix.com은 공개 저장소 URL만 받습니다)
- Python이나 Jupyter 노트북에서 호출하고 싶을 때

다음과 같은 경우에는 Repomix가 더 적합합니다.

- [`--compress`](/ko/guide/code-compress)로 코드를 구조만 남기거나, 출력을 여러 파일로 나누고 싶을 때
- 명령을 실행할 때 파일에 [민감한 정보](/ko/guide/security)가 있는지 검사하고 싶을 때
- XML, Markdown, JSON, 일반 텍스트 중에서 형식을 고르고 싶을 때
- [MCP 서버](/ko/guide/mcp-server)를 통해 AI 에이전트가 코드를 패키징하고 검색하게 하고 싶을 때

### 비공개 저장소에도 사용할 수 있나요?

예. 로컬에서 접근 가능한 checkout 안에서 Repomix를 실행하세요.

```bash
repomix
```

외부 AI 서비스에 공유하기 전에 생성된 파일을 직접 검토하세요.

### 공개 GitHub 저장소를 클론 없이 처리할 수 있나요?

예. `--remote`에 축약형이나 전체 URL을 지정합니다.

```bash
npx repomix --remote yamadashy/repomix
npx repomix --remote https://github.com/yamadashy/repomix
```

GitHub URL로 브랜치, 태그 또는 커밋을 지정할 수 있습니다. URL에 하위 폴더 경로가 있으면 CLI가 경고를 표시하고, 그 경로를 무시한 채 저장소 전체를 패킹합니다. 폴더를 선택하려면 `--include "path/**"`를 사용하세요.

### 어떤 출력 형식을 선택해야 하나요?

기본값인 XML부터 시작하세요. 읽기 쉬운 대화에는 Markdown, 자동화에는 JSON, 최대 호환성에는 plain text가 적합합니다.

```bash
repomix --style markdown
repomix --style json
```

자세한 내용은 [출력 형식](/ko/guide/output)을 참고하세요.

### 출력 형식을 바꾸려면 어떻게 하나요?

`--style` 옵션을 사용하세요.

```bash
repomix --style markdown
repomix --style json
repomix --style plain
```

자세한 비교는 [출력 형식](/ko/guide/output)을 참고하세요.

### AI 어시스턴트를 위한 지시사항을 추가할 수 있나요?

예. `repomix.config.json`의 `output.instructionFilePath`를 사용하거나 헤더 텍스트를 지정하면 출력에 프로젝트별 지침이 포함됩니다. 코딩 표준, 아키텍처 설명, 리뷰 목표, 응답 요건을 전달할 때 유용합니다.

예시는 [사용자 정의 지시사항](/ko/guide/custom-instructions)을 참고하세요.

## 토큰 사용량 줄이기

### 생성된 파일이 너무 큽니다. 어떻게 해야 하나요?

질문과 관련된 폴더만 패키징한 다음 남은 내용을 줄이세요. AI 도구가 토큰이 너무 많다고 하거나 파일이 컨텍스트 윈도우에 들어가지 않으면, 다음 단계를 순서대로 따르고 들어가는 시점에서 멈추세요.

1. **측정하기**: `repomix --token-count-tree 1000`은 토큰이 1,000개 이상인 폴더와 파일을 보여줍니다. 합계는 **Pack Summary**에 표시됩니다. Repomix는 기본적으로 OpenAI 인코딩(`o200k_base`)으로 토큰을 셉니다. Claude, Gemini 등 다른 모델에서는 추정치이므로 여유를 두세요.
2. **범위 좁히기**: 질문에 필요한 것만 남기고 테스트, 생성된 파일, 데이터는 제외합니다. 예: `repomix --include "src/auth/**,docs/**" --ignore "**/*.test.ts"`
3. **압축하기**: `--compress`는 코드의 구조를 남기고 함수 본문은 대부분 생략합니다. 코드의 토큰 수를 최대 70% 줄일 수 있지만, 저장소 전체를 패키징하면 대부분 이보다 적게 줄어듭니다. 지원되지 않는 언어의 파일은 압축되지 않습니다. 버그를 찾거나 함수를 다시 작성할 때처럼 모델이 로직을 읽어야 한다면 사용하지 마세요. [일부 폴더만 압축](/ko/guide/configuration#파일별-포함-수준)할 수도 있습니다.
4. **주석 제거하기**: 주석에 모델이 필요로 하는 내용이 없다면 `--remove-comments`를 추가합니다.
5. **나누기**: `--split-output 1mb`는 파일 크기(MB) 때문에 도구가 파일을 거부할 때 도움이 됩니다. 모든 파일을 함께 보내면 토큰이 절약되지 않습니다.
6. **한도 정하기**: `--token-budget 100000`을 사용하면 Repomix는 출력을 쓴 다음, 합계가 100,000토큰을 넘으면 오류로 종료합니다. 스크립트와 CI에서 출력이 너무 커졌는지 알아차릴 수 있습니다.

### `--compress`는 무엇을 하나요?

`--compress`는 import, export, class, function, interface 같은 중요한 구조를 유지하면서 많은 구현 세부 정보를 제거합니다. 모델이 전체 아키텍처를 이해해야 할 때 유용합니다.

### 주석을 제거해야 하나요?

주석이 방해가 되거나 토큰을 너무 많이 쓴다면 `--remove-comments`를 사용하세요. 도메인 지식, API 계약, 경고, 중요한 구현 이유가 담긴 주석은 남겨 두세요.

지원되는 동작은 [주석 제거](/ko/guide/comment-removal)를 참고하세요.

## 보안 및 개인정보

### CLI가 코드를 업로드하나요?

Repomix CLI는 로컬에서 실행되며 출력 파일을 내 컴퓨터에 씁니다. 웹사이트와 브라우저 확장은 다른 흐름을 가지므로 [개인정보 처리방침](/ko/guide/privacy)을 확인하세요.

### Secret 포함을 어떻게 방지하나요?

Repomix는 Secretlint 기반 안전 점검을 사용합니다. 하지만 보조 안전장치로 보고, 출력 파일은 항상 직접 검토하세요.

### 비공개 코드베이스 전체를 AI 어시스턴트에 보내도 되나요?

조직에서 해당 AI 제공업체와 공유하도록 허용한 코드만 보내세요. 민감한 프로젝트에서는 include 패턴의 범위를 좁히고, 불필요한 파일을 제거하고, 생성된 출력을 검토하세요. 가능하면 기업용 관리 기능이나 팀에서 승인한 로컬 모델을 사용하세요.

## 문제 해결

### 출력에 파일이 누락됩니다.

Repomix는 `.gitignore`, 기본 ignore 규칙, 사용자 지정 ignore 패턴을 따릅니다. `repomix.config.json`, `--ignore`, git ignore 설정을 확인하세요. 일반적인 잠금 파일은 기본적으로 제외됩니다. 바이너리 파일, 50MB(기본 한도이며 `input.maxFileSize`로 변경 가능)를 넘는 파일, 보안 검사에서 민감한 정보가 발견된 파일의 내용도 출력에서 빠집니다.

### 원하지 않는 파일이 출력에 포함됩니다.

ignore 패턴을 추가하세요.

```bash
repomix --ignore "dist/**,coverage/**,*.log"
```

매번 적용하려면 ignore 패턴을 `repomix.config.json`에 저장하세요.

### 팀에서 같은 출력을 재현하려면?

공유 설정 파일을 만들고 커밋하세요.

```bash
repomix --init
```

### CI에서 Repomix를 사용하려면?

GitHub Actions 통합을 사용하면 워크플로 안에서 패키징된 출력을 생성할 수 있습니다. 자동 리뷰, 아티팩트 생성, 통제된 파이프라인에서의 AI 분석에 유용합니다. 공식 액션은 기본적으로 코드를 압축하므로 함수 본문이 대부분 생략됩니다. 압축을 끄려면 `compress: false`를 설정하고, 설정 파일의 `output.compress`와 `output.patterns`에서도 켜져 있지 않은지 확인하세요.

[GitHub Actions에서 Repomix 사용하기](/ko/guide/github-actions)를 참고하세요.

## 추가 자주 묻는 질문

### Repomix는 C#, Python, Java, Go, Rust 같은 다른 언어 저장소에서도 동작하나요?

예. Repomix는 프로젝트 파일을 읽어 AI 도구에 맞게 포맷하므로 어떤 프로그래밍 언어로 작성된 저장소도 패킹할 수 있습니다. CLI를 실행하려면 Node.js 22.18.0 이상이 필요합니다. Tree-sitter 기반 코드 압축 같은 일부 고급 기능은 언어별 파서 지원 여부에 따라 달라질 수 있습니다.

### Hermes Agent, OpenClaw 또는 다른 MCP 호환 에이전트와 Repomix를 사용할 수 있나요?

예. Repomix는 MCP 서버로 실행할 수 있습니다:

```bash
npx -y repomix --mcp
```

Hermes Agent에서는 `~/.hermes/config.yaml`에 Repomix를 stdio MCP 서버로 추가합니다:

```yaml
mcp_servers:
  repomix:
    command: "npx"
    args: ["-y", "repomix", "--mcp"]
```

OpenClaw 또는 다른 MCP 호환 에이전트에서는 외부 stdio MCP 서버를 설정하는 위치에 동일한 command와 args를 사용합니다. Assistant가 Agent Skills를 지원한다면 [Repomix Explorer Skill](/ko/guide/repomix-explorer-skill)도 사용할 수 있습니다.

Claude Code에서는 대신 전용 Repomix Explorer 플러그인을 사용하세요.

```text
/plugin marketplace add yamadashy/repomix
/plugin install repomix-explorer@repomix
```

`/repomix-explorer:explore-local` 같은 슬래시 명령을 사용할 수 있습니다. [Claude Code 플러그인](/ko/guide/claude-code-plugins)을 참고하세요.

### AI 어시스턴트가 새 라이브러리나 프레임워크를 이해하도록 Repomix를 어떻게 사용하나요?

라이브러리 저장소나 문서를 패킹한 뒤, 그 출력을 AI 어시스턴트에게 참고 자료로 제공합니다:

```bash
npx repomix --remote owner/repo
npx repomix --remote owner/repo --include "docs/**,src/**"
```

반복해서 사용할 경우 재사용 가능한 Agent Skills 디렉터리로 생성할 수도 있습니다:

```bash
npx repomix --remote owner/repo --skill-generate library-reference
```

### CSS, 테스트, 빌드 출력 또는 노이즈가 많은 파일은 어떻게 제외하나요?

일회성 명령에는 `--ignore`를 사용합니다:

```bash
repomix --ignore "**/*.css,**/*.test.ts,dist/**,coverage/**"
```

특정 소스나 문서 경로만 남기려면 `--include`를 사용합니다:

```bash
repomix --include "src/**/*.ts,docs/**/*.md"
```

### 저장소 크기 제한이 있나요?

CLI에는 고정된 저장소 크기 제한이 없지만, 매우 큰 저장소는 메모리, 파일 크기, AI 도구의 업로드 및 컨텍스트 제한의 영향을 받을 수 있습니다. 큰 프로젝트에서는 대상 include 패턴으로 시작하고, 토큰이 큰 파일을 확인한 뒤 필요하면 출력을 분할하세요:

```bash
repomix --token-count-tree 1000
repomix --split-output 1mb
```

### `--include`를 사용해도 `node_modules`, 빌드 디렉터리 또는 무시된 경로의 파일이 포함되지 않는 이유는 무엇인가요?

`--include`는 Repomix가 패킹하려는 파일을 좁히지만, ignore 규칙은 계속 적용됩니다. 파일은 `.gitignore`, `.ignore`, `.repomixignore`, 내장 기본 패턴 또는 `repomix.config.json`에 의해 제외될 수 있습니다. 고급 경우에는 `--no-gitignore` 또는 `--no-default-patterns`를 사용할 수 있지만, 의존성, 빌드 산출물 또는 다른 노이즈 파일까지 포함될 수 있으므로 주의하세요.

## 관련 리소스

- [기본 사용법](/ko/guide/usage)
- [명령줄 옵션](/ko/guide/command-line-options)
- [코드 압축](/ko/guide/code-compress)
- [보안](/ko/guide/security)
