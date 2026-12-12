# 하네스 연습 (4회차, 다 같이 30분)

하네스(LOOP.md, CONTRACT.md)를 프롬프트로 직접 만들고, 짧은 가상 회의록 3개로 돌려 본다. 여기서 만든 harness를 내 업무(my-work)에 다시 쓴다.

- `input/`: 교육용 가상 회의록 3개. 함정이 있다 (담당자 정정, "다음 주 금요일" 같은 날짜, 날짜로 못 바꾸는 기한, 할 일이 아닌 논의 사항).
- `standard/actions.json`: 결과 양식
- `answers/expected.md`: 정답 (강사용, 수강생용 압축 파일에는 넣지 않는다)

순서
1. mini 폴더 새 세션에서 반복 규칙 5개(task 폴더 3파일, 설정은 task.md에서, 평가 AI는 새 서브에이전트, 멈추는 조건, runs/output 기록)를 주고 harness/LOOP.md와 CONTRACT.md를 쓰게 한다. 규칙 1~5가 들어갔는지 표로 확인하게 한다. 잘 안 돌면 converter의 harness를 복사해 쓴다.
2. mini 폴더 새 세션에서 task 폴더 3개 파일을 프롬프트로 바로 만든다. 작성 AI는 haiku, 평가 AI는 claude(작성 AI와 다른 새 서브에이전트), 최대 3회차. 연습은 빨리 하려고 AI-DLC를 거치지 않는다. 내 업무에서는 AI-DLC로 만든다.
3. mini 폴더 새 세션에서 `harness/LOOP.md의 절차대로 task 폴더를 끝까지 실행해줘.`
4. output/spec.md를 정답과 비교한다. 틀린 칸이 있으면 규칙을 한 줄 넣고 다시 실행한다.
