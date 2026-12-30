---
title: GitHub 저장소를 하나의 텍스트 파일로 변환하기
description: "GitHub 저장소를 ChatGPT, Claude, Gemini에 첨부할 수 있는 파일 하나로 만드는 방법입니다. repomix.com에 URL을 붙여넣거나, 비공개 저장소는 명령어 하나를 실행하세요."
---

# GitHub 저장소를 하나의 텍스트 파일로 변환하기

Repomix는 GitHub 저장소의 코드와 그 밖의 텍스트 파일을 하나의 파일로 모읍니다. 이 파일은 ChatGPT, Claude, Gemini 또는 다른 AI 도구에 첨부할 수 있습니다. 파일은 짧은 요약과 디렉터리 트리로 시작하고, 이어서 각 파일의 내용이 경로와 함께 나옵니다.

파일을 만드는 방법은 두 가지입니다.

- **브라우저에서**: [repomix.com](https://repomix.com/ko/)을 열고 저장소 URL을 붙여넣은 다음 **Pack**을 클릭하고 **Download**를 클릭합니다. 공개 저장소에서 사용할 수 있습니다.
- **내 컴퓨터에서**: 다음 명령을 실행합니다. Node.js가 필요하며, 접근 권한이 있는 비공개 저장소에서도 사용할 수 있습니다. SSH로만 접근할 수 있다면 [SSH 주소](#비공개-저장소)를 사용하세요.

  ```bash
  npx repomix@latest --remote owner/repo
  ```

  결과는 현재 디렉터리의 `repomix-output.xml`입니다.

## 설치 없이 repomix.com에서 사용하기

입력란 옆의 버튼 세 개로 패키징할 대상을 선택합니다.

| 입력 | 지정할 내용 | 제한 |
|---|---|---|
| 저장소 URL | `https://github.com/owner/repo` 또는 `owner/repo` | 공개 저장소만 가능 |
| 폴더 | 컴퓨터에 있는 폴더 | 압축 후 10 MB |
| ZIP 파일 | `.zip` 파일 | 10 MB |

- **브랜치 또는 태그**: `https://github.com/owner/repo/tree/develop`처럼 브랜치 페이지의 주소를 붙여넣습니다. 커밋을 지정하거나 이름에 `/`가 들어간 브랜치나 태그를 사용하려면 [명령줄](#브랜치-및-커밋-선택)을 사용하세요.
- **저장소의 일부**: **Include Patterns**에 `src/**` 같은 패턴을 입력합니다. URL에 있는 폴더는 무시되며 저장소 전체가 패키징됩니다.
- **URL을 패키징한 후**: **File Selection** 탭을 열고 필요 없는 파일의 체크를 해제한 다음 **Re-pack Selected**를 클릭합니다.
- **폴더 크기**: 브라우저가 폴더를 압축한 뒤 전송하며, 제한은 압축된 크기에 적용됩니다. `node_modules`를 포함해 폴더 안의 모든 것이 대상입니다. 너무 크면 더 작은 폴더를 선택하거나 명령줄을 사용하세요.
- **폴더와 ZIP 파일의 내용**: 파일과 폴더는 합쳐서 최대 10,000개, 압축 전 크기는 최대 100 MB입니다.
- **대용량 저장소**: 패키징 중에 시간이 초과될 수 있습니다. **Include Patterns**로 범위를 좁히세요. 범위를 좁혀도 시간이 초과되면 명령줄을 사용하세요.

폴더와 ZIP 파일은 Repomix 서버에 업로드되며 처리 후 삭제됩니다. 코드가 컴퓨터 밖으로 나가면 안 된다면 명령줄을 사용하세요. [개인정보 처리방침](/ko/guide/privacy)을 참고하세요.

repomix.com은 폴더와 ZIP 파일에는 [보안 검사](/ko/guide/security)를 실행하지만, 저장소 URL에는 실행하지 않습니다. 해당 저장소는 이미 공개되어 있기 때문입니다.

### 저장소를 바로 여는 링크

주소에 `?repo=`를 추가합니다. 페이지가 열리자마자 패키징이 시작됩니다.

```text
https://repomix.com/ko/?repo=owner/repo
```

`&`로 옵션을 추가할 수 있습니다.

```text
https://repomix.com/ko/?repo=owner/repo&format=markdown&include=src/**
```

| 매개변수 | 값 |
|---|---|
| `repo` | `owner/repo` 또는 전체 URL |
| `format` | `xml`(기본값), `markdown` 또는 `plain` |
| `include` | 포함할 파일(쉼표로 구분) |
| `ignore` | 제외할 파일(쉼표로 구분) |
| `compress` | `true`이면 주로 코드 구조만 남김([코드 압축](/ko/guide/code-compress) 참고) |
| `removeComments` | `true`이면 주석 제거 |

그 밖의 옵션은 페이지에서 설정한 다음 브라우저의 주소를 복사하세요. 설정을 바꾸면 주소도 바뀝니다. **File Selection**에서 체크를 해제한 파일은 주소에 저장되지 않습니다.

## 명령어 하나로 사용하기

```bash
# GitHub 단축형 사용
npx repomix@latest --remote owner/repo

# 전체 URL 사용
npx repomix@latest --remote https://github.com/owner/repo
```

[Repomix를 설치](/ko/guide/installation)했다면 아래 예시처럼 `npx repomix@latest` 대신 `repomix`라고 쓰세요.

`--remote` 없이 `owner/repo` 단축형을 직접 전달할 수도 있습니다:

```bash
repomix yamadashy/repomix
```

`owner/repo`는 상대 로컬 경로와도 구분되지 않기 때문에, Repomix는 해당 이름의 로컬 파일이나 디렉터리가 존재하지 않고 저장소가 GitHub에서 접근 가능한 경우에만 원격 저장소로 처리합니다. 일치하는 로컬 경로가 있으면 항상 그쪽이 우선합니다. `owner/repo` 형태의 경로를 강제로 로컬로 처리하려면 `./`를 앞에 붙이세요(예: `repomix ./owner/repo`). 인수가 패턴과 일치하지만 저장소에 접근할 수 없는 경우(예: 비공개 저장소나 오타)에는 Repomix가 이를 로컬 경로로 처리하도록 폴백합니다.

## 파일 활용하기

새 대화에 파일을 첨부하고 알고 싶은 내용을 말하세요. [코드베이스를 ChatGPT, Claude, Gemini에 전달하기](/ko/guide/#give-your-codebase-to-an-ai)에는 첫 메시지를 작성하는 방법이 있고, [프롬프트 예시](/ko/guide/prompt-examples)에는 복사해 쓸 수 있는 프롬프트가 있습니다.

## 파일이 너무 큰 경우

다음 절의 방법으로 질문과 관련된 폴더만 패키징하세요. 파일을 줄이는 다른 방법은 [생성된 파일이 너무 큽니다](/ko/guide/faq#생성된-파일이-너무-큽니다-어떻게-해야-하나요)를 참고하세요.

## 저장소의 일부만 패키징하기

`--include`를 사용하고 패턴을 따옴표로 감쌉니다.

```bash
repomix --remote owner/repo --include "src/**,docs/**"
```

`/tree/main/src`처럼 URL에 폴더를 넣어도 결과 범위는 좁아지지 않습니다. Repomix는 URL에서 브랜치만 가져와 저장소 전체를 패키징합니다.

## 브랜치 및 커밋 선택

```bash
# 특정 브랜치
repomix --remote user/repo --remote-branch main

# 태그
repomix --remote user/repo --remote-branch v1.0.0

# 커밋 해시
repomix --remote user/repo --remote-branch 935b695
```

Repomix는 가능하면 GitHub 아카이브를 사용합니다. 그 외에는 저장소를 복제한 뒤(일반적으로 깊이 1) `.git`을 삭제합니다. 어느 방식이든 파일에는 Git 기록 없이 저장소의 한 버전만 담깁니다. 변경 빈도에 따른 정렬, `--include-diffs`, `--include-logs`는 `--remote-trust-config`를 사용해도 `--remote`에서는 효과가 없습니다. 이 기능을 사용하려면 저장소를 복제한 뒤 그 안에서 `repomix`를 실행하세요. 이때는 기본적으로 최근 100개 커밋에서 자주 변경된 파일일수록 뒤에 표시됩니다. diff와 로그를 포함하려면 `--include-diffs`와 `--include-logs`를 추가하세요. 신뢰하는 저장소에서만 이렇게 하세요. 복제한 저장소 안에서는 Repomix가 그 저장소의 `repomix.config.*` 파일을 불러오며, 이 파일은 컴퓨터에서 코드를 실행할 수 있습니다.

## 비공개 저장소

컴퓨터의 Git이 SSH나 저장된 자격 증명을 통해 이미 접근할 수 있는 비공개 저장소는 명령줄로 패키징할 수 있습니다.

```bash
repomix --remote git@github.com:owner/private-repo.git
```

Git이 이미 HTTPS로 저장소를 복제할 수 있다면 `owner/repo`도 사용할 수 있습니다. 그렇지 않으면 위와 같이 SSH 주소를 사용하세요. Repomix는 비밀번호를 묻지 않습니다. 저장소 사본이 이미 있다면 그 폴더 안에서 `repomix`를 실행하세요.

## GitHub 이외의 저장소

`--remote`는 GitLab, Bitbucket, Codeberg와 자체 호스팅 GitLab에서도 사용할 수 있습니다. `owner/repo`는 항상 GitHub를 가리키므로 전체 URL을 사용하세요.

```bash
repomix --remote https://gitlab.com/owner/repo

# 브랜치, 태그 또는 커밋
repomix --remote https://gitlab.com/owner/repo --remote-branch v1.0.0
```

GitLab과 Bitbucket에서는 브랜치나 태그의 파일 목록 주소를 붙여넣을 수도 있습니다.

```bash
repomix --remote https://gitlab.com/owner/repo/-/tree/develop
repomix --remote https://bitbucket.org/owner/repo/src/develop
```

Repomix는 이러한 저장소를 복제하므로 Git이 설치되어 있어야 합니다.

repomix.com에서도 이러한 호스트에 있는 공개 저장소의 `https://` URL을 사용할 수 있습니다.

## 출력 제어

```bash
# 사용자 지정 출력 위치
repomix --remote user/repo -o custom-output.xml

# Markdown 형식 사용
repomix --remote user/repo --style markdown

# 주석 제거
repomix --remote user/repo --remove-comments
```

## Docker 사용

```bash
# 현재 디렉토리에서 처리 및 출력
docker run -v .:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo

# 특정 디렉토리에 출력
docker run -v ./output:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo
```

## 요구 사항

- Node.js([설치](/ko/guide/installation#시스템-요구-사항) 참고)
- 인터넷 연결
- Git(비공개 저장소, GitHub 이외의 호스트, `--remote` 없는 `owner/repo`에 필요하며, GitHub에서 직접 다운로드하지 못한 경우에도 필요)

## 보안

보안을 위해 원격 저장소의 설정 파일(`repomix.config.*`)은 기본적으로 로드되지 않습니다. 이를 통해 신뢰할 수 없는 저장소가 `repomix.config.ts` 같은 설정 파일을 통해 코드를 실행하는 것을 방지합니다.

글로벌 설정과 CLI 옵션은 그대로 적용됩니다.

원격 저장소의 설정을 신뢰하려면:

```bash
# CLI 플래그 사용
repomix --remote user/repo --remote-trust-config

# 환경 변수 사용
REPOMIX_REMOTE_TRUST_CONFIG=true repomix --remote user/repo
```

::: warning
`--remote-trust-config`를 사용하면 원격 저장소의 설정이 사용자의 로컬 환경과 동일한 수준으로 신뢰됩니다. 신뢰된 설정은 (`input.processors`를 통해) **임의의 명령을 실행**할 수 있고, (`output.instructionFilePath`나 `../`를 사용하는 include 패턴 등을 통해) **저장소 외부의 로컬 파일을 읽을** 수도 있습니다. 완전히 신뢰하고 검토를 마친 저장소에서만 사용하세요. 낯선 출처의 `npm install`이나 `Makefile`을 실행하기 전에 기울이는 것과 같은 주의가 필요합니다.
:::

### 확인 프롬프트

대화형 터미널에서 저장소의 설정을 신뢰하면, repomix는 실행하려는 설정을 보여주고 불러오기 전에 확인을 요청합니다.

- **예, 이번만**: 이번 실행만 신뢰합니다.
- **예, 이 저장소에서는 다시 묻지 않음**: 임시 파일이 삭제될 때까지, 그리고 해당 설정 파일이 변경되지 않는 동안에만 기억됩니다(설정 파일이 수정되면 다시 확인을 요청합니다). 이 확인은 설정 파일 자체에만 적용된다는 점에 유의하세요. `.ts` / `.js` 설정은 다른 파일을 가져올 수 있으며, 그런 파일은 이 검사 대상에 포함되지 않습니다.
- **아니요**: 설정을 실행하지 않고 중단합니다.

`--force`를 전달했거나, CI와 같은 비대화형 셸을 사용하거나(설정은 이전과 마찬가지로 신뢰되어 기존 자동화가 계속 작동합니다), 이미 해당 저장소를 항상 신뢰하도록 선택한 경우에는 이 확인 프롬프트가 표시되지 않습니다.

전체 신뢰 모델(신뢰된 설정이 할 수 있는 일, 표시되는 설정이 조작으로부터 보호되는 방식, "다시 묻지 않음" 결정이 저장되는 위치)에 대한 자세한 내용은 [보안](/ko/guide/security#remote-repository-config-trust) 문서를 참고하세요.

`--remote`와 `--config`를 함께 사용할 때는 절대 경로를 지정해야 합니다:

```bash
repomix --remote user/repo --config /home/user/repomix.config.json
```

## 일반적인 문제

### 접근 문제

- 소유자와 저장소 이름의 철자를 확인
- repomix.com에서는 저장소가 공개 상태인지 확인
- 비공개 저장소의 경우 컴퓨터에서 `git ls-remote <저장소 URL>`이 작동하는지 확인

## 관련 리소스

- [Repomix 시작하기](/ko/guide/) - 로컬 프로젝트를 패키징해 AI 도구에 전달하기
- [프롬프트 예시](/ko/guide/prompt-examples) - 파일과 함께 사용할 프롬프트
- [명령행 옵션](/ko/guide/command-line-options) - `--remote` 옵션을 포함한 전체 CLI 레퍼런스
- [설정](/ko/guide/configuration) - 원격 처리를 위한 기본 옵션 설정
- [코드 압축](/ko/guide/code-compress) - 대규모 저장소의 출력 크기 줄이기
- [보안](/ko/guide/security) - Repomix의 민감한 데이터 감지 방식
