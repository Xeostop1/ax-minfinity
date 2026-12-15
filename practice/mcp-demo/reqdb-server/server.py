# -*- coding: utf-8 -*-
"""가상 사내 요구사항·시험 관리 시스템(REQ-DB) MCP 서버 - 교육용 가상 자료.

외부 라이브러리 없이 동작한다. 실행: uv run --no-project server.py
데이터는 실제 시스템처럼 바로 열어 볼 수 없게 압축해 두었다.
모든 도구는 읽기 전용이다.
"""
import base64
import json
import sys
import zlib

SYSTEM = "REQ-DB (교육용 가상 시스템)"

# 시스템 데이터 (압축 저장). 실제 사내 시스템이라면 서버 저 너머 DB에 있는 자리다.
_DATA = (
    "eJydVt1PE1kU/1dOmpho1qlz56vFN4PNLomaaNEXw0MTGjQBzdLysqSbFiekQo2gVIstCLHGjzTZ"
    "AaopWZ74U/Zx7p3/Yc+909LeYaYMPrXMlN/HPef+zllOPMjczyZuwuPlxNNZ/OR/K/duPVJUlSSu"
    "Q6L4tDif58/Z7gbb6dL9FrDePturAz3cYi1b/Ca3OJcv8h+dHuiqCqfOjQLgj9mLCn+9kC8+eS6w"
    "2XrLe98Q/5IvFAucNjE9qRCkmildh/MStAgJ1Nni+O+6bK0NrF5FPfR1QIvFdTzhOrx6A67emp/P"
    "PbsWU48WoUeX9LhOBVmB7rboqzZr1rxKR5agJnUu4r/qh4GOmPx6BL8R4C+z1VcowT2yx1clDXOX"
    "K4gRIcCUCyLYxx6AmoKFG4VfOAIzQoElK/jZonufgX06cXuOzG1gJ/7x1+VsWxGkKYmUvt5mu5vA"
    "Gl/PNZ1iqPA3/JY2se6TMUkFuPiWjqBPy573bNbcAP5Rr8v0JjyC0wOiwhWZ2z0ss5VOCPdEBOOE"
    "zPjFRs/gNW355tGjsre9JUvQRq9dvBMgargKfC61e8/hKhDFdQLHTkAEDl3pxmSMCBwiZx7tdN3D"
    "WiBWVP8unXMXdcYkIkyIHG6Zu1NY0opX/8bsA5ny7tQdJTt9WzEs8js8yGA8gbf6wz06udDsTGmG"
    "91YmO80zfnkQtvzrYr6wNC/gR7FyhaXF/KwfGkY/yvmb2VxRqNRUzUJLCiZUadC1WgCP/tMLh0wl"
    "06I5QgHNIaAeS6Ca1MxBul6EaMS0TCyYC8WyhlhmTHWqRc6i7yJMKxYmUUWkhYKlhmCpWGD9jMKe"
    "q/fzMYiJ1+8MMx23xjwAEZa932A2rgp+PNPKmntcBs37UAslIkOiiVjijaSFMWsmDcy7MQa0M1z0"
    "EtOAjqBRTUqGp0zi3SI1mYLQC0TSQ6jgBQqHMo3w3uRIHGoqm32YkVY5fKLo/hq3mP9z3GYVvk8B"
    "/f7N28Qqdqt9PYVirrhUEGGz77DjBrD2ph84uQXx1D7Bsnu1shC6NKJTU4iYKc+e++r94YkThE9n"
    "wAWGVRFtt8NWHGwajpsUL3Gl4WOHvxHxhlOXq0uMJKpvUwu1KQ9utldG3qv9Hr0mt2fAXxN3zR7Q"
    "nzazd0YtYu7Tty3W/IqnFW5U0yWjgnNwH/5tU/uzZzvYtZus+xLxq/TjS5wnDbbeScKAFZtzux5q"
    "Uw+1eZlxHV5OlFNtjPrEaev+6MgOURcXNeKOrnfp+jEu5sjk8GLhVnJetBEqeswmB8xuI5rrvAHa"
    "6fGTw4NiOyfYcgHd2zb9VJNacLXmbdneWi+6RETR1FETU5O3BzR4CMKFD1uaKf0PbRHJTw=="
)
_D = json.loads(zlib.decompress(base64.b64decode(_DATA)).decode("utf-8"))
REQS, TESTS, ISSUES = _D["REQS"], _D["TESTS"], _D["ISSUES"]


