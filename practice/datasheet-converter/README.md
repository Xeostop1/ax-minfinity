# 실습 2 — 표준 사양표 자동 변환기 (작성 AI ↔ 평가 AI 자동 반복)

고객 요청 두 가지를 한 번에 다룬다.

- [1] 같은 내용인데 양식이 다른 문서를 하나의 표준 양식으로 통일
- [2] 자기가 만든 걸 자기가 평가하면 못 믿는다 → **만드는 AI와 평가하는 AI를 나누고, 사람 없이 끝까지 자동으로 반복**

제조사마다 양식·용어·단위가 다른 가상 IMU 데이터시트 3종을 표준 사양표 하나로 만든다.
수강생은 AI-DLC `express`(요구사항 분석 → 코드 생성 → 빌드·테스트)로 `task/` 폴더를 직접 만들고, 그 결과를 자동 반복으로 돌린다.
수강생 폴더에는 `datasheets/`, `harness/`, `standard/`만 복사한다. 나머지는 완성본·정답·강사 자료다.

## 흐름

```text
[사람] 실행
──────────── 자동 ────────────
작성 AI (Claude)  → 표준 사양표 JSON
자동 검사 (코드)   → 빠진 항목? 원문에 없는 값? 단위 변환 재계산이 맞나?
평가 AI (Codex)   → 원문과 대조해서 지적만 함 (고칠 권한 없음)
→ 지적이 있으면 작성 AI가 반영해 다시 … (최대 5회)
──────────── 종료 ────────────
[결과] output/spec.md + runs/<시각>/report.md (회차별 기록)
       5회 안에 안 끝나면 "사람 확인 필요"로 멈춤
```

## 폴더 구성

| 경로 | 내용 | 2일차에 바꾸나? |
| --- | --- | --- |
| `harness/loop.py` | 자동 반복 틀. 업무와 무관 | **안 바꿈** |
| `harness/CONTRACT.md` | task 폴더가 지켜야 할 형식 (AI-DLC 요청문에서 참조) | 안 바꿈 |
| `standard/schema.json` | 표준 양식 (항목·단위). 회사가 정한 양식이라는 설정 | 내 양식으로 바꿈 |
| `task/` | **완성본.** 이 업무에만 해당하는 설정 4개 | 2일차에 AI-DLC로 새로 만듦 |
| `task/task.json` | 입력 경로, 최대 반복 횟수 | 바꿈 |
| `task/author.md` · `task/reviewer.md` | 작성 AI · 평가 AI 역할 지시문 | 바꿈 |
| `task/checks.py` | 코드로 하는 자동 검사 | 바꿈 |
| `datasheets/` | 가상 데이터시트 3종 (교육용 가상 자료, 상용급 수치) | 내 문서로 바꿈 |
| `answers/` | 정답표, 채점 스크립트, 실행 기록 예시 | — |
| `demo/` | AI 없이 리허설할 때 쓰는 녹화본 | — |
| `workbook.md` | **수강생 워크북** | — |
| `instructor-notes.md` | **강사 노트** | — |

## 실행

```bash
python harness/loop.py task --author-model haiku
```

```bash
python answers/grade.py
```

```bash
python -m unittest discover -s tests -v
```

기본값은 작성 Claude, 평가 Codex다. Codex가 안 되면 `--reviewer claude`, AI 없이 흐름만 보려면 `--author demo --reviewer demo`를 붙인다.
Windows에서는 `python` 대신 `py`일 수 있다.
