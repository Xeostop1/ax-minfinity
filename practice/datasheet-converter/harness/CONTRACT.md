# task 폴더 형식 (자동 반복에 넣을 업무 설정)

`harness/LOOP.md`는 고치지 않는다. 업무마다 `task/` 폴더를 하나 만들고 아래 파일 세 개를 둔다.
코드는 없다. 모두 글(Markdown)이다.

실행: task 폴더의 상위 폴더에서 Claude Code 새 대화를 열고 아래를 보낸다. 허락을 물으면 "항상 허용"을 누른다.

```text
harness/LOOP.md의 절차대로 task 폴더를 끝까지 실행해줘.
```

터미널에서 허락 질문 없이 돌리려면:

```bash
claude "harness/LOOP.md의 절차대로 task 폴더를 끝까지 실행해줘." --permission-mode acceptEdits --allowedTools "Bash(codex exec *)"
```

## task/task.md

```markdown
# 업무 설정
- 업무 이름: (예: IMU 데이터시트 → 표준 사양표)
- 원문: (예: datasheets 폴더의 .md 파일 전부)
- 표준 양식: (예: standard/schema.json)
- 작성 AI 역할: task/author.md
- 평가 AI 역할: task/reviewer.md
- 작성 AI 모델: haiku
- 평가 AI: codex   (Codex를 못 쓰면 claude)
- 최대 회차: 5
```

경로는 모두 task 폴더의 **상위 폴더** 기준이다.

## task/author.md (작성 AI 역할)

- 원문과 표준 양식을 읽고 결과를 **JSON 하나**로 낸다.
- 원문에 없는 값은 지어내지 않는다.
- 값마다 근거 위치(`파일경로:줄번호`)를 남긴다.
- 출력 형식을 예시로 보여준다.

## task/reviewer.md (평가 AI 역할)

- 결과를 원문과 대조해 검사한다. **고치지 않고 지적만 한다.**
- 지적마다 원문 근거(`파일경로:줄번호`)를 붙인다.
- 무엇을 특히 볼지 적는다 (예: 비슷하지만 다른 용어, 지어낸 값, 단위 변환 계산, 기준 누락).
- 출력: JSON 하나
  `{"verdict": "approve" 또는 "revise", "issues": [{"file", "field", "problem", "evidence"}]}`

## 독립성 원칙 (LOOP.md가 지킴)

1. **따로 실행:** 평가 AI는 작성 AI의 설명을 받지 않는다. 결과 파일과 원문만 본다.
2. **고칠 권한 없음:** 평가 AI는 읽기 전용(Codex `-s read-only`)으로 실행하고 지적만 한다.
3. **진행자는 판단하지 않는다:** 진행자(Claude Code)는 파일을 옮기고 종료 규칙만 적용한다.

## 종료 규칙

- 평가 AI가 `approve`이고 지적 0건 → 성공
- 최대 회차 안에 못 끝나면 → "사람 확인 필요"로 멈춤
- 어느 쪽이든 마지막 결과를 `output/spec.json`, `output/spec.js`(브라우저 화면용), `output/spec.md`로 남긴다
- 회차별 기록: `runs/run-<번호>/` (작성 결과, 평가 입력, 평가 결과, `report.md`)
