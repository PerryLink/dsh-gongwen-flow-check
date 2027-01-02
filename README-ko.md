# dsh-gongwen-flow-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 축1 실행 격리: Plugin Local-Only · 축2 E2E 데이터 경계: `Egress: Unknown (Host-Managed)`
<!-- /automd:compat -->

## 개요

`dsh-gongwen-flow-check`는 문서 담당자 및 사무 인력을 위한 오프라인 읽기 전용 DeepSeek Harness(DSH) 플러그인입니다. JSON/YAML 접수·처리 대장을 읽어 중판발〔2012〕14호와 내장 규칙 팩 `rules/gongwen-flow-check.yaml`(`GF-001`–`GF-006`)을 기준으로 담당자 기재, 접수·완료일 순서, 대장 기재 기한 `dueAt`, 기관 상태 어휘, 문서번호 유일성 및 헤더 선언을 행·컬럼 단위로 검증합니다.

![dsh-gongwen-flow-check 도구 카드](docs/assets/dsh-gongwen-flow-check-tool-card-2026-12-13.png)

## 빠른 시작

### 1. 플러그인 설치

```bash
dsh plugin --profile <name> add dsh-gongwen-flow-check
```

### 2. 오프라인 빠른 검증 실행

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

예상 출력: `warn` 1건(`GF-001` 1행 담당자 누락) 및 `skipped` 1건(`GF-004` 상태 목록 미설정).

![빠른 시작 실행 스크린샷](docs/assets/quickstart.png)

## 핵심 기능

- **6개 처리 대장 규칙(`GF-001`–`GF-006`)**: 담당자 필수, `receivedAt <= doneAt` 순서, 대장 기재 `dueAt` 대조, 기관 `status` 어휘(`GF-004`), 문서번호 유일성, 헤더 필드를 점검합니다.
- **원문 인용 추적성 및 신중한 등급 상한**: 10개 인용문이 모두 중판발〔2012〕14호 원문과 대조(기준선 0)되며 심각도는 `warn` / `info` 상한을 유지합니다.
- **임의 기한 추정 금지**: `dueAt` 미기재 또는 `GF-004` 미설정 항목은 `skipped[]`에 명시 기록합니다.
- **엄격한 날짜 파싱**: `YYYY-MM-DD`와 `YYYY-MM-DD HH:mm`을 파싱하며 비표준 날짜는 `warnings`와 함께 명시 보고합니다.

## 동작 방식

![dsh-gongwen-flow-check 흐름도](docs/assets/dsh-gongwen-flow-check-flow-v5-light.svg)

1. `file` 경로 또는 인라인 `material`에서 JSON/YAML 대장을 읽기 전용으로 로드합니다.
2. 헤더 7개 컬럼과 처리 단계 8개 컬럼을 정규화하면서 원본 컬럼명을 유지합니다.
3. `GF-001`–`GF-006`을 평가해 차이는 `issues[]`로, 미설정/미실행 규칙은 `skipped[]`로 출력합니다.
4. `markdown`, `reportJson`, `summary`를 반환합니다.

## 명령어, 도구 및 UI

읽기 전용 도구(`R0`) 1개를 등록합니다:

| 도구 | 권한 등급 | 주요 용도 |
| --- | --- | --- |
| `gongwen_flow_check` | `R0`(읽기 전용) | 로컬 JSON/YAML 공문 처리 대장을 검증해 행별 차이 보고서 및 요약 반환 |

전체 파라미터와 6개 규칙은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 구성

주요 플러그인 구성 옵션은 다음과 같습니다:

| 옵션 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/gongwen-flow-check.yaml` | YAML 규칙 팩 상대 경로 |
| `disabledRules` | `string[]` | `[]` | 비활성화할 규칙 ID 목록(`skipped` 기록) |
| `onlyRules` | `string[]` | `[]` | 실행할 규칙 ID 허용 목록(비어 있으면 전체 실행) |
| `skipNotes` | `string` | `""` | 각 `skipped` 사유에 덧붙일 기관 메모 |
| `timeoutMs` | `number` | `120000` | 타임아웃 예산(밀리초) |

규칙별 파라미터 예시는 [docs/configuration.md](docs/configuration.md)를 확인하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **읽기 전용 및 오프라인**: 원본 수정, 디스크 쓰기, 네트워크 호출, 외부 모델 호출을 수행하지 않습니다.
- **기한 초과 책임 판정 없음**: `GF-003`은 대장 기재 `dueAt`과의 일치 여부만 비교합니다.
- **공문서 서식 미검사**: GB/T 9704 조판·레이아웃은 검사하지 않습니다.
- **월클록 날짜 비교**: 시간대 변환 없이 입력 문자열 그대로 비교합니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 지원)
- **Node.js**: `^24.22.3 || >=26.13.1`(순수 ESM)
- **참조 기준**: 당정기관 공문처리공작조례(중판발〔2012〕14호)

## 확장 및 고급 사용법

- **기관 상태 어휘 설정**: `rules/gongwen-flow-check.yaml`을 복사해 `GF-004` `values`를 설정하고 `rulesFile`로 지정하세요.
- **핵심 규칙 집중 실행**: `onlyRules`로 필요한 규칙만 실행할 수 있습니다.
- **제거**: `dsh plugin --profile <name> remove dsh-gongwen-flow-check`.

## FAQ

**1. `dueAt`이 비어 있으면 기본 일수로 지연을 판정하나요?**
아니요. `GF-003`은 일수를 임의 추정하지 않고 `skipped[]`에 기록합니다.

**2. `2026年3月2日` 같은 날짜가 파싱 불가로 보고되는 이유는 무엇인가요?**
표준 `YYYY-MM-DD`와 `YYYY-MM-DD HH:mm`만 허용해 내보내기 단계에서 날짜 형식을 정규화하도록 안내하기 위함입니다.

**3. 대장 데이터가 외부 서버로 전송되나요?**
아니요. 모든 파싱과 규칙 평가는 로컬 메모리에서 수행됩니다.

## 생태계 및 상호운용성

`dsh-gongwen-word-check`, `dsh-archive-check`, `dsh-rulefile-check`와 함께 사용할 수 있습니다. 전체 카탈로그는 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, `check:lockfile`을 실행합니다.

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.
