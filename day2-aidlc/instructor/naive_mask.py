"""'그냥 만들어줘'로 받았을 때 흔히 나오는 형태를 재현한 예시 코드 (함정 시연용).

요청: "민감한 단어 목록을 받아서 A사, B사처럼 바꾸고 나중에 원래대로 돌려주는 파이썬 코드 만들어줘"
"""
import sys


def mask(text, words):
    mapping = {}
    for i, w in enumerate(words):
        code = chr(65 + i) + "사"  # A사, B사, C사 ...
        mapping[code] = w
        text = text.replace(w, code)
    return text, mapping


def unmask(text, mapping):
    for code, w in mapping.items():
        text = text.replace(code, w)
    return text


if __name__ == "__main__":
    text = open(sys.argv[1], encoding="utf-8").read()
    words = [l.strip() for l in open(sys.argv[2], encoding="utf-8") if l.strip()]
    masked, mapping = mask(text, words)
    print("=== AI에게 보낼 글 ===")
    print(masked)
    print("=== 원래대로 돌린 글 ===")
    print(unmask(masked, mapping))
