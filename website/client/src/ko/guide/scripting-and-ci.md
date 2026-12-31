---
title: "스크립트와 CI"
description: "셸 스크립트, Git 훅, CI 작업에서 Repomix를 실행하는 방법. 표준 출력과 표준 오류, 종료 코드, jq로 JSON 출력 다루기, 버전 고정, GitLab CI, 토큰 한도를 설명합니다."
---

# 스크립트와 CI

다음 명령은 아무것도 묻지 않고 실행되며, 오류만 출력하고, 항상 같은 버전의 Repomix를 사용합니다.

```bash
npx --yes repomix@1.20.0 --quiet -o repomix-output.xml
```

파일을 성공적으로 쓰면 종료 코드 0을, 문제가 생기면 1을 반환합니다. 스크립트나 CI 작업은 이 코드를 보고 중단할 수 있습니다. GitHub에서는 [GitHub Actions 페이지](/ko/guide/github-actions)를 참고하세요.

이 페이지의 나머지 예시에서는 간단히 `repomix`라고만 적습니다. 스크립트에서는 `npx`를 사용한 전체 형태로 쓰거나 [고정된 버전을 설치](#버전-고정하기)하세요.

## 표준 출력과 표준 오류에 나오는 내용

| 명령 | 표준 출력 | 표준 오류 | 출력 파일 |
|------|-----------|-----------|-----------|
| `repomix` | 진행 상황과 요약 | 오류 | 생성됨 |
| `repomix --quiet` | 없음 | 오류 | 생성됨 |
| `repomix --stdout` 또는 `repomix -o -` | 패킹 결과 | 오류 | 생성되지 않음 |

`--stdout`을 사용하면 로그가 섞이지 않으므로 출력을 바로 다른 명령으로 넘길 수 있습니다.

```bash
repomix --stdout | gzip > /tmp/repo.xml.gz
```

패킹에 실패하면 패킹 결과는 표준 출력에 나오지 않고, 메시지는 표준 오류에 나옵니다. 셸은 보통 파이프라인 맨 끝에 있는 명령의 종료 코드만 알려 주기 때문에 실패를 놓치기 쉽습니다. Bash에서는 `pipefail`을 켜세요.

```bash
set -o pipefail
repomix --stdout | gzip > /tmp/repo.xml.gz
```

`>`로 리디렉션할 때는 저장소 밖에 쓰거나 `repomix-output.`으로 시작하는 이름을 사용하세요. Repomix는 이런 이름의 파일을 기본적으로 무시합니다. 셸은 Repomix가 시작되기 전에 파일을 만들기 때문에, 다른 이름을 쓰면 그 파일이 빈 파일로 함께 패킹될 수 있습니다.

스크립트에서 파일을 직접 고르려면 [`--stdin`](/ko/guide/usage#파일-목록-입력-stdin)으로 경로를 전달하세요. `--stdout`과 함께 쓸 수 있습니다.

```bash
git -c core.quotePath=false ls-files "*.ts" | repomix --stdin --stdout > /tmp/typescript.xml
```

설정 파일의 `include`와 일치하는 파일도 목록에 추가됩니다.

## 종료 코드

| 결과 | 코드 | 출력 |
|------|------|------|
| 패킹 성공 | 0 | 기록됨 |
| 실패(디렉터리가 없거나, 알 수 없는 옵션이거나, 설정 파일이 잘못된 경우 등) | 1 | 기록되지 않음 |
| `--token-budget` 초과 | 1 | 파일에는 기록됨. `--stdout`에서는 끝부분이 빠질 수 있음 |
| 일치하는 파일 없음 | 0 | 파일이 하나도 없는 결과가 기록됨 |

패킹 실패와 한도 초과는 모두 1을 반환합니다. 어느 쪽인지는 표준 오류의 메시지로 구분할 수 있습니다. 한도를 넘었을 때도 출력이 필요하면 `-o`로 파일에 쓰세요.

`--stdin`으로 전달한 경로가 존재하지 않으면 오류 없이 건너뜁니다. 목록이 비어 있으면 오류입니다.

## jq로 JSON 출력 읽기

파일이 하나도 없는 결과도 성공으로 처리됩니다. 아무것도 패킹되지 않았을 때 멈추려면 JSON 출력을 [jq](https://jqlang.org/)로 확인하세요.

```bash
repomix --quiet --style json -o repomix-output.json &&
  jq -e '.files | length > 0' repomix-output.json > /dev/null || exit 1
```

`jq -e`는 결과가 `false`이면 종료 코드 1로 끝납니다. 이 예시에서는 `jq`가 출력 파일을 하나만 읽으므로 설정 파일에 `output.splitOutput`을 지정하지 마세요.

파일을 하나씩 다른 프로그램에 넘기려면 한 줄에 JSON 객체 하나씩 나오도록 변환하세요.

```bash
set -o pipefail
repomix --stdout --style json |
  jq -c '.files | to_entries[] | {path: .key, content: .value}'
```

```json
{"path":"docs/a.md","content":"Doc"}
{"path":"src/util.ts","content":"export const hi = \"hi\";"}
```

JSON 필드와 다른 `jq` 명령은 [출력 형식](/ko/guide/output#json-형식)에 있습니다.

## 버전 고정하기

새 버전에서는 출력이 달라질 수 있으니 테스트한 버전을 지정하세요.

- **npx**: `npx --yes repomix@1.20.0`
- **Node.js 프로젝트**: `npm install --save-dev --save-exact repomix@1.20.0`으로 설치한 뒤 `npx repomix` 실행
- **Docker**: `ghcr.io/yamadashy/repomix:1.20.0`. 사용법은 [설치](/ko/guide/installation#docker-설치)와 같지만, 터미널이 필요한 `-it`는 빼세요

## 대화형 프롬프트 피하기

터미널에서 `npx`는 [패키지를 내려받기 전에 확인을 요청합니다](https://docs.npmjs.com/cli/v11/commands/npx). `--yes`를 붙이면 묻지 않습니다.

디렉터리를 패킹할 때 Repomix는 아무것도 묻지 않습니다. 예외는 다음과 같습니다.

- `--init`은 항상 질문합니다. 자신의 컴퓨터에서 한 번 실행하고 설정 파일을 커밋하세요.
- `--skill-generate`는 스킬을 저장할 위치를 묻습니다. [`--skill-output`을 지정하세요](/ko/guide/agent-skills-generation#비대화형-사용). 그 디렉터리가 이미 있으면 명령이 실패합니다. `--force`를 추가하면 먼저 그 디렉터리를 삭제합니다.
- `--remote-trust-config`는 설정을 확인하도록 요청할 수 있습니다. [프롬프트가 생략되는 경우](/ko/guide/security#프롬프트가-생략되는-경우)를 참고하세요.
- Repomix의 이전 이름인 Repopack의 파일이 남아 있으면 마이그레이션할지 묻습니다. 터미널에서 한 번 처리해 두세요.

## GitLab CI

저장소를 패킹하고 결과를 일주일 뒤 만료되는 아티팩트로 보관하는 작업입니다. `.gitlab-ci.yml`에 추가하세요.

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml
  artifacts:
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

작업 로그에 요약이 남도록 `--quiet`는 넣지 않았습니다. 저장소의 설정 파일도 적용되어 다른 값이 지정될 수 있으므로 출력 형식과 파일 이름을 명령에 적었습니다.

[보안 검사](/ko/guide/security)에서 비밀 정보가 발견된 파일은 출력에서 제외되지만, 아티팩트를 공유하기 전에 출력을 확인하세요.

GitLab은 기본적으로 각 브랜치의 최신 파이프라인 아티팩트를 만료 후에도 보관합니다. 이 동작과 다른 설정은 GitLab 문서의 [Job artifacts](https://docs.gitlab.com/ci/jobs/job_artifacts/)에 설명되어 있습니다.

## 출력이 너무 크면 실패 처리하기

`--token-budget`을 사용하면 출력의 토큰 수가 허용한 한도를 넘을 때 명령이 실패합니다. 파일을 남기지 않고 크기만 확인하려면 표준 출력을 버리세요.

```bash
npx --yes repomix@1.20.0 --stdout --token-budget 100000 > /dev/null
```

Unix 셸을 사용하는 CI 작업이라면 어디서나 쓸 수 있습니다. Git의 `pre-push` 훅 마지막 줄에 넣으면 한도를 넘었을 때 푸시를 막습니다. 출력 분할과 `--stdout`은 함께 쓸 수 없으므로, 이렇게 확인할 때는 설정 파일에 `output.splitOutput`을 지정하지 마세요.

위의 GitLab 작업에서 크기를 확인하려면 그 명령에 옵션을 추가하세요. GitLab은 기본적으로 성공한 작업의 아티팩트만 업로드하므로, 한도를 넘은 출력을 살펴보고 싶다면 `when: always`도 지정하세요.

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml --token-budget 100000
  artifacts:
    when: always
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

[다른 인코딩을 선택](/ko/guide/command-line-options#토큰-수-옵션)하지 않으면 토큰은 `o200k_base`로 셉니다. 출력을 줄이는 방법은 [FAQ](/ko/guide/faq#토큰-사용량-줄이기)를 참고하세요.

## 관련 자료

- [명령행 옵션](/ko/guide/command-line-options) - 모든 옵션을 한곳에서 확인
- [설정](/ko/guide/configuration) - 내 컴퓨터와 CI가 함께 쓰는 파일에 옵션 저장
- [GitHub Actions](/ko/guide/github-actions) - GitHub용 Repomix 액션
