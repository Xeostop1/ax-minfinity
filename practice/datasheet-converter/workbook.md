# 수강생 워크북 — 실습 2: 표준 사양표 자동 변환기 (100분)

실습 1에서 **AI-DLC로 만드는 법**을 익혔다. 이번에는 같은 AI-DLC 순서로 **자동 반복에 넣을 업무 설정(task 폴더)** 을 만들고,
그 설정으로 **작성 AI ↔ 평가 AI 자동 반복**을 돌린다. 사람은 AI-DLC 단계마다 승인하고, 자동 반복 중에는 손대지 않는다.
설치할 것은 Claude Code, Codex, AI-DLC뿐이다. 코드는 없다. task 폴더는 모두 글(Markdown)이다.

```text
AI-DLC (사람이 단계마다 승인)                   자동 반복 (사람 없음)
요구사항 분석 → 코드 생성 → 빌드·테스트   →    작성 AI(Claude) → 평가 AI(Codex) → 다시 작성 … 최대 5회
```

## 1. 왜 AI를 둘로 나누나 (10분, 강사 설명)

1. **따로 실행:** 평가 AI는 작성 AI가 어떻게 생각했는지 모른다. 결과물과 원문만 받는다.
2. **고칠 권한 없음:** 평가 AI는 지적만 한다. 고치는 건 작성 AI다.
3. **근거를 붙인다:** 지적할 때는 원문 위치(파일:줄번호)를 꼭 붙인다. 근거 없는 지적은 하지 않는다.

## 2. 시작 폴더 (5분)

실습 1 시작 때 압축을 푼 `aidlc-lab.zip`에 `aidlc-lab/converter` 폴더(datasheets, harness, standard)가 이미 들어 있다.

Claude Code(데스크톱 앱이나 VS Code)에서 **새 세션을 바탕화면의 `aidlc-lab/converter` 폴더로 열고** 아래를 붙여넣는다. 실습 1 세션(weekly 폴더)에서 이어서 하지 않는다. 터미널은 쓰지 않는다.

```text
이 폴더에서 aidlc config --harness claude 명령을 실행해서 AI-DLC를 Claude용으로 설정해줘.
끝나면 결과를 알려줘.
```

설정이 끝나면 같은 세션에 아래를 이어서 붙여넣어 Codex가 동작하는지 확인한다. 실습 2에서는 Claude가 만들고 Codex가 검사한다.

```text
내 PC에 Codex(codex 명령)가 설치되어 있는지 확인해줘. 없으면 설치 방법을 단계별로 알려줘.
설치되어 있으면 codex exec로 "준비됐으면 '준비됨'이라고만 답해줘"를 보내고, 받은 답을 그대로 보여줘.
```

- codex exec: Claude가 Codex에게 질문 하나를 보내고 답을 받아오는 방법. '준비됨'이 오면 통과
- 끝내 안 되면 넘어가고, 평가 AI를 `claude`로 바꿔서 한다 (아래 🆘 참고)

그다음 같은 폴더로 새 세션을 열고 `/aidlc --doctor`를 입력해 연결을 확인한다.

## 3. AI-DLC 요구사항 분석 (20분)

```text
/aidlc --scope express harness/LOOP.md(수정 금지)로 자동 반복할 task 폴더를 만든다. task 폴더 형식은 harness/CONTRACT.md를 따른다.
업무: datasheets 폴더의 가상 IMU 데이터시트 3종을 standard/schema.json 표준 양식으로 바꾼다.
task 폴더에는 task.md, author.md(작성 AI 역할), reviewer.md(평가 AI 역할) 세 파일만 둔다. 코드는 만들지 않는다.
작성 AI는 원문에 없는 값을 지어내지 않고 '미기재'로 둔다. 값마다 원문 근거(파일경로:줄번호)를 남긴다.
평가 AI는 고치지 않고 지적만 한다. 빠진 항목, 근거 줄에 값이 실제로 있는지, 단위 변환 계산, 비슷하지만 다른 용어, 1σ·typ·max 같은 기준 누락을 본다.
작성 AI 모델은 haiku, 평가 AI는 codex, 최대 회차는 5로 한다.
```

AI-DLC가 질문하면 이렇게 답한다.