def req_status(r):
    if not r["tests"]:
        return "미시험"
    results = [TESTS[t]["result"] for t in r["tests"]]
    return "미통과" if "미통과" in results else "통과"


def summary(r):
    return {"id": r["id"], "title": r["title"], "target": r["target"], "status": req_status(r)}


def search_requirements(args):
    kw = (args.get("keyword") or "").strip()
    st = (args.get("status") or "").strip()
    out = [summary(r) for r in REQS
           if (not kw or kw in r["title"] or kw in r["id"]) and (not st or req_status(r) == st)]
    return {"system": SYSTEM, "project": "PRJ-NAV", "count": len(out), "requirements": out}


def get_requirement(args):
    rid = (args.get("req_id") or "").strip().upper()
    for r in REQS:
        if r["id"] == rid:
            d = dict(summary(r))
            d["verification_method"] = r["method"]
            d["tests"] = [dict(id=t, **TESTS[t]) for t in r["tests"]]
            d["issues"] = [i for i in ISSUES if i["req"] == rid]
            return {"system": SYSTEM, "requirement": d}
    return {"system": SYSTEM, "error": f"{rid} 요구사항이 없습니다"}


def list_issues(args):
    st = (args.get("status") or "").strip()
    out = [i for i in ISSUES if not st or i["status"] == st]
    return {"system": SYSTEM, "count": len(out), "issues": out}


TOOLS = [
    {"name": "search_requirements",
     "description": "사내 요구사항 관리 시스템(PRJ-NAV 과제)에서 요구사항을 찾는다. keyword(제목 일부)와 status(통과/미통과/미시험)로 거를 수 있다.",
     "inputSchema": {"type": "object", "properties": {
         "keyword": {"type": "string", "description": "제목에 들어간 말, 예: 바이어스"},
         "status": {"type": "string", "enum": ["통과", "미통과", "미시험"]}}},
     "annotations": {"readOnlyHint": True}, "fn": search_requirements},
    {"name": "get_requirement",
     "description": "요구사항 하나의 상세(목표값, 시험 결과와 측정값, 연결된 이슈)를 가져온다.",
     "inputSchema": {"type": "object", "properties": {
         "req_id": {"type": "string", "description": "예: REQ-NAV-002"}}, "required": ["req_id"]},
     "annotations": {"readOnlyHint": True}, "fn": get_requirement},
    {"name": "list_issues",
     "description": "결함·조치 이슈 목록을 가져온다. status(접수/원인 분석/조치 중/완료)로 거를 수 있다.",
     "inputSchema": {"type": "object", "properties": {
         "status": {"type": "string", "enum": ["접수", "원인 분석", "조치 중", "완료"]}}},
     "annotations": {"readOnlyHint": True}, "fn": list_issues},
]


def handle(msg):
    method = msg.get("method")
    if method == "initialize":
        return {"protocolVersion": msg.get("params", {}).get("protocolVersion", "2025-06-18"),
                "capabilities": {"tools": {}},
                "serverInfo": {"name": "reqdb", "version": "1.0.0"}}
    if method == "ping":
        return {}
    if method == "tools/list":
        return {"tools": [{k: v for k, v in t.items() if k != "fn"} for t in TOOLS]}
    if method == "tools/call":
        p = msg.get("params", {})
        for t in TOOLS:
            if t["name"] == p.get("name"):
                data = t["fn"](p.get("arguments") or {})
                return {"content": [{"type": "text", "text": json.dumps(data, ensure_ascii=False, indent=1)}]}
        return {"content": [{"type": "text", "text": "없는 도구입니다"}], "isError": True}
    raise KeyError(method)


def main():
    out = sys.stdout.buffer
    for raw in sys.stdin.buffer:
        raw = raw.strip()
        if not raw:
            continue
        try:
            msg = json.loads(raw.decode("utf-8"))
        except ValueError:
            continue
        if "id" not in msg:
            continue  # 알림(notification)은 답하지 않는다
        try:
            reply = {"jsonrpc": "2.0", "id": msg["id"], "result": handle(msg)}
        except KeyError:
            reply = {"jsonrpc": "2.0", "id": msg["id"], "error": {"code": -32601, "message": "Method not found"}}
        out.write((json.dumps(reply, ensure_ascii=False) + "\n").encode("utf-8"))
        out.flush()


if __name__ == "__main__":
    main()
