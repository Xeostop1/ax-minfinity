# 실습 2 — 표준 사양표 자동 변환기 (작성 AI ↔ 평가 AI 자동 반복)

고객 요청 두 가지를 한 번에 다룬다.

- [1] 같은 내용인데 양식이 다른 문서를 하나의 표준 양식으로 통일
- [2] 자기가 만든 걸 자기가 평가하면 못 믿는다 → **만드는 AI와 평가하는 AI를 나누고, 사람 없이 끝까지 자동으로 반복**

제조사마다 양식·용어·단위가 다른 가상 IMU 데이터시트 3종을 표준 사양표 하나로 만든다.
**Python 등 추가 설치가 없다.** Claude Code가 `harness/LOOP.md` 절차대로 반복을 진행하고, 업무 설정은 글(Markdown) 세 개뿐이다.

## 흐름

```text
[사람] 명령 한 줄 실행
──────────── 자동 ────────────
진행자 (Claude Code) : LOOP.md 절차만 따름. 결과를 판단하지 않음
  작성 AI (Claude haiku 서브에이전트) → 표준 사양표 JSON (값마다 원문 줄번호)
  평가 AI (Codex, 읽기 전용)          → 원문과 대조해 지적만 함
  → 지적이 있으면 작성 AI가 반영해 다시 … (최대 5회)
──────────── 종료 ────────────
[결과] output/spec.json, output/spec.md, runs/run-N/report.md (회차별 기록)
       5회 안에 안 끝나면 "사람 확인 필요"로 멈춤
```

## 폴더 구성

| 경로 | 내용 | 수강생 zip | 2일차에 바꾸나? |
| --- | --- | --- | --- |
| `harness/LOOP.md` | 자동 반복 절차. 업무와 무관 | 포함 | **안 바꿈** |
| `harness/CONTRACT.md` | task 폴더 형식과 실행 명령 | 포함 | 안 바꿈 |
| `standard/schema.json` | 표준 양식 (11개 항목·단위) | 포함 | 내 양식으로 |
| `datasheets/` | 가상 데이터시트 3종 (교육용 가상 자료, 상용급 수치) | 포함 | 내 문서로 |
| `answers/task/` | **완성본** task 폴더 (task.md, author.md, reviewer.md) | 완성본 zip | AI-DLC로 새로 |
| `answers/grade.html` | 브라우저 채점 (spec.json을 끌어다 놓으면 33칸 비교) | 완성본 zip | — |
| `answers/expected.json` | 정답표 | 완성본 zip | — |
| `answers/sample-run/` | 실제 실행 기록 (2회차 승인) | 완성본 zip | — |
| `workbook.md` | **수강생 워크북** | — | — |
| `instructor-notes.md` | **강사 노트** | — | — |

## 실행

task 폴더가 있는 폴더(`aidlc-lab/converter`)에서:

```bash
claude "harness/LOOP.md의 절차대로 task 폴더를 끝까지 실행해줘." --permission-mode acceptEdits --allowedTools "Bash(codex exec *)"
```

채점은 `answers/grade.html`을 브라우저로 열고 `output/spec.json`을 끌어다 놓는다.
Codex를 못 쓰면 `task/task.md`의 평가 AI를 `claude`로 바꾼다.
