---
title: 명령행 옵션
description: "입력, 출력, 파일 선택, 원격 저장소, 설정, 보안, 토큰 계산, MCP, Agent Skills를 위한 모든 Repomix CLI 옵션을 참조합니다."
---

# 명령행 옵션

## 기본 옵션
- `-v, --version`: 도구 버전 표시

## CLI 입출력 옵션

| 옵션 | 설명 |
|------|------|
| `--verbose` | 상세 디버그 로깅 활성화 (파일 처리, 토큰 수, 구성 세부사항 표시) |
| `--quiet` | 오류를 제외한 모든 콘솔 출력 억제 (스크립팅에 유용) |
| `--stdout` | 파일 대신 표준 출력으로 패키징 결과 직접 출력 (모든 로깅 억제) |
| `--stdin` | 표준 입력에서 파일 경로를 한 줄씩 읽기 (지정된 파일은 설정된 `include`와 ignore 패턴으로 필터링됨) |
| `--copy` | 처리 후 생성된 출력을 시스템 클립보드에 복사 |
| `--token-count-tree [threshold]` | 토큰 수가 포함된 파일 트리 표시; 선택적 임계값으로 ≥N 토큰 파일만 표시 (예: `--token-count-tree 100`) |
| `--top-files-len <number>` | 요약에 표시할 가장 큰 파일 수 (기본값: `5`) |

## Repomix 출력 옵션

| 옵션 | 설명 |
|------|------|
| `-o, --output <file>` | 출력 파일 경로 (기본값: `repomix-output.xml`, 표준출력은 `"-"` 사용) |
| `--style <style>` | 출력 형식: `xml`, `markdown`, `json`, 또는 `plain` (기본값: `xml`) |
| `--output-file-path-style <style>` | 출력에 파일 경로를 표시하는 방식: `target-relative` 또는 `cwd-relative` (기본값: `target-relative`) |
| `--parsable-style` | 유효한 XML/Markdown을 보장하기 위해 특수 문자 이스케이프 (출력에 서식을 깨는 코드가 포함된 경우 필요) |
| `--compress` | Tree-sitter 파싱을 사용하여 핵심 코드 구조 추출 (클래스, 함수, 인터페이스) |
| `--output-show-line-numbers` | 출력의 각 줄에 줄 번호 접두사 추가 |
| `--no-file-summary` | 출력에서 파일 요약 섹션 생략 |
| `--no-directory-structure` | 출력에서 디렉토리 트리 시각화 생략 |
| `--no-files` | 파일 내용 없이 메타데이터만 생성 (저장소 분석에 유용) |
| `--remove-comments` | 패키징 전 모든 코드 주석 제거 |
| `--remove-empty-lines` | 모든 파일에서 빈 줄 제거 |
| `--truncate-base64` | 긴 base64 데이터 문자열을 잘라 출력 크기 축소 |
| `--header-text <text>` | 출력 시작 부분에 포함할 사용자 정의 텍스트 |
| `--instruction-file-path <path>` | 출력에 포함할 사용자 정의 지침이 있는 파일 경로 |
| `--split-output <size>` | 출력을 여러 번호가 매겨진 파일로 분할 (예: `repomix-output.1.xml`); `500kb`, `2mb`, `1.5mb` 등의 크기 지정 |
| `--include-empty-directories` | 디렉토리 구조에 파일이 없는 폴더 포함 |
| `--include-full-directory-structure` | `--include` 패턴 사용 시에도 디렉토리 구조 섹션에 전체 저장소 트리 표시 |
| `--no-git-sort-by-changes` | Git 변경 빈도에 따른 정렬을 비활성화합니다. 기본적으로 자주 변경된 파일일수록 뒤에 표시됩니다. |
| `--include-diffs` | 처음 지정한 디렉터리가 속한 저장소의 변경 사항을 스테이징 여부에 따라 나누어 표시합니다. Git diff에는 `--include`나 `--ignore`로 제외한 파일의 변경 사항도 포함될 수 있습니다. |
| `--include-logs` | 메시지와 변경 파일이 포함된 git 커밋 히스토리 추가 |
| `--include-logs-count <count>` | `--include-logs`와 함께 포함할 최근 커밋 수 (기본값: `50`) |

## 파일 선택 옵션

| 옵션 | 설명 |
|------|------|
| `--include <patterns>` | 이 glob 패턴과 일치하는 파일만 포함 (쉼표로 구분, 예: `"src/**/*.js,*.md"`) |
| `-i, --ignore <patterns>` | 제외할 추가 패턴 (쉼표로 구분, 예: `"*.test.js,docs/**"`) |
| `--no-gitignore` | `.gitignore` 규칙을 파일 필터링에 사용하지 않음 |
| `--no-dot-ignore` | `.ignore` 규칙을 파일 필터링에 사용하지 않음 |
| `--no-default-patterns` | 내장 무시 패턴 적용하지 않음 (`node_modules`, `.git`, 빌드 디렉토리 등) |

## 원격 저장소 옵션

| 옵션 | 설명 |
|------|------|
| `--remote <url>` | 원격 저장소의 스냅샷을 다운로드하여 패키징 (GitHub URL 또는 `user/repo` 형식) |
| `--remote-branch <name>` | 사용할 특정 브랜치, 태그 또는 커밋 (기본값: 저장소의 기본 브랜치) |
| `--remote-trust-config` | 원격 저장소의 설정 파일을 신뢰하고 로드합니다. 신뢰된 설정은 명령을 실행하거나 로컬 파일을 읽을 수 있으므로, 완전히 신뢰하는 저장소에서만 사용하세요 (보안상 기본적으로 비활성화). 대화형 터미널에서는 설정을 표시하고 확인을 요청합니다 |

