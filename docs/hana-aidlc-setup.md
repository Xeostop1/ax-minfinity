# 은행사별 크롤링 AI-DLC 공동 세팅

목적: 나는 Codex로 하나캐피탈, 은영님은 Claude Code로 농협 수집을 담당함. 공통 기준은 공유하고 은행사별 개발은 따로 진행함.

현재 상태: 세팅 안내 작성됨. 실제 각자 프로젝트의 설치·공유 설정은 아래 순서대로 진행해야 함.

## 1. 내가 먼저 할 것 — Codex

- [ ] 하나캐피탈 코드가 있는 `car_check` Git 저장소 주소 확인함.
- [ ] 현재 작업을 커밋하고 원격 저장소에 올림. 공통 기준을 공유할 저장소 또는 문서 위치 정함. 같은 저장소 사용 여부는 실제 프로젝트 구성에 맞춰 정함.
- [ ] 내 PC에 Codex CLI 설치·로그인 확인함. Codex 앱만 설치된 경우 CLI는 별도 확인함.
- [ ] 일반 PowerShell에서 아래 명령 실행함.

```powershell
irm https://github.com/awslabs/aidlc-workflows/releases/latest/download/install.ps1 | iex
```

PowerShell 다시 열고 실행함.

```powershell
cd C:\Users\hns\Desktop\gitclone\car_check
codex --version
aidlc version
aidlc config --harness codex
aidlc doctor
```

- Codex CLI는 공식 안내 기준 0.145.0 이상 필요함.
- 설정에서 모델 제공자는 기존 설정 유지함.
- 설치 후 Codex 재시작함. 프로젝트 훅 신뢰 요청은 생성된 명령 확인 후 승인함.
- Codex 채팅창에 아래 입력함. 터미널 명령 아님.

```text
$aidlc --doctor
```

## 2. 내가 공통 기준 만들 것

Codex에서 아래 요청 실행함.

```text
여러 은행사의 크롤러를 분담 개발할 예정임.
나는 Codex로 하나캐피탈, 은영님은 Claude Code로 농협 담당함.

기존 코드와 문서를 확인한 뒤 아래 문서를 작성해줘.
1. docs/team-workflow.md: 요청 정리 → 영향 분석 → 수정 → 테스트 → 문서화 순서
2. docs/banks/hana.md: 하나캐피탈 실행 방법, 요구사항, 진행 상태, 테스트 결과
3. docs/banks/nh.md: 농협 담당자가 채울 동일 양식. 모르는 내용은 미확인으로 표시
4. docs/data-format.md: 공통 수집 항목·자료형·단위·오류 기록 형식 초안
은행사별 로그인·인증·수집 순서·예외 처리는 각 은행 문서에 분리해줘.
공통 데이터 형식은 기존 코드를 조사해 제안하고 두 사람이 확인 전 확정하지 마.

두 도구가 team-workflow.md를 읽도록 기존 AGENTS.md와 CLAUDE.md에
짧은 안내를 추가해줘. 기존 지침과 AI-DLC 생성 영역은 보존해줘.
아직 제품 코드는 수정하지 말고 문서만 작성해줘.
계정·비밀번호·인증번호는 문서에 넣지 마.
```

- [ ] 작성된 문서와 생성된 설정 차이 확인함.
- [ ] 공유할 설정·문서만 커밋하고 원격 저장소에 올림. 개인 인증·로컬 설정은 제외함.
- [ ] 은영님에게 공통 문서 위치와 사용 버전 전달함. 별도 저장소라면 공통 문서만 동일 버전으로 반영함.

## 3. 은영님이 할 것 — Claude Code

- [ ] Git과 Claude Code 설치·로그인 확인함.
- [ ] 농협 코드 저장소를 본인 PC에 내려받음. 이미 있으면 작업 저장 후 최신 변경 가져옴. 공통 기준 문서도 반영함.
- [ ] 일반 PowerShell에서 AI-DLC 설치함.

```powershell
irm https://github.com/awslabs/aidlc-workflows/releases/latest/download/install.ps1 | iex
```