| 질문이 이런 내용이면 | 이렇게 답한다 |
| --- | --- |
| 표준 항목·단위 | standard/schema.json 그대로. 바꾸지 않는다 |
| 단위 변환 규칙 | 데이터시트에 나온 단위를 모두 표준 단위로 바꿀 수 있게 한다 |
| 애매한 항목 | 같은 뜻인지 확실하지 않으면 '확인 필요' + 이유 |
| 코드나 테스트 | 만들지 않는다. task 폴더는 글로만 만든다 |
| 그 밖의 질문 | 추천값으로 진행해줘 |

**승인 전에 사람이 확인:** 요구사항 문서에 **"평가 AI가 특히 볼 것"** 이 적혀 있는지 본다.

## 4. 코드 생성 (15분)

승인하면 AI-DLC가 `task/` 폴더(task.md, author.md, reviewer.md)를 만든다. 이름은 코드 생성이지만 이번 결과물은 글이다.

## 5. 빌드·테스트 (15분)

AI-DLC가 task 폴더가 `harness/CONTRACT.md` 형식에 맞는지 확인한다. 사람도 세 파일을 열어 아래를 확인하고 승인한다.

- [ ] task.md에 작성 AI 모델 haiku, 평가 AI codex, 최대 회차 5가 있다
- [ ] author.md에 "지어내지 않는다", "근거 줄번호"가 있다
- [ ] reviewer.md에 "고치지 않고 지적만", "근거를 붙인다"가 있다

🆘 3~5단계가 막히면: 완성본을 받아 `aidlc-lab` 안에 압축을 풀고 아래를 보낸 뒤 6단계로 넘어간다.

```text
aidlc-lab/solutions/converter/answers/task 폴더를 지금 폴더에 task라는 이름으로 복사해줘.
```

## 6. 자동 반복 돌리기 (15분)

Claude Code에서 `aidlc-lab/converter` 폴더로 **새 대화**를 열고 붙여넣는다. 파일 수정이나 Codex 실행 허락을 물으면 "항상 허용"을 누른다. 그 뒤에는 아무것도 하지 않는다.

```text
harness/LOOP.md의 절차대로 task 폴더를 끝까지 실행해줘.
```

끝나면 `output/` 폴더에 결과(spec.json, spec.js, spec.md)가 생긴다. `runs/run-1/report.md`를 열어 찾는다.

- [ ] 평가 AI가 지적한 것 (파일, 항목, 근거 줄)
- [ ] 몇 회차에 승인됐는지, 혹은 "사람 확인 필요"로 멈췄는지
- [ ] `round-1-review-input.md`: 평가 AI가 받은 지시에 작성 AI의 설명이 없는지

🆘 Codex가 안 되면 `task/task.md`의 평가 AI를 `claude`로 바꾸고 다시 실행한다.

## 7. 정답표와 비교 (15분)

Claude Code에 붙여넣어 채점 화면을 연다. 자동 반복이 만든 결과(`converter/output/spec.js`)를 스스로 불러와 정답표와 비교한다.

```text
바탕화면의 aidlc-lab/check/grade.html을 기본 브라우저로 열어줘.
```

안 열리면 파일 탐색기에서 바탕화면 → aidlc-lab → check → grade.html을 더블클릭한다. 크롬 주소창에 `바탕화면\...`을 직접 쳐서는 열리지 않는다. 점수가 안 나오면 `converter/output/spec.json`을 화면에 끌어다 놓는다.

- 33칸 중 몇 칸이 맞았나?
- 틀린 칸이 있다면, 작성 AI와 평가 AI가 **둘 다** 놓친 것이다. 누가 최종 확인해야 할까?
- C사 "자이로 바이어스 안정도"는 무엇으로 되어 있나? 정답표는 "미기재"다. "확인 필요"와 무엇이 다른가?

## 8. 내 업무로 옮기려면 (5분)

`harness/`는 그대로 두고, 4회차에 `/aidlc`로 **내 업무용 task 폴더**를 새로 만든다.
오늘 쓴 요청문에서 "datasheets", "standard/schema.json", "평가 AI가 볼 것"만 내 문서와 내 양식에 맞게 바꾸면 된다.
