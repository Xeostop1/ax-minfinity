# 하네스 사용 규칙 (task 폴더가 지켜야 할 형식)

`harness/loop.py`는 고치지 않는다. 업무마다 `task/` 같은 폴더를 하나 만들고 아래 파일을 둔다.
실행: `python harness/loop.py <task 폴더> [--author claude|codex|demo] [--reviewer claude|codex|demo] [--author-model haiku]`

## task.json

```json
{
  "name": "업무 이름",
  "inputs": ["원문 폴더/*.md"],
  "schema": "표준 양식 파일 경로",
  "author_prompt": "task/author.md",
  "reviewer_prompt": "task/reviewer.md",
  "checks": "task/checks.py",
  "max_rounds": 5
}
```

경로는 모두 task 폴더의 **상위 폴더** 기준이다.

## 표준 양식 (schema)

`fields` 목록에 항목마다 `key`, `name`, `unit`이 있어야 한다.

## author.md / reviewer.md

역할 지시문. 하네스가 이 내용 뒤에 표준 양식, 줄번호가 붙은 원문, (2회차부터) 이전 결과와 지적 사항을 붙여서 보낸다.

- 작성 AI 출력: JSON 하나
  `{"documents": [{"file": "원문 경로", "vendor": "...", "fields": {"<key>": {"status": "...", "value": ..., ...}}}]}`
- 평가 AI 출력: JSON 하나
  `{"verdict": "approve" 또는 "revise", "issues": [{"file", "field", "problem", "evidence"}]}`
  평가 AI는 고치지 않고 지적만 한다. evidence에는 `파일:줄번호`를 쓴다.

## checks.py

```python
def check(result, root, schema, inputs):
    """result: 작성 AI의 JSON, root: 상위 폴더(Path), schema: 표준 양식(dict),
    inputs: 원문 경로 목록. 문제 문장 목록을 돌려준다. 빈 목록이면 통과."""
```

코드로 확인할 수 있는 것(빠진 항목, 원문에 없는 값, 계산이 맞는지)만 검사한다. 의미 판단은 평가 AI의 몫이다.

## 종료 규칙 (하네스가 정함)

- 자동 검사 통과 **그리고** 평가 AI가 `approve`, 지적 0건 → 성공: `output/spec.json`, `output/spec.md`
- `max_rounds` 안에 못 끝나면 → "사람 확인 필요"로 멈춤
- 회차별 기록: `runs/<시각>/report.md`