PowerShell 다시 열고 실행함. 아래 경로는 본인 PC의 실제 폴더로 바꿔야 함.

```powershell
cd "본인 PC의 농협 프로젝트 폴더 경로"
claude --version
aidlc version
aidlc config --harness claude
aidlc doctor
claude
```

- 설정에서 모델 제공자는 기존 설정 유지함.
- 두 사람의 `aidlc version` 결과 같게 맞춤.
- Claude Code 채팅창에 아래 입력함.

```text
/aidlc --doctor
```

이어서 아래 요청 입력함.

```text
나는 농협 크롤러 담당이고 다른 담당자는 하나캐피탈 개발 중임.
공유받은 team-workflow.md와 data-format.md를 읽어줘.
농협 코드를 확인하고 docs/banks/nh.md에 실행 방법, 요구사항,
진행 상태, 테스트 결과와 미확인 사항을 정리해줘.
기존 CLAUDE.md에 공통 기준과 농협 문서를 읽도록 안내를 추가해줘.
기존 지침과 AI-DLC 생성 영역은 보존해줘.
아직 코드는 수정하지 마.
```

- [ ] Claude용 설정 변경을 별도 브랜치에 커밋·푸시함.
- [ ] 농협 담당 브랜치에 반영함. 공통 기준을 변경한 경우 둘이 검토 후 공유함.

## 4. 각자 처음 해볼 작업

첫 과제: 각 담당 은행에서 수집 결과 한 건을 공통 형식으로 저장하고 검증함.

| 순서 | 나 — 하나캐피탈·Codex | 은영님 — 농협·Claude Code |
| --- | --- | --- |
| 요청 정리 | 하나캐피탈 수집 조건 정리함 | 농협 수집 조건 정리함 |
| 코드 분석 | 하나캐피탈 관련 코드 분석함 | 농협 관련 코드 분석함 |
| 수정·테스트 | 하나캐피탈 코드 수정·시험함 | 농협 코드 수정·시험함 |
| 기록 | banks/hana.md에 결과 기록함 | banks/nh.md에 결과 기록함 |
| 함께 확인 | 두 결과의 항목·자료형·단위가 맞는지 비교함 | 누락·은행사별 차이를 확인함 |

공통 형식 예시: 은행사, 상품, 수집 시각, 견적 조건, 금액, 성공 여부임. 실제 필수 항목과 단위는 둘이 합의해야 함.

## 5. 같이 지킬 기준

- 각자 PC·작업 브랜치에서 담당 은행사 개발함.
- 같은 저장소라면 은행사별 코드·문서·AI-DLC 작업을 구분함. 별도 저장소라면 공통 기준 문서 버전 맞춤.
- 로그인·인증·화면 조작·예외 처리는 은행사별로 관리함.
- 수집 결과 형식·오류 기록·완료 기준은 공통으로 맞춤.
- 공통 모듈·공통 형식 변경은 먼저 상대에게 영향 확인함.
- 서로의 은행사 구현을 기다릴 필요 없음. 공통 코드와 같은 작업 기록의 동시 수정은 피함.
- AI 채팅은 자동 공유되지 않음. Git에 저장한 코드·문서·시험 결과를 공유함.
- 모의 테스트 통과와 실제 은행사·VM 동작 확인을 구분함.
- 클라우드 이전은 별도 과제로 관리함.

## 세팅 완료 기준

- [ ] 내 Codex에서 `$aidlc --doctor` 실행 결과 확인됨.
- [ ] 은영님 Claude에서 `/aidlc --doctor` 실행 결과 확인됨.
- [ ] 둘 다 같은 공통 기준을 읽고 담당 은행사의 작업 범위 설명 가능함.
- [ ] 각 은행사에서 수집 결과 한 건 저장·시험 후 공통 형식 일치 확인함.

참고: Windows·CLI 기준 안내임. 실제 설정 파일은 설치 버전에 따라 달라질 수 있음.

- [공식 설치 안내](https://awslabs.github.io/aidlc-workflows/guide/01-getting-started/)
- [Codex 설정 안내](https://awslabs.github.io/aidlc-workflows/guide/harnesses/codex-cli/)
