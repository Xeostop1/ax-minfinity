# 공통 실습 — 사업과제 주간보고 타임라인

수강생 질문 "사업과제별로 매주 이어지는 주간보고를 추적하고, 타임라인 대시보드처럼 쉽게 볼 수 없을까?"를 실습 예제로 만든 것.
1일차 실습 1로 모두 같이 만든다. 2일차에는 각자 업무에 같은 순서를 적용한다.

결과 화면: 브라우저로 `output/dashboard.html`을 열어 확인함.

## 폴더 구성

| 경로 | 내용 |
| --- | --- |
| `reports/` | 가상 주간보고 12건 (과제 3개 × 2026년 11월 4주). 실제 회사·인물 정보 없음 |
| `prompts.md` | **수강생 워크북** — 단계별 요청문, 완료 기준, 막힐 때 복사할 파일 |
| `instructor-notes.md` | **강사 노트** — 일부러 넣은 함정과 정답, 기대 결과, 시간 밀릴 때 대응 |
| `answers/step1-requirements.md` | 1단계 완성본 (요구사항) |
| `config/task_map.json` | 1단계 완성본 (업무 목록·별칭, 사람 승인본) |
| `pipeline/` | 2·3단계 완성본 (추출 → 연결 → 대시보드 → 검증) |
| `tests/` | 기대 결과 시험 11개 |
| `output/` | 완성본 실행 결과 (`dashboard.html`, `verification.md` 등) |

## 수업에서 쓰는 방법 (1일차 실습 1, 80분)

AI 하나로 AI-DLC 순서를 따라간다. 다중 AI는 [실습 2: 표준 사양표 변환기](../datasheet-converter/README.md)에서 한다.

| 단계 | 시간 | 산출물 | 단계별 완성본 |
| --- | --- | --- | --- |
| 1. 요구사항 정리 | 20분 | requirements.md, task_map.json | `answers/`, `config/` |
| 2. 만들기 (뽑기 → 주차 연결 → 화면) | 50분 | extract.py, link.py, build_dashboard.py | `pipeline/` |
| 3. 결과 확인 | 10분 | 대시보드에서 함정 찾기 | `output/verification.md` |

## 실행

```bash
python pipeline/run_all.py
```

```bash
python -m unittest discover -s tests -v
```
