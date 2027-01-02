---
title: Repomix 시작하기
description: "Repomix로 코드베이스를 파일 하나로 만들어 ChatGPT, Claude, Gemini에 첨부하고 첫 질문을 해 보세요. 파일이 너무 클 때의 대처 방법도 설명합니다."
---

# Repomix 시작하기

<script setup>
import HomeBadges from '../../../components/HomeBadges.vue'
import YouTubeVideo from '../../../components/YouTubeVideo.vue'
import { VIDEO_IDS } from '../../../utils/videos'
</script>

Repomix는 전체 저장소를 AI 친화적인 단일 파일로 패키징하는 도구입니다. ChatGPT, Claude, Gemini, Grok, DeepSeek, Perplexity, Gemma, Llama 등의 대규모 언어 모델(LLM)에 코드베이스를 제공하는 데 도움이 되도록 설계되었습니다.

<YouTubeVideo :videoId="VIDEO_IDS.REPOMIX_DEMO" />

<HomeBadges />

<br>
<llm-exclude>
<!--@include: ../../shared/sponsors-section.md-->
</llm-exclude>

## 빠른 시작

프로젝트 디렉토리에서 다음 명령을 실행하세요.

```bash
npx repomix@latest
```

이게 전부입니다! AI 친화적인 형식으로 전체 저장소를 포함하는 `repomix-output.xml` 파일이 생성됩니다.

## 코드베이스를 ChatGPT, Claude, Gemini에 전달하기 {#give-your-codebase-to-an-ai}

파일을 첨부할 수 있는 AI 채팅이라면 방법은 모두 같습니다.

1. **코드를 패키징합니다.** 프로젝트에서 `npx repomix@latest`를 실행합니다. GitHub에 있는 저장소라면 [repomix.com이나 저장소 URL](/ko/guide/remote-repository-processing)을 사용할 수도 있습니다.
2. **파일을 첨부합니다.** 새 대화를 시작하고 repomix.com에서 다운로드한 파일이나 `repomix-output.xml`을 첨부합니다. 코드베이스 전체는 대개 메시지 입력창에 넣기에는 너무 길기 때문에 붙여넣지 마세요.
3. **원하는 것을 말합니다.** 작업을 명시하고, 답변을 확인할 수 있도록 파일 경로를 요청하세요.

   ```text
   첨부한 파일에는 제 저장소 전체가 파일 하나로 패키징되어 있습니다.
   이메일을 통한 비밀번호 재설정 기능을 추가하고 싶습니다.
   어떤 파일을 변경해야 하며, 그 이유는 무엇인가요? 파일 경로를 알려 주세요.
   아직 코드는 작성하지 마세요.
   ```

도구가 `.xml` 파일을 받지 않으면 `--style plain -o repomix-output.txt`로 `.txt` 파일을, `--style markdown -o repomix-output.md`로 `.md` 파일을 만드세요.

**작은 파일 몇 개라면** 대신 붙여넣어도 됩니다. `--copy`를 사용하면 결과가 클립보드에도 복사됩니다.

```bash
npx repomix@latest --include "src/auth/**" --copy
```

**파일이 너무 크면** `--include`로 질문과 관련된 폴더만 패키징하세요. 다른 방법은 [생성된 파일이 너무 큽니다](/ko/guide/faq#생성된-파일이-너무-큽니다-어떻게-해야-하나요)에 정리되어 있습니다.

지원하는 파일 형식과 크기 제한은 도구와 요금제에 따라 다릅니다. [ChatGPT](https://help.openai.com/ko-kr/articles/8555545-uploading-files-audio-and-videos-to-chatgpt), [Claude](https://support.claude.com/ko/articles/8241126), [Gemini](https://support.google.com/gemini/answer/14903178?hl=ko)의 공식 도움말을 확인하세요.

파일을 첨부하면 그 내용이 해당 서비스로 전송됩니다. `repomix` 명령은 알려진 종류의 비밀 정보가 발견된 파일을 제외하지만 모든 비밀 정보를 찾아내지는 못하므로, 비공개 코드를 공유하기 전에 파일을 확인하세요. [보안](/ko/guide/security)을 참고하세요.

AI는 전체 코드베이스를 분석하고 포괄적인 인사이트를 제공합니다.

![Repomix 파일 사용 예시 1](/images/docs/repomix-file-usage-1.png)

특정 변경 사항을 논의할 때 AI가 코드 생성을 도울 수 있습니다. Claude의 Artifacts와 같은 기능을 사용하면 상호 의존적인 여러 파일을 받을 수도 있습니다.

![Repomix 파일 사용 예시 2](/images/docs/repomix-file-usage-2.png)

## 왜 Repomix인가요?

Repomix는 ChatGPT, Claude, Gemini, Grok 등 원하는 구독 서비스와 자유롭게 사용할 수 있으며, Repomix 자체에는 추가 비용이 없습니다. 코드베이스 전체를 컨텍스트로 제공하기 때문에 파일을 일일이 탐색할 필요 없이, 더 빠르고 정확한 분석이 가능합니다.

코드베이스 전체를 컨텍스트로 활용하면 구현 계획 수립, 버그 조사, 서드파티 라이브러리 보안 점검, 문서 생성 등 다양한 작업에 Repomix를 활용할 수 있습니다.

## 핵심 기능

- **AI 최적화 출력**: AI가 처리하기 쉬운 형식으로 코드베이스를 정리합니다
- **토큰 카운팅**: LLM 컨텍스트 제한에 맞춰 토큰 사용량을 추적합니다
- **Git 연동**: `.gitignore`와 `.git/info/exclude` 파일을 자동으로 반영합니다
- **보안 중심**: 민감한 정보를 자동으로 감지합니다
- **다양한 출력 형식**: 일반 텍스트, XML, Markdown 중에서 선택할 수 있습니다

## 다음 단계

- [설치 가이드](/ko/guide/installation): Repomix를 설치하는 다양한 방법
- [사용 가이드](/ko/guide/usage): 기본 및 고급 기능에 대해 알아보기
- [구성](/ko/guide/configuration): 필요에 맞게 Repomix를 사용자 정의하기
- [보안 기능](/ko/guide/security): 보안 검사에 대해 알아보기
- [출력 형식](/ko/guide/output): AI 모델에 가장 적합한 출력 형식 선택
- [MCP 서버](/ko/guide/mcp-server): AI 어시스턴트와 Repomix를 직접 통합

## 커뮤니티

[Discord 커뮤니티](https://discord.gg/wNYzTwZFku)에 참여하세요:
- Repomix에 대한 도움 받기
- 경험 공유
- 새로운 기능 제안
- 다른 사용자와 소통

## 지원

버그를 발견했거나 도움이 필요하신가요?
- [GitHub에 이슈 열기](https://github.com/yamadashy/repomix/issues)
- Discord 서버에 참여하기
- [문서 확인하기](https://repomix.com)
