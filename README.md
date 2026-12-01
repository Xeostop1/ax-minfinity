# 은영님용 Claude Code + AI-DLC 세팅 안내

Windows 기준임. 아래 순서대로 진행하면 됨.

## 먼저 알아둘 것

- 서하나는 Codex로 하나캐피탈 1개 담당함.
- 은영님은 Claude Code로 나머지 약 12개 은행사 담당함. 정확한 은행사 목록은 확인 후 정함.
- 각자 담당 코드는 따로 개발하고, 수집 결과 형식과 작업 기준은 함께 맞춤.
- 이 저장소는 안내 문서용임. 아래 프로젝트 설정은 **실제 크롤링 코드가 있는 폴더**에서 해야 함.

## 1. PowerShell 열기

윈도우 시작 메뉴 → `PowerShell` 검색 → 실행함. 관리자 권한은 필요 없음.

**명령은 한 줄씩 복사 → 붙여넣기 → Enter 누르면 됨.**

## 2. Claude Code 확인하기

PowerShell에 입력함.

```powershell
claude --version
```

버전 숫자가 나오면 이미 설치된 상태임. 3번으로 이동함.

명령을 찾을 수 없다고 나오면 아래 실행함. Claude Code를 설치하는 명령임.

```powershell
irm https://claude.ai/install.ps1 | iex
```

설치가 끝나면 PowerShell을 닫았다가 다시 열고 `claude --version`으로 확인함.

일반 Claude 웹 채팅만 사용하는 것과 Claude Code 설치는 다른 것임. Claude Code 사용 가능한 계정·로그인도 필요함.

## 3. AI-DLC 도구 설치하기

PowerShell에 아래 입력함. 개발 순서를 돕는 AI-DLC 도구를 설치하는 명령임.

```powershell
irm https://github.com/awslabs/aidlc-workflows/releases/latest/download/install.ps1 | iex
```

설치가 끝나면 PowerShell을 닫았다가 다시 열고 입력함.

```powershell
aidlc version
```

버전 숫자가 나오면 설치 확인된 것임. 이 설치는 PC당 한 번 하면 됨.

## 4. 실제 크롤링 프로젝트 폴더로 이동하기

파일 탐색기에서 **현재 작업할 은행사 코드가 있는 폴더**를 엶.
주소창을 클릭해서 폴더 경로를 복사함.

PowerShell에 아래 형식으로 입력함. 따옴표 안은 복사한 실제 경로로 바꿔야 함.

```powershell
cd "C:\실제경로\크롤링프로젝트"
```

예시 경로를 그대로 입력하면 안 됨. 이 안내 저장소 폴더로 이동하는 것도 아님.

## 5. 프로젝트에 Claude용 AI-DLC 연결하기

기존 변경사항은 먼저 저장·커밋한 뒤 실행함.

```powershell
aidlc config --harness claude
```

- 설정 질문이 나오면 모델 제공자는 `keep current` 선택함. 기존 Claude 로그인 설정 유지한다는 뜻임.
- 선택적 플러그인·MCP는 처음에 필요한 것만 선택해도 됨.
- 프로젝트에 Claude용 설정과 AI-DLC 작업 기록 폴더가 생성됨.
- 설정 후 변경된 파일 목록 확인함.

설정 상태 확인함.

```powershell
aidlc doctor
```

`fail`이 나오면 해당 오류와 안내를 확인함. 처음 실행 전 훅 기록이 없다는 경고는 나올 수 있음.

**여러 은행사가 한 프로젝트에 있으면 해당 폴더에 한 번 설정함.**
**은행사별 프로젝트 폴더가 따로 있으면 각 폴더에서 4~5번 반복함.**

## 6. Claude Code 실행하기

같은 PowerShell에서 입력함.

```powershell
claude
```

처음이면 화면 안내에 따라 로그인함.
프로젝트 신뢰·권한 질문은 현재 폴더와 실행할 내용을 확인한 뒤 진행함.

이제부터 아래 명령은 **PowerShell 명령창이 아니라 실행된 Claude 채팅 입력란**에 입력함.

```text
/aidlc --doctor
```

설정 전에 Claude를 열어 두었다면 종료 후 다시 실행해야 함.

## 7. 첫 작업 시작하기

Claude 채팅에 아래 내용 붙여넣음.

```text
/aidlc
은영님은 하나캐피탈을 제외한 나머지 약 12개 은행사 크롤러 담당임.
서하나는 Codex로 하나캐피탈 1개 담당함.

우선 현재 프로젝트의 코드와 문서를 읽어줘.
확인 가능한 은행사 목록과 실행 방법을 짧게 정리해줘.
은행사명이나 정확한 개수를 추측하지 마.

공유받은 공통 작업 기준과 수집 결과 형식 문서가 있으면 읽어줘.
없으면 없다고 알려주고, 기존 코드 기준으로 초안만 제안해줘.
공통 기준은 두 담당자가 확인하기 전 확정하지 마.

은행사별 요구사항·진행 상태·테스트 결과를 따로 기록하고 싶음.
첫 작업은 담당 은행사 1개를 선택해 수집 결과 한 건을 저장·검증하는 것임.
아직 코드는 수정하지 말고 분석 결과와 작업 계획부터 보여줘.
계정·비밀번호·인증번호는 문서에 넣지 마.
```

처음에는 은행사 한 개로 진행함. 흐름 확인 후 나머지 은행사에 반복 적용함.

## 8. 완료 확인하기

- [ ] `claude --version`에서 버전 확인됨.
- [ ] `aidlc version`에서 버전 확인됨.
- [ ] 실제 코드 폴더에서 Claude용 설정 완료함.
- [ ] Claude 채팅에서 `/aidlc --doctor` 결과 확인함.
- [ ] Claude가 담당 은행사 코드 분석과 첫 작업 계획을 보여줌.

여기까지 하면 첫 작업을 시작할 준비가 된 것임. 크롤러 구현·검증 완료를 뜻하는 것은 아님.

## 막히면 이렇게 확인함

| 상황 | 할 일 |
| --- | --- |
| `irm`을 찾을 수 없다고 나옴 | CMD 대신 PowerShell에서 실행함 |
| `claude` 또는 `aidlc`을 찾을 수 없다고 나옴 | PowerShell 완전히 닫고 다시 엶. 계속되면 설치 결과의 PATH 안내 확인함 |
| `/aidlc`가 인식되지 않음 | 프로젝트 폴더에서 설정했는지 확인하고 Claude 재시작함 |
| 오류 원인을 모르겠음 | 개인정보 가리고 입력한 명령과 오류 문구를 공유함 |

[전체 공동 세팅 안내](docs/hana-aidlc-setup.md)

공식 참고: [Claude Code 설치](https://code.claude.com/docs/en/setup) · [AI-DLC 설치](https://awslabs.github.io/aidlc-workflows/guide/01-getting-started/)
