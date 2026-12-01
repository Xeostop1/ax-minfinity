# 강사용 예시 답안·운영 메모

> 수강생에게 배포하지 않음. 모든 실행 결과는 Python 3 환경에서 직접 실행해 확인한 값임.

## 검증된 실행 결과
| 상황 | 명령 | 결과 |
|---|---|---|
| 출발 코드 기준 시험 | `bash scripts/check.sh` | 1개 통과 `OK` |
| 출발 코드 + dev.log | `python cli.py samples/dev.log` | `ValueError: not enough values to unpack (expected 3, got 1)` |
| 출발 코드 + 2일차 시험 T1~T7 | `bash scripts/check.sh` | `Ran 7 tests` · `FAILED (failures=3, errors=4)` |
| 위 상태에서 커밋 (pre-commit 설치) | `git commit` | `검증 실패: 커밋을 중단함` |
| 정답 코드 + T1~T7 | `bash scripts/check.sh` | `Ran 7 tests` · `OK` |
| 출발 코드 + 전체 시험 8개 | `python -m unittest` | `FAILED (failures=4, errors=4)` |
| 정답 코드 + 전체 시험 | `python -m unittest -v` | 8개 통과 `OK` |
| 정답 코드 + dev.log | — | `{"total": 3, "errors": 1, "invalid": 1, "invalid_lines": [3]}` |
| incident 코드 + field.log | `python incident/run_incident.py` | `{"total": 2, "errors": 0, "invalid": 1, "invalid_lines": [2]}` |
| incident 코드 + 전체 시험 | — | T8 회귀 시험 1개만 실패 (나머지 7개 통과 → 기존 시험으로 못 잡은 결함) |
| 정답 코드 + field.log | — | `{"total": 3, "errors": 1, "invalid": 0, "invalid_lines": []}` |

참고: 출발 코드에서 `test_valid_records`도 실패하는 이유는 결과 형식에 `invalid`, `invalid_lines`가 추가되어 전체 딕셔너리 비교가 달라졌기 때문임. "기존 시험 기대값 변경은 요구사항 근거가 있을 때만 허용"을 토론하기 좋은 지점임.

## 1일차 requirements.md 예시
| ID | 내용 | 완료 조건 |
|---|---|---|
| R1 | 잘못된 줄이 있어도 예외 없이 끝까지 처리 | T2·T4·T6 통과 |
| R2 | 잘못된 줄 수(`invalid`)와 줄 번호(1부터, `invalid_lines`) 반환 | T2·T4·T6 |
| R3 | 유효한 줄의 `total`, `errors` 계산은 기존과 동일 | T1·T5 |
| R4 | 빈 입력은 모든 수 0, 목록 [] | T3 |
| R5 | 호출마다 독립 집계(누적 없음) | T7 |

- 가정: 빈 줄은 잘못된 줄로 셈 / 날짜 형식 검사 제외 / 수준은 대소문자 구분
- 미확정 질문 예: `cli.py` 외 다른 호출처가 있는가? 결과 키 추가가 하위 사용처를 깨지 않는가? 잘못된 줄 내용 자체도 저장해야 하는가?
- 제외: 파일 I/O, GUI, 배포, 날짜 유효성

## 1일차 impact.md 핵심
- `analyzer.summarize`: 반환 딕셔너리에 키 2개 추가 → 키 집합을 엄격히 비교하는 사용처는 영향 (현재 저장소 내 `cli.py`는 JSON 출력만 하므로 영향 없음, 저장소 밖 사용처는 **미확인**)
- `test_analyzer.BaselineTest`: 개별 키 비교라 그대로 통과 가능
- 위험: `split(",", 2)` 언패킹 실패가 예외의 직접 원인 (analyzer.py 5행)

## 시간 버퍼 운영
- 각 일차 마지막 15분(결과 정리)은 지연 시 흡수 구간으로 사용.
- 조별 진도가 크게 차이 나면 `instructor/solution`의 시험 파일만 먼저 배포해 2일차를 따라잡게 함 (정답 코드는 3일차 종료 후 공개).

## 실제 고객 코드로 교체할 때
- 같은 4단계(요구→영향→시험→구현·분석→문서)를 유지하고 대상만 바꿈.
- 조건: 30분 안에 빌드·시험이 실행되는 범위, 변경 1건이 하루 안에 끝나는 크기, 외부 반출 허용 여부 사전 확인.
- 임베디드·실장비 의존 코드는 시뮬레이터·호스트 단위 시험 범위까지만 다루고 실장비 검증은 기존 절차를 따름.
