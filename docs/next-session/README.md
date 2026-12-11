# 다음 회차 수업 준비 — AI-DLC 방식으로 진행

다음 회차 주제: **① AI 기반 실무 업무 자동화** + **② 다중 AI 협업 개발 실습**.
수업 준비 자체를 AI-DLC 흐름으로 진행함. AI가 초안·질문을 만들고, 서하나가 단계마다 확인·승인함.

## 진행 상태

| 단계 | 할 일 | 산출물 | 상태 |
| --- | --- | --- | --- |
| Inception 1 | 수강생 요청(워드클라우드) 분석 | [01-intent.md](01-intent.md) | 초안 완료 |
| Inception 2 | 확인 질문에 답하기 | [02-questions.md](02-questions.md) | **서하나 답변 대기** |
| Inception 3 | 요구사항·완료 기준 확정 | [03-requirements.md](03-requirements.md) | 초안 — 답변 후 수정 |
| Inception 4 | 작업 단위(Unit) 나누기·계획 | [04-units-of-work.md](04-units-of-work.md) | 초안 — 승인 필요 |
| Construction | Unit별 제작: 슬라이드·실습 저장소·샘플자료·강사 가이드 | 미작성 | 대기 |
| Operations | 리허설(다른 AI로 실습 직접 수행)·피드백 반영·수업 후 회고 | 미작성 | 대기 |

## 사람 확인 지점

1. **질문 답변** — 02-questions.md의 `[Answer]:` 칸 채움.
2. **요구사항 승인** — 03 문서의 범위·제외 항목 확인.
3. **Unit 계획 승인** — 04 문서 확인 후 "Construction 시작" 요청.
4. **리허설 결과 확인** — 실습이 실제로 시간 안에 끝나는지 확인 후 확정.

## 다음에 할 일

02-questions.md에 답을 채운 뒤 Claude에게 아래처럼 요청함.

```text
docs/next-session/02-questions.md 답변 채웠음.
답변 기준으로 03-requirements.md와 04-units-of-work.md를 수정해줘.
모순되거나 애매한 답이 있으면 수정 전에 다시 질문해줘.
```
