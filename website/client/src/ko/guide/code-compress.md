---
title: "코드 압축: AI에 보내는 토큰 수 줄이기"
description: "AI에 보내는 코드의 토큰 수를 최대 70% 줄일 수 있습니다. Repomix 코드 압축은 import, 시그니처, 타입 같은 구조를 남기고 함수 본문을 대부분 생략합니다."
---

# 코드 압축

코드 압축은 코드의 구조를 남기고 구현의 대부분을 생략하여 AI에 보내는 토큰 수를 줄입니다. 모델이 코드베이스가 어떻게 구성되어 있는지 파악해야 하지만 모든 줄을 볼 필요는 없을 때 사용하세요. 버그를 찾거나 함수를 다시 작성할 때처럼 모델이 로직을 읽어야 하는 작업에는 적합하지 않습니다.

> [!NOTE]
> 이것은 실험적인 기능으로, 사용자 피드백과 실제 사용 사례를 바탕으로 지속적으로 개선될 예정입니다.

## 기본 사용법

`--compress` 플래그를 사용하여 코드 압축을 활성화합니다:

```bash
repomix --compress
```

원격 저장소에서도 사용할 수 있습니다:

```bash
repomix --remote user/repo --compress
```

## 작동 방식

Repomix는 각 파일을 Tree-sitter로 분석하여 선언은 남기고, 함수 안의 코드는 대부분 생략합니다.

유지되는 요소:
- import 문
- 함수와 메서드 시그니처
- 클래스, 인터페이스, 타입과 그 필드
- 상수와 enum 값
- 배열이나 객체처럼 여러 줄에 걸친 값의 첫 줄
- 주석(함수 안의 주석도 대부분 유지)

제거되는 요소:
- 함수와 메서드 본문
- 반복문과 조건문
- 대부분의 지역 변수
- 여러 줄에 걸친 값의 나머지 줄

`⋮----`는 추출된 부분들을 구분합니다.

### 언어별 차이

위 목록은 일반적인 결과입니다. 예를 들어 한 줄로 작성된 함수는 전체가 유지될 수 있습니다.

- **JavaScript와 TypeScript**: 최상위 상수는 export된 것만 유지됩니다. 이름이 있는 함수 선언과 화살표 함수는 export 여부와 관계없이 유지됩니다.
- **Python**: 지역 변수에 대한 할당문도 대부분 첫 줄까지 유지됩니다.
- **Go와 Elixir**: 패키지 변수와 모듈 속성의 값은 여러 줄이어도 보통 전부 유지됩니다.
- **Kotlin**: 상수와 프로퍼티는 값을 제외하고 유지됩니다.
- **Lua**: 숫자나 문자열 같은 단순한 지역 상수는 생략됩니다.
- **CSS**: 선택자는 유지됩니다. 별도의 줄에 작성된 선언은 생략됩니다.

### 예시

원본 TypeScript 코드:

```typescript
import { ShoppingItem } from './shopping-item';

export const TAX_RATE = 0.1;

export const SHIPPING_FEES = {
  standard: 5,
  express: 15,
};

export enum Status {
  Pending = 'pending',
  Paid = 'paid',
}

/**
 * Calculate the total price of shopping items
 */
const calculateTotal = (
  items: ShoppingItem[]
) => {
  let total = 0;
  for (const item of items) {
    total += item.price * item.quantity;
  }
  return total;
}

// Shopping item interface
interface Item {
  name: string;
  price: number;
  quantity: number;
}
```

압축 후:

```typescript
import { ShoppingItem } from './shopping-item';
⋮----
export const TAX_RATE = 0.1;
⋮----
export const SHIPPING_FEES = {
⋮----
export enum Status {
  Pending = 'pending',
  Paid = 'paid',
}
⋮----
/**
 * Calculate the total price of shopping items
 */
const calculateTotal = (
  items: ShoppingItem[]
) =>
⋮----
// Shopping item interface
interface Item {
  name: string;
  price: number;
  quantity: number;
}
```

## 토큰 절감량

압축하면 언어와 코드 스타일에 따라 코드의 토큰 수를 최대 70% 줄일 수 있습니다. 이 수치는 대략적인 기준일 뿐 고정된 상한이 아니며, 저장소 전체를 패킹하면 대부분 이보다 적게 줄어듭니다.

오픈 소스 저장소 10개를 `--compress` 사용 여부에 따라 전체 패킹해 비교한 결과, 9개에서 35~65%가 줄었습니다. 나머지 하나인 LocalSend는 23% 줄었는데, Dart 코드의 대부분이 자동 생성된 번역 파일이기 때문입니다.

테스트 파일은 다른 코드보다 더 많이 줄어드는 경우가 많습니다. 지원되지 않는 언어의 파일은 줄어들지 않습니다. 자신의 프로젝트에서 효과를 확인하려면 `--compress`를 사용할 때와 사용하지 않을 때의 총 토큰 수를 비교해 보세요.

## 지원되는 언어

C, C++, C#, CSS, Dart, Elixir, Go, Java, JavaScript, Kotlin, Lua, PHP, Python, Ruby, Rust, Solidity, Swift, TSX, TypeScript, Vue

Repomix는 파일 확장자로 언어를 판별합니다.

Vue 파일에서는 `script`, `style`, `template` 블록을 각각 처리합니다. 다른 언어로 작성된 파일은 전체 내용이 출력에 포함됩니다.

## 설정

설정 파일에서 압축을 활성화할 수 있습니다:

```json
{
  "output": {
    "compress": true
  }
}
```

[GitHub Actions용 Repomix 액션](/ko/guide/github-actions)은 기본적으로 코드를 압축합니다. 압축을 끄려면 `compress: false`를 설정하고, 설정 파일의 `output.compress`와 `output.patterns`에서도 켜져 있지 않은지 확인하세요.

## 사용 사례

코드 압축은 다음과 같은 경우에 특히 유용합니다:
- 코드 구조와 아키텍처 분석
- LLM 처리를 위한 토큰 수 감소
- 고수준 문서 작성
- 코드 패턴과 시그니처 이해
- API와 인터페이스 설계 공유

## 관련 옵션

압축은 다음 옵션들과 함께 사용할 수 있습니다:
- `--remove-comments`: 코드 주석 제거 ([주석 제거](/ko/guide/comment-removal) 참조)
- `--remove-empty-lines`: 빈 줄 제거
- `--output-show-line-numbers`: 출력에 줄 번호 추가

## 관련 리소스

- [주석 제거](/ko/guide/comment-removal) - 주석을 제거하여 토큰 수를 더 줄이기
- [설정](/ko/guide/configuration) - 설정 파일에서 `output.compress` 설정
- [명령행 옵션](/ko/guide/command-line-options) - 전체 CLI 레퍼런스
