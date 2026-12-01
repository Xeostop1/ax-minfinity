"""실습용 실행 도구. 로그 파일을 읽어 summarize 결과를 출력함.
이 파일은 실습 범위 밖임(수정 대상 아님)."""
import json
import sys

from analyzer import summarize

if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8") as f:
        print(json.dumps(summarize(f), ensure_ascii=False))
