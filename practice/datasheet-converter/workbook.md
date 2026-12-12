# 수강생 워크북 — 실습 2: 표준 사양표 자동 변환기 (100분)

실습 1에서 **AI-DLC로 만드는 법**을 익혔다. 이번에는 같은 AI-DLC 순서로 만들되,
만든 결과를 **작성 AI ↔ 평가 AI 자동 반복**으로 돌린다. 사람은 AI-DLC 단계마다 승인하고, 자동 반복 중에는 손대지 않는다.

```text
AI-DLC (사람이 단계마다 승인)                  자동 반복 (사람 없음)
요구사항 분석 → 코드 생성 → 빌드·테스트   →   작성 AI → 코드 검사 → 평가 AI → … 최대 5회
```

## 1. 왜 AI를 둘로 나누나 (10분, 강사 설명)

1. **따로 실행:** 평가 AI는 작성 AI가 어떻게 생각했는지 모른다. 결과물과 원문만 받는다.
2. **고칠 권한 없음:** 평가 AI는 지적만 한다.
3. **코드 검사를 같이 쓴다:** 숫자·위치처럼 코드로 확인할 수 있는 건 코드가 확인한다.

## 2. 시작 폴더 만들기 (5분)

Claude Code에서 보낸다.

실습 1 시작 때 `aidlc-lab.zip`을 풀면서 `aidlc-lab/converter` 폴더(datasheets, harness, standard)와 git 저장소가 이미 준비되어 있다.

터미널에서 그 폴더로 이동해 AI-DLC를 연결하고 Claude Code를 연다.

```bash
cd ~/aidlc-lab/converter
```

```bash
aidlc config --harness claude
```

```bash
claude
```

Claude 안에서 `/aidlc --doctor`로 연결을 확인한다.

## 3. AI-DLC 요구사항 분석 (20분)

```text
/aidlc --scope express harness/loop.py(수정 금지)를 이용해 datasheets 폴더의 가상 IMU 데이터시트 3종을
standard/schema.json 표준 양식으로 바꾸는 task 폴더를 만든다. task 폴더 형식은 harness/CONTRACT.md를 따른다.
작성 AI와 평가 AI가 사람 없이 최대 5회 자동 반복한다. 평가 AI는 고치지 않고 지적만 한다.
코드 검사(task/checks.py)는 빠진 항목, 원문에 없는 값, 단위 변환 계산을 확인한다.
원문에 없는 항목은 지어내지 않고 '미기재'로 둔다.
```

AI-DLC가 질문하면 이렇게 답한다.

| 질문이 이런 내용이면 | 이렇게 답한다 |
| --- | --- |
| 표준 항목·단위 | standard/schema.json 그대로. 바꾸지 않는다 |
| 단위 변환 규칙 | 데이터시트에 나온 단위를 모두 표준 단위로 바꿀 수 있게 한다 |
| 애매한 항목 | 같은 뜻인지 확실하지 않으면 '확인 필요' + 이유 |
| 평가 AI 기준 | 비슷하지만 다른 용어, 지어낸 값, 1σ·typ·max 같은 기준 누락을 본다 |
| 테스트 | checks.py가 틀린 값을 잡는지 확인하는 테스트만 최소로 |

**승인 전에 사람이 확인:** 요구사항 문서를 열어 **"코드 검사로 못 잡는 실수"** 가 무엇인지 적혀 있는지 본다. 그게 평가 AI가 잡아야 할 것이다.

## 4. 코드 생성 (15분)

승인하면 AI-DLC가 `task/` 폴더(task.json, author.md, reviewer.md, checks.py)를 만든다.

## 5. 빌드·테스트 (15분)

AI-DLC가 테스트를 돌리고 결과를 보여준다. 통과하면 승인한다.

🆘 3~5단계가 막히면: 완성본을 받아 `aidlc-lab` 안에 압축을 풀고 붙여넣은 뒤 6단계로 넘어간다.

```text
aidlc-lab/solutions/converter/task 폴더를 지금 폴더에 복사해줘.
```

## 6. 자동 반복 돌리기 (15분)

**새 터미널**에서 aidlc-lab/converter 폴더로 이동해 실행한다. 실행 중에는 아무것도 하지 않는다.

```bash
python harness/loop.py task --author-model haiku
```

끝나면 `runs/<시각>/report.md`를 열어 찾는다.

- [ ] 코드 검사가 잡은 실수
- [ ] 코드 검사는 **통과했는데** 평가 AI가 잡은 실수
- [ ] 몇 회차에 승인됐는지, 혹은 "사람 확인 필요"로 멈췄는지

🆘 Codex가 안 되면 `--reviewer claude`, AI 호출이 다 안 되면 `--author demo --reviewer demo`

## 7. 정답표와 비교 (15분)

완성본을 `aidlc-lab` 안에 압축 해제한 뒤, `aidlc-lab/converter` 폴더에서 실행한다.

```bash
python ../solutions/converter/answers/grade.py output/spec.json
```

- 33칸 중 몇 칸이 맞았나? 틀린 칸이 있다면 평가 AI는 왜 놓쳤을까?
- C사 "자이로 바이어스 안정도"는 무엇으로 되어 있나? (정답: 미기재)

## 8. 내 업무로 옮기려면 (5분)

`harness/`는 그대로 두고, 2일차에 `/aidlc`로 **내 업무용 task 폴더**를 새로 만든다.
오늘 쓴 요청문에서 "datasheets", "standard/schema.json"만 내 문서와 내 양식으로 바꾸면 된다.
