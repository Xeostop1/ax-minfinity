# 하나캐피탈 AI-DLC 공동 세팅

목적: 나는 Codex, 은영님은 Claude Code를 사용하며 같은 기준으로 개발함.

현재 상태: 세팅 안내 작성됨. 실제 car_check 설치·공유 설정은 아래 순서대로 진행해야 함.

## 1. 내가 먼저 할 것 — Codex

- [ ] 하나캐피탈 코드가 있는 `car_check` Git 저장소 주소 확인함.
- [ ] 현재 작업을 커밋하고 원격 저장소에 올림. 은영님에게 저장소 접근 권한 제공함.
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
하나캐피탈 car_check를 은영님과 공동 개발할 예정임.
나는 Codex, 은영님은 Claude Code 사용함.

기존 코드와 문서를 확인한 뒤 아래 문서를 작성해줘.
1. docs/team-workflow.md: 요청 정리 → 영향 분석 → 수정 → 테스트 → 문서화 순서
2. docs/current-state.md: 실행 방법, 개발 환경, 현재 동작, 미확인 사항
3. docs/handoff.md: 변경 내용, 테스트 결과, 남은 작업, 다음 담당자

두 도구가 team-workflow.md를 읽도록 기존 AGENTS.md와 CLAUDE.md에
짧은 안내를 추가해줘. 기존 지침과 AI-DLC 생성 영역은 보존해줘.
아직 제품 코드는 수정하지 말고 문서만 작성해줘.
계정·비밀번호·인증번호는 문서에 넣지 마.
```

- [ ] 작성된 문서와 생성된 설정 차이 확인함.
- [ ] 공유할 설정·문서만 커밋하고 원격 저장소에 올림. 개인 인증·로컬 설정은 제외함.
- [ ] 은영님에게 저장소 주소와 기준 브랜치명 전달함.

## 3. 은영님이 할 것 — Claude Code

- [ ] Git과 Claude Code 설치·로그인 확인함.
- [ ] 전달받은 저장소를 본인 PC에 내려받음. 이미 있으면 작업 저장 후 최신 변경 가져옴.
- [ ] 일반 PowerShell에서 AI-DLC 설치함.

```powershell
irm https://github.com/awslabs/aidlc-workflows/releases/latest/download/install.ps1 | iex
```

PowerShell 다시 열고 실행함. 아래 경로는 본인 PC의 실제 폴더로 바꿔야 함.

```powershell
cd "본인 PC의 car_check 폴더 경로"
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
CLAUDE.md와 docs/team-workflow.md, docs/current-state.md,
docs/handoff.md를 읽어줘.
현재 상태와 내가 이어서 할 일을 짧게 설명해줘.
아직 코드는 수정하지 마.
```

- [ ] Claude용 설정 변경을 별도 브랜치에 커밋·푸시함.
- [ ] 내가 변경 내용을 검토하고 기준 브랜치에 합침.

## 4. 둘이 처음 해볼 작업

첫 과제: “하나캐피탈 수집 실패 로그를 정리하고, 재현 가능한 테스트 한 건 추가”로 시작함.

| 순서 | 내가 할 일 | 은영님이 할 일 |
| --- | --- | --- |
| 요청 정리 | 원하는 결과와 완료 조건 작성함 | 빠진 조건 확인함 |
| 코드 분석 | Codex로 관련 코드와 수정 계획 정리함 | Claude로 계획 검토함 |
| 수정·테스트 | 내 작업 브랜치에서 수정·시험함 | 검토 브랜치에서 결과 확인함 |
| 문서화 | handoff.md에 결과와 남은 일 기록함 | 기록만 읽고 이어받을 수 있는지 확인함 |
| 반영 | 검토 후 기준 브랜치에 합침 | 최신 변경 가져옴 |

이후 작업은 담당자·검토자 바꿔도 됨.

## 5. 같이 지킬 기준

- 같은 Git 저장소 사용하되 각자 PC·작업 브랜치 사용함.
- 같은 파일과 같은 AI-DLC 작업 기록을 동시에 수정하지 않음.
- 작업 시작 전 최신 변경 가져오고, 종료 후 코드·테스트·인수인계 함께 올림.
- AI 채팅은 자동 공유되지 않음. Git에 저장한 코드와 문서로 이어받음.
- 모의 테스트 통과와 실제 VM 동작 확인을 구분함.
- 클라우드 이전은 이 협업 흐름을 확인한 뒤 별도 과제로 진행함.

## 세팅 완료 기준

- [ ] 내 Codex에서 `$aidlc --doctor` 실행 결과 확인됨.
- [ ] 은영님 Claude에서 `/aidlc --doctor` 실행 결과 확인됨.
- [ ] 둘 다 동일한 공통 문서를 읽고 현재 작업 설명 가능함.
- [ ] 작은 변경 한 건을 수정 → 검토 → 테스트 → 인수인계까지 완료함.

참고: Windows·CLI 기준 안내임. 실제 설정 파일은 설치 버전에 따라 달라질 수 있음.

- [공식 설치 안내](https://awslabs.github.io/aidlc-workflows/guide/01-getting-started/)
- [Codex 설정 안내](https://awslabs.github.io/aidlc-workflows/guide/harnesses/codex-cli/)
