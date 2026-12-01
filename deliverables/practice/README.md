# AI-DLC 4일 실습 패키지 — 로그 분석기 개선

마이크로인피니티 AX 교육용 실습 자료임. 실제 고객 코드가 아닌 **교육용 예제**이며, 고객이 허용한 실제 코드가 있으면 같은 진행 순서로 교체할 수 있음.

## 준비물
- Python 3.10 이상 (`python --version`으로 확인)
- Git
- 고객이 허용한 AI 코딩 에이전트 1종 (예: Claude Code, Codex 등). 설치 방법은 각 도구의 최신 공식 문서를 따름.

## 폴더 구성
| 위치 | 용도 |
|---|---|
| `starter/` | 수강생이 작업하는 출발 코드. 조별로 복사해서 사용 |
| `starter/CLAUDE.md`, `AGENTS.md` | AI 에이전트가 따르는 프로젝트 규칙 (1일차에 조별로 보완) |
| `starter/docs/` | requirements · impact · plan · verification 양식 |
| `starter/scripts/check.sh`, `check.ps1` | 공통 검증 게이트 |
| `incident/` | 3일차 오류 로그 분석 과제 |
| `prompts.md` | 단계별 AI 요청문 카드 |
| `team-standard-template.md` | 4일차 팀 공통 기준 양식 |
| `instructor/` | **강사용**. 정답 코드·전체 시험·예시 답안. 수강생에게 배포하지 않음 |

## 시작하기 (1일차 첫 30분)
```bash
cp -r starter team-a && cd team-a
git init && git add . && git commit -m "baseline"
bash scripts/check.sh          # Windows: powershell -File scripts/check.ps1
python cli.py samples/clean.log
python cli.py samples/dev.log  # 3번째 줄 'broken' 때문에 ValueError로 종료됨 → 이번 과제의 출발점
```
기대 결과: 시험 1개 통과(`OK`), clean.log는 `{"total": 2, "errors": 1}` 출력, dev.log는 오류로 종료.

## 과제 요청 (요청자 원문)
> 개발용 로그 분석기가 잘못된 한 줄 때문에 종료됨. 오류 줄은 기록하고 계속 처리하되 기존 정상 분석 결과는 유지해 주세요.

## 일차별 진행과 제출물
1일차는 이 패키지의 예제로 전체 흐름을 한 번 연습하고, 2~4일차는 조별 실제 업무 과제에 같은 순서를 적용함.

| 일차 | 진행 | 제출물 | 완료 조건 |
|---|---|---|---|
| 1 연습 | 예제로 요구→시험→구현→오류 분석→문서 한 바퀴 | 예제 완성본, 실습 기록 | T1~T7 통과, 장애 원인 재현, 실전 준비물 확인 |
| 2 실전 ① | 실제 과제 요구 정리·영향 분석 | `requirements.md`, `impact.md`, `plan.md`, 팀 규칙 파일 | 요구·가정·질문 구분, 근거 또는 '미확인', plan 승인 |
| 3 실전 ② | 시험 먼저·구현·실제 오류 로그 분석 | 변경 코드, 시험, `verification.md` | 팀 check 통과, 원인에 재현 근거 |
| 4 실전 ③ | 문서화·교차 재실행·팀 기준·발표 | README, CHANGES, 팀 기준 v0, 발표 | 다른 조가 문서만 보고 재실행 성공 |

실전 준비물(조별): 요청 원문, 과제 코드 저장소, 빌드·시험 명령 1개, 익명화한 오류 로그(있으면). 준비되지 않은 조는 예제 확장 과제(WARN 수준 지원 추가 등)로 진행함.

## 사람이 확인하는 3개 지점
1. **범위·계획 확인**: requirements.md, plan.md 승인 전에는 구현하지 않음.
2. **변경·시험 결과 확인**: AI가 "통과"라고 말해도 사람이 `check`를 직접 실행해 확인함.
3. **반영 확인**: 리뷰 체크리스트를 통과해야 커밋함.

## 자주 생기는 문제
| 증상 | 확인할 것 |
|---|---|
| `ModuleNotFoundError: analyzer` | 작업 폴더(`team-a`) 안에서 실행했는지 |
| `python` 명령 없음 | Windows는 `py`, macOS/Linux는 `python3` 사용 |
| 시험이 0개 실행됨 | 파일 이름이 `test_`로 시작하는지, 메서드 이름이 `test_`로 시작하는지 |
| AI가 시험 기대값을 바꿔 통과시킴 | 규칙 위반. 되돌리고(`git checkout -- test_analyzer.py`) 요구사항 근거를 다시 확인 |
| AI가 계획 밖 파일을 고침 | `git diff --stat`으로 확인 후 되돌림. CLAUDE.md 금지 항목 보완 |
