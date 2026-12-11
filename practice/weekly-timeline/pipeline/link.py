"""2단계: 항목을 업무(task)로 연결하고 주차별 타임라인 생성(output/timeline.json).

- 연결 기준: config/task_map.json 별칭(사람이 확인한 정답본)
- 이번 주 실적이 없는데 지난주 계획에 있던 업무 → '누락 의심'
- 계획 없이 처음 등장한 실적 → '신규' 표시
- 진행률이 지난주와 같음 → '진척 없음' 표시
"""
from common import OUTPUT, TASK_MAP, load_json, norm, save_json

SEVERITY = {"지연": 5, "누락 의심": 4, "확인 필요": 3, "이월": 2, "보류": 2, "진행": 1, "완료": 0}


def match_tasks(project_map, text):
    t = norm(text)
    hits = []
    for tid, task in project_map["tasks"].items():
        if any(norm(a) in t for a in task["aliases"]):
            hits.append(tid)
    return hits


def main():
    data = load_json(OUTPUT / "items.json")
    task_map = load_json(TASK_MAP)
    items = data["items"]
    weeks = sorted({it["week"] for it in items})
    week_labels = {r["week"]: r["week_label"] for r in data["reports"]}

    unlinked = []
    for it in items:
        if it["section"] == "issue":
            it["tasks"] = []
            continue
        it["tasks"] = match_tasks(task_map[it["project"]], it["title"])
        if not it["tasks"]:
            unlinked.append(it)

    projects = []
    for pid, pmap in task_map.items():
        if pid.startswith("_"):
            continue
        p_items = [it for it in items if it["project"] == pid]
        tasks = []
        for tid, task in pmap["tasks"].items():
            cells, seen = {}, False
            prev_pct = None
            for i, wk in enumerate(weeks):
                results = [it for it in p_items if it["week"] == wk and it["section"] == "result" and tid in it["tasks"]]
                prev_plans = [it for it in p_items if i > 0 and it["week"] == weeks[i - 1]
                              and it["section"] == "plan" and tid in it["tasks"]]
                flags = []
                if results:
                    worst = max(results, key=lambda r: SEVERITY.get(r["status"], 3))
                    status, pct = worst["status"], worst["percent"]
                    if i > 0 and not seen and not prev_plans:
                        flags.append("신규")
                    if status == "진행" and pct is not None and pct == prev_pct:
                        flags.append("진척 없음")
                    if len(results[0]["tasks"]) > 1:
                        flags.append("병합 항목")
                    cells[wk] = {"status": status, "percent": pct, "flags": flags,
                                 "evidence": [{"text": r["raw"], "source": r["source"]} for r in results]
                                 + [{"text": "(지난주 계획) " + p["raw"], "source": p["source"]} for p in prev_plans]}
                    seen = True
                    prev_pct = pct if status == "진행" else None
                elif prev_plans:
                    cells[wk] = {"status": "누락 의심", "percent": None, "flags": [],
                                 "evidence": [{"text": "(지난주 계획) " + p["raw"], "source": p["source"]} for p in prev_plans]}
                    prev_pct = None
            next_plans = [it for it in p_items if it["week"] == weeks[-1] and it["section"] == "plan" and tid in it["tasks"]]
            tasks.append({"id": tid, "name": task["name"], "cells": cells,
                          "next_plan": [{"text": p["raw"], "source": p["source"]} for p in next_plans]})
        issues = [{"week": it["week"], "text": it["raw"], "source": it["source"]}
                  for it in p_items if it["section"] == "issue"]
        projects.append({"id": pid, "name": pmap["name"], "tasks": tasks, "issues": issues})

    save_json(OUTPUT / "timeline.json", {
        "weeks": [{"id": w, "label": week_labels.get(w, w)} for w in weeks],
        "projects": projects,
        "unlinked": [{"project": u["project"], "week": u["week"], "text": u["raw"], "source": u["source"]} for u in unlinked],
    })
    print(f"[link] 업무 {sum(len(p['tasks']) for p in projects)}개, 미연결 항목 {len(unlinked)}개")


if __name__ == "__main__":
    main()
