"""작성 AI ↔ 평가 AI 자동 반복 하네스 (업무와 무관한 공통 틀).

사람은 시작할 때 실행만 하고, 끝난 뒤 결과만 본다. 그 사이는 전부 자동이다.

  1회차: 작성 AI가 결과를 만든다
         → 자동 검사(코드)가 기계적으로 확인한다
         → 평가 AI가 원문과 대조해 판정한다 (고칠 권한 없음, 지적만)
  2회차부터: 작성 AI가 지적 사항을 반영해 다시 만든다 → 검사 → 판정 …
  종료: 자동 검사 통과 + 평가 AI 승인 → 성공
        max_rounds 안에 못 끝나면 → "사람 확인 필요"로 멈춤

사용법 (practice/datasheet-converter 폴더에서):
  python harness/loop.py task                       # 작성 Claude, 평가 Codex
  python harness/loop.py task --reviewer claude     # 평가도 Claude (별도 실행)
  python harness/loop.py task --author demo --reviewer demo   # AI 없이 리허설

2일차에 내 업무로 바꿀 때는 task 폴더를 복사해서 안의 파일만 고친다.
이 파일(loop.py)은 고치지 않는다.
"""
import argparse
import importlib.util
import json
import re
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent


def numbered(root, rel):
    lines = (root / rel).read_text(encoding="utf-8").splitlines()
    body = "\n".join(f"{i:>3}| {line}" for i, line in enumerate(lines, 1))
    return f"### {rel}\n```\n{body}\n```"


def extract_json(text):
    m = re.search(r"```(?:json)?\s*(\{.*\})\s*```", text, re.S)
    raw = m.group(1) if m else text[text.find("{"): text.rfind("}") + 1]
    return json.loads(raw)


def find_cli(name):
    path = shutil.which(name)
    if not path:
        sys.exit(f"'{name}' 명령을 찾을 수 없어요. 설치되어 있는지, 터미널을 다시 열었는지 확인하세요.")
    return path


def call_ai(engine, role, prompt, rnd, demo_dir, model=None):
    """AI를 한 번 부른다. 매번 새로 실행하므로 이전 대화를 기억하지 못한다.

    빈 임시 폴더에서 실행해서, 프로젝트 폴더의 AI-DLC 설정·훅이 끼어들지 않게 한다.
    필요한 내용은 전부 프롬프트에 넣어 보내므로 파일 접근이 필요 없다.
    """
    if engine == "demo":
        files = sorted(demo_dir.glob(f"{role}-round*.json"))
        pick = demo_dir / f"{role}-round{rnd}.json"
        return (pick if pick.exists() else files[-1]).read_text(encoding="utf-8")
    if engine == "claude":
        cmd = [find_cli("claude"), "-p", "--tools", "", "--no-session-persistence",
               "--output-format", "text"] + (["--model", model] if model else [])
        with tempfile.TemporaryDirectory() as tmp:
            done = subprocess.run(cmd, input=prompt, capture_output=True, text=True,
                                  encoding="utf-8", timeout=900, cwd=tmp)
        if done.returncode != 0:
            raise RuntimeError(f"claude 실행 실패: {done.stderr.strip()[:500]}")
        return done.stdout
    if engine == "codex":
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "last.txt"
            cmd = [find_cli("codex"), "exec", "--skip-git-repo-check", "--ephemeral",
                   "-s", "read-only", "-o", str(out)] + (["-m", model] if model else []) + ["-"]
            done = subprocess.run(cmd, input=prompt, capture_output=True, text=True,
                                  encoding="utf-8", timeout=900, cwd=tmp)
            if done.returncode != 0 or not out.exists():
                raise RuntimeError(f"codex 실행 실패: {done.stderr.strip()[:500]}")
            return out.read_text(encoding="utf-8")
    raise ValueError(engine)


