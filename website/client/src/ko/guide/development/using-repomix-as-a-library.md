---
title: Repomix를 라이브러리로 사용하기
description: Repomix를 Node.js 라이브러리로 사용해 로컬 디렉터리나 원격 저장소를 패키징하고 core API에 접근하며 AI 친화적 코드베이스 출력을 애플리케이션에 통합합니다.
---

# Repomix를 라이브러리로 사용하기

Repomix를 CLI 도구로 사용하는 것 외에도 Node.js 애플리케이션에 직접 기능을 통합할 수 있습니다.

## 설치

프로젝트에 Repomix를 의존성으로 설치하세요:

```bash
npm install repomix
```

## 기본 사용법

`runCli`에 패키징할 디렉터리의 경로를 담은 배열, 작업 디렉터리, 옵션을 순서대로 전달합니다.

```typescript
import { runCli, type CliOptions } from 'repomix';

// 사용자 정의 옵션으로 현재 디렉토리 처리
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

`version: true`와 같은 옵션을 지정하면 `runCli`가 값을 반환하지 않으므로 이 예제에서는 `?.`를 사용합니다.

`result.packResult`에는 처리된 파일에 대한 다음 정보가 포함됩니다:
- `totalFiles`: 처리된 파일 수
- `totalCharacters`: 총 문자 수
- `totalTokens`: 총 토큰 수(LLM 컨텍스트 제한에 유용)
- `fileCharCounts`: 파일별 문자 수
- `fileTokenCounts`: 파일별 토큰 수

로컬 디렉터리를 처리할 때 `runCli`는 CLI와 마찬가지로 설정 파일도 불러옵니다. 기본적으로 작업 디렉터리의 설정 파일을 사용하고, 없으면 전역 설정 파일을 사용합니다. 설정 파일과 전달한 옵션이 어떻게 결합되는지는 [설정](/ko/guide/configuration)을 참조하세요.

## 원격 저장소 처리

원격 저장소를 다운로드하고 패키징하려면 `remote` 옵션에 저장소 URL을 지정하세요.

```typescript
import { runCli, type CliOptions } from 'repomix';

// GitHub 저장소 다운로드 및 처리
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
> 보안상의 이유로, 원격 저장소의 설정 파일은 기본적으로 로드되지 않습니다. 원격 저장소의 설정을 신뢰하려면 옵션에 `remoteTrustConfig: true`를 추가하거나, 환경 변수 `REPOMIX_REMOTE_TRUST_CONFIG=true`를 설정하세요.

## 핵심 컴포넌트 사용

더 많은 제어를 위해 Repomix의 저수준 API를 직접 사용할 수 있습니다:

```typescript
import { mergeConfigs, searchFiles, collectFiles, processFiles, TokenCounter } from 'repomix';

async function analyzeFiles(directory: string) {
  // 파일 찾기 및 수집
  const config = mergeConfigs(directory, {}, {});
  const { filePaths } = await searchFiles(directory, config);
  const { rawFiles } = await collectFiles(filePaths, directory, config);
  const processedFiles = await processFiles(rawFiles, config, () => {});

  // 토큰 계산
  const tokenCounter = new TokenCounter('o200k_base');
  await tokenCounter.init();

  // 분석 결과 반환
  return processedFiles.map(file => ({
    path: file.path,
    tokens: tokenCounter.countTokens(file.content)
  }));
}
```

## 번들링

Rolldown이나 esbuild 같은 도구로 repomix를 번들링할 때, 일부 의존성은 external로 유지해야 하며 WASM 파일을 복사해야 합니다:

**External 의존성 (번들 불가):**
- `tinypool` - 파일 경로를 사용하여 워커 스레드 생성

**복사해야 할 WASM 파일:**
- `web-tree-sitter.wasm` → 번들된 JS와 동일한 디렉토리 (코드 압축 기능에 필요)
- Tree-sitter 언어 파일 → `REPOMIX_WASM_DIR` 환경 변수로 지정된 디렉토리

실제 예제는 [website/server/scripts/bundle.mjs](https://github.com/yamadashy/repomix/blob/main/website/server/scripts/bundle.mjs)를 참조하세요.

## 실제 사례

Repomix 웹사이트([repomix.com](https://repomix.com))는 원격 저장소를 처리하기 위해 라이브러리로 Repomix를 사용합니다. [website/server/src/domains/pack/remoteRepo.ts](https://github.com/yamadashy/repomix/blob/main/website/server/src/domains/pack/remoteRepo.ts)에서 구현을 확인할 수 있습니다. 