## 구성 옵션

| 옵션 | 설명 |
|------|------|
| `-c, --config <path>` | `repomix.config.json` 대신 사용자 정의 구성 파일 사용 |
| `--init` | 기본 설정으로 새 `repomix.config.json` 파일 생성 |
| `--global` | `--init`과 함께 사용하여 현재 디렉토리 대신 홈 디렉토리에 구성 생성 |

## 보안 옵션
- `--no-security-check`: API 키와 암호 같은 민감한 데이터 스캔 건너뛰기

## 토큰 수 옵션
- `--token-count-encoding <encoding>`: 카운팅용 토크나이저 모델: o200k_base (GPT-4o), cl100k_base (GPT-3.5/4) 등 (기본값: o200k_base)
- `--token-budget <number>`: 토큰 한도를 초과하면 Repomix가 출력을 기록한 뒤 0이 아닌 종료 코드로 종료됩니다. `--watch`를 사용하면 오류를 표시하고 감시를 계속합니다. CI 파이프라인과 에이전트 워크플로에서 출력을 대상 모델의 컨텍스트 윈도우 내로 유지하기 위한 가드로 유용합니다.

## MCP 옵션
- `--mcp`: AI 도구 통합을 위한 Model Context Protocol 서버로 실행
- `--sandbox [dir]`: (`--mcp`와 함께 사용) MCP 서버의 파일 도구를 작업 공간 디렉토리로 제한합니다 (기본값: 작업 디렉토리; 예: `--sandbox path/to/project`). 모든 경로는 해당 루트를 기준으로 하며, 절대 경로/호스트 경로는 거부되고, 원격 패키징, 스킬 생성, 외부 출력 첨부가 비활성화됩니다. 자세한 내용은 [MCP 서버](/ko/guide/mcp-server) 문서를 참조하세요.

## Agent Skills 생성 옵션

| 옵션 | 설명 |
|------|------|
| `--skill-generate [name]` | Claude Agent Skill을 생성합니다(이름 생략 가능). 개인용 또는 프로젝트용 디렉터리를 선택하거나 `--skill-output`으로 경로를 지정하세요. |
| `--skill-project-name <name>` | 생성된 Skills 설명에 사용되는 프로젝트 이름을 재정의 |
| `--skill-output <path>` | 스킬 출력 디렉토리 경로를 직접 지정 (위치 선택 프롬프트 건너뜀) |
| `-f, --force` | 모든 확인 프롬프트 건너뜀 (스킬 디렉토리 덮어쓰기, 원격 설정 신뢰) |

## 감시 모드 옵션

- `-w, --watch`: 파일 변경을 감시하고 자동으로 다시 패킹합니다. 새 파일, 변경된 파일, 삭제된 파일이 감지되며, 빠르게 연속되는 변경은 디바운스(300 ms)되고, 다시 빌드할 때마다 타임스탬프가 출력됩니다. 중지하려면 `Ctrl+C`를 누르세요.

감시 모드는 로컬 디렉터리에서만 작동하므로 `--remote`, 위치 인수로 전달된 원격 저장소 URL, `--stdout`, `--stdin`, `--split-output`, `--skill-generate`, `--copy`와 함께 사용할 수 없습니다. 이러한 제한은 옵션을 명령줄에서 설정하든 구성 파일에서 설정하든 동일하게 적용됩니다. 작동 방식과 무시되는 파일은 [감시 모드](/ko/guide/watch-mode)를 참고하세요.

## 관련 리소스

- [설정](/ko/guide/configuration) - CLI 플래그 대신 설정 파일로 옵션 지정
- [출력 형식](/ko/guide/output) - XML, Markdown, JSON, 일반 텍스트 형식 상세 정보
- [코드 압축](/ko/guide/code-compress) - `--compress`와 Tree-sitter의 작동 방식
- [보안](/ko/guide/security) - `--no-security-check`로 비활성화되는 기능

## 예시

```bash
# 기본 사용법
repomix

# 사용자 정의 출력 파일과 형식
repomix -o my-output.xml --style xml

# 표준 출력으로 출력
repomix --stdout > custom-output.txt

# 표준 출력으로 출력한 후 다른 명령으로 파이프 (예: simonw/llm)
repomix --stdout | llm "이 코드가 무엇을 하는지 설명해주세요."

# 압축을 사용한 사용자 정의 출력
repomix --compress

# Git 통합 기능
repomix --include-logs   # git 로그 포함 (기본 50개 커밋)
repomix --include-logs --include-logs-count 10  # 최근 10개 커밋 포함
repomix --include-diffs --include-logs  # 차이점과 로그 모두 포함

# 패턴으로 특정 파일 처리
repomix --include "src/**/*.ts,*.md" --ignore "*.test.js,docs/**"

# 브랜치가 있는 원격 저장소
repomix --remote https://github.com/user/repo/tree/main

# 커밋이 있는 원격 저장소
repomix --remote https://github.com/user/repo/commit/836abcd7335137228ad77feb28655d85712680f1

# 축약형을 사용한 원격 저장소
repomix --remote user/repo

# 축약형을 사용한 원격 저장소 (자동 감지, --remote 불필요)
repomix user/repo

# stdin을 사용한 파일 목록
find src -name "*.ts" -type f | repomix --stdin
git ls-files "*.js" | repomix --stdin
echo -e "src/index.ts\nsrc/utils.ts" | repomix --stdin

# 토큰 수 분석
repomix --token-count-tree
repomix --token-count-tree 1000  # 1000개 이상의 토큰을 가진 파일/디렉토리만 표시

# 감시 모드: 파일 변경 시 자동으로 다시 패킹
repomix --watch
repomix -w --include "src/**/*.ts"
```