def load_checks(path):
    spec = importlib.util.spec_from_file_location("task_checks", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.check


def render_table(result, schema):
    docs = result.get("documents", [])
    head = "| 항목 | 표준 단위 | " + " | ".join(d.get("vendor", d["file"]) for d in docs) + " |"
    rows = [head, "|" + " --- |" * (len(docs) + 2)]
    for f in schema["fields"]:
        cells = []
        for d in docs:
            it = d.get("fields", {}).get(f["key"], {})
            if it.get("status") == "ok":
                basis = f" ({it['basis']})" if it.get("basis") else ""
                cells.append(f"{it.get('value'):g}{basis}<br>`{it.get('source')}`")
            else:
                cells.append(str(it.get("status", "?")))
        rows.append(f"| {f['name']} | {f['unit']} | " + " | ".join(cells) + " |")
    return "\n".join(rows)


def main(argv=None):
    ap = argparse.ArgumentParser(description="작성 AI ↔ 평가 AI 자동 반복")
    ap.add_argument("task_dir", help="task.json이 있는 폴더 (예: task)")
    ap.add_argument("--author", default="claude", choices=["claude", "codex", "demo"])
    ap.add_argument("--reviewer", default="codex", choices=["claude", "codex", "demo"])
    ap.add_argument("--author-model", help="작성 AI 모델 (예: haiku, sonnet)")
    ap.add_argument("--reviewer-model", help="평가 AI 모델")
    ap.add_argument("--max-rounds", type=int)
    args = ap.parse_args(argv)

    task_dir = Path(args.task_dir).resolve()
    root = task_dir.parent
    task = json.loads((task_dir / "task.json").read_text(encoding="utf-8"))
    schema_text = (root / task["schema"]).read_text(encoding="utf-8")
    schema = json.loads(schema_text)
    author_rules = (root / task["author_prompt"]).read_text(encoding="utf-8")
    reviewer_rules = (root / task["reviewer_prompt"]).read_text(encoding="utf-8")
    check = load_checks(root / task["checks"])
    inputs = sorted(p.relative_to(root).as_posix()
                    for pattern in task["inputs"] for p in root.glob(pattern))
    if not inputs:
        sys.exit("입력 문서가 없어요. task.json의 inputs 경로를 확인하세요.")
    sources = "\n\n".join(numbered(root, f) for f in inputs)
    max_rounds = args.max_rounds or task.get("max_rounds", 5)

    run_dir = root / "runs" / datetime.now().strftime("%Y%m%d-%H%M%S")
    run_dir.mkdir(parents=True)
    demo_dir = root / "demo"
    log = [f"# 자동 반복 기록: {task['name']}", "",
           f"- 작성 AI: {args.author} / 평가 AI: {args.reviewer} / 최대 {max_rounds}회",
           f"- 입력: {', '.join(inputs)}", ""]
    print(f"[시작] {task['name']} — 작성 {args.author}, 평가 {args.reviewer}, 최대 {max_rounds}회")

    result, feedback, success = None, "", False
    for rnd in range(1, max_rounds + 1):
        rd = run_dir / f"round-{rnd}"
        rd.mkdir()
        # 1) 작성
        prompt = f"{author_rules}\n\n## 표준 양식\n```json\n{schema_text}\n```\n\n## 원문 (줄번호 포함)\n{sources}\n"
        if result is not None:
            prompt += (f"\n## 이전 결과\n```json\n{json.dumps(result, ensure_ascii=False, indent=1)}\n```\n"
                       f"\n## 받은 지적 (모두 반영해서 전체 JSON을 다시 출력)\n{feedback}\n")
        (rd / "author_prompt.md").write_text(prompt, encoding="utf-8")
        print(f"[{rnd}회차] 작성 AI 실행 중…")
        raw = call_ai(args.author, "author", prompt, rnd, demo_dir, args.author_model)
        (rd / "author_raw.txt").write_text(raw, encoding="utf-8")
        try:
            result = extract_json(raw)
        except (ValueError, json.JSONDecodeError):
            problems, review = ["작성 AI 출력이 JSON 형식이 아님"], {"verdict": "revise", "issues": []}
            result = result or {}
        else:
            (rd / "author_output.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
            # 2) 자동 검사
            problems = check(result, root, schema, inputs)
            # 3) 평가 (작성 AI의 생각은 모르고, 결과물·원문·검사 결과만 받는다)
            check_text = "\n".join(f"- {p}" for p in problems) or "- 모두 통과"
            rprompt = (f"{reviewer_rules}\n\n## 표준 양식\n```json\n{schema_text}\n```\n\n"
                       f"## 원문 (줄번호 포함)\n{sources}\n\n"
                       f"## 검사할 결과\n```json\n{json.dumps(result, ensure_ascii=False, indent=1)}\n```\n\n"
                       f"## 자동 검사 결과\n{check_text}\n")
            (rd / "reviewer_prompt.md").write_text(rprompt, encoding="utf-8")
            print(f"[{rnd}회차] 자동 검사 {'통과' if not problems else f'실패 {len(problems)}건'} → 평가 AI 실행 중…")
            rraw = call_ai(args.reviewer, "reviewer", rprompt, rnd, demo_dir, args.reviewer_model)
            (rd / "reviewer_raw.txt").write_text(rraw, encoding="utf-8")
            try:
                review = extract_json(rraw)
            except (ValueError, json.JSONDecodeError):
                review = {"verdict": "revise", "issues": [{"problem": "평가 AI 출력이 JSON 형식이 아님"}]}
        issues = review.get("issues", [])
        verdict = review.get("verdict", "revise")
        print(f"[{rnd}회차] 평가 AI 판정: {verdict} (지적 {len(issues)}건)")

        log += [f"## {rnd}회차", "", f"**자동 검사:** {'통과' if not problems else f'실패 {len(problems)}건'}"]
        log += [f"- {p}" for p in problems]
        log += ["", f"**평가 AI:** {verdict} (지적 {len(issues)}건)"]
        log += [f"- {i.get('file', '')} / {i.get('field', '')}: {i.get('problem', '')} (근거 {i.get('evidence', '-')})"
                for i in issues]
        log.append("")

        if not problems and verdict == "approve" and not issues:
            success = True
            break
        feedback = "\n".join([f"- [자동 검사] {p}" for p in problems] +
                             [f"- [평가 AI] {i.get('file', '')} / {i.get('field', '')}: {i.get('problem', '')} "
                              f"(근거 {i.get('evidence', '-')})" for i in issues])

    out_dir = root / "output"
    out_dir.mkdir(exist_ok=True)
    if success:
        (out_dir / "spec.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        table = render_table(result, schema)
        (out_dir / "spec.md").write_text(f"# {schema.get('title', '결과')}\n\n{table}\n", encoding="utf-8")
        log += [f"## 결과: 성공 ({rnd}회차에서 승인)", "", table, ""]
        print(f"[완료] {rnd}회차에서 승인 → output/spec.md, output/spec.json")
    else:
        log += [f"## 결과: 사람 확인 필요 ({max_rounds}회 안에 승인되지 않음)", "",
                "마지막 회차의 지적 사항을 사람이 보고 결정해야 해요.", ""]
        print(f"[중단] {max_rounds}회 안에 승인되지 않음 → 사람 확인 필요")
    (run_dir / "report.md").write_text("\n".join(log), encoding="utf-8")
    print(f"[기록] {run_dir.relative_to(root).as_posix()}/report.md")
    return 0 if success else 2


if __name__ == "__main__":
    sys.exit(main())
