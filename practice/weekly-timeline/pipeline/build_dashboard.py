"""2단계(마지막): timeline.json → 브라우저로 여는 대시보드(output/dashboard.html).

서버·외부 라이브러리 없이 HTML 파일 하나로 동작함.
"""
import json

from common import OUTPUT, load_json

TEMPLATE = r"""<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>사업과제 주간보고 타임라인</title>
<style>
  :root {
    --bg:#f6f7f9; --card:#fff; --ink:#1d2330; --muted:#677084; --line:#e3e6ec;
    --done:#1f8a5b; --doing:#2f6fd6; --late:#d23f3f; --miss:#d9822b; --check:#8a5cd1; --carry:#8c7a3e;
  }
  * { box-sizing:border-box; }
  body { margin:0; font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;
         background:var(--bg); color:var(--ink); font-size:14px; }
  header { padding:24px 28px 12px; }
  h1 { margin:0 0 4px; font-size:22px; }
  .sub { color:var(--muted); }
  .summary { display:flex; gap:10px; flex-wrap:wrap; margin-top:14px; }
  .stat { background:var(--card); border:1px solid var(--line); border-radius:10px; padding:10px 14px; min-width:110px; }
  .stat b { display:block; font-size:22px; }
  .stat span { color:var(--muted); font-size:12px; }
  .toolbar { display:flex; gap:8px; flex-wrap:wrap; padding:6px 28px 14px; align-items:center; }
  .toolbar button { border:1px solid var(--line); background:var(--card); border-radius:999px; padding:6px 14px; cursor:pointer; font:inherit; }
  .toolbar button[aria-pressed=true] { background:var(--ink); color:#fff; border-color:var(--ink); }
  .toolbar label { margin-left:auto; color:var(--muted); display:flex; gap:6px; align-items:center; cursor:pointer; }
  main { display:flex; gap:16px; padding:0 28px 28px; align-items:flex-start; }
  .board { flex:1; overflow-x:auto; background:var(--card); border:1px solid var(--line); border-radius:12px; }
  table { border-collapse:collapse; width:100%; min-width:760px; }
  th, td { border-bottom:1px solid var(--line); padding:8px 10px; text-align:left; vertical-align:top; }
  thead th { position:sticky; top:0; background:#fafbfc; font-size:12px; color:var(--muted); font-weight:600; }
  thead th small { display:block; font-weight:400; }
  tr.project th { background:#eef1f6; font-size:14px; }
  tr.project th .pid { color:var(--muted); font-weight:400; margin-right:6px; }
  td.task { width:220px; }
  td.task .tid { color:var(--muted); font-size:12px; }
  .cell { width:100%; text-align:left; border:1px solid transparent; background:none; border-radius:8px; padding:6px 8px; cursor:pointer; font:inherit; color:inherit; }
  .cell:hover, .cell:focus-visible { border-color:var(--line); background:#f8f9fb; outline:none; }
  .cell.selected { border-color:var(--ink); }
  .pill { display:inline-flex; align-items:center; gap:4px; padding:2px 9px; border-radius:999px; font-size:12px; font-weight:600; color:#fff; }
  .s-완료 { background:var(--done); } .s-진행 { background:var(--doing); } .s-지연 { background:var(--late); }
  .s-누락 { background:#fff; color:var(--miss); border:1.5px dashed var(--miss); }
  .s-확인 { background:var(--check); } .s-이월, .s-보류 { background:var(--carry); }
  .bar { height:4px; background:#e9edf3; border-radius:4px; margin-top:6px; overflow:hidden; }
  .bar i { display:block; height:100%; background:var(--doing); }
  .flags { margin-top:4px; display:flex; gap:4px; flex-wrap:wrap; }
  .flag { font-size:11px; color:var(--muted); border:1px solid var(--line); border-radius:4px; padding:0 5px; }
  .flag.warn { color:var(--miss); border-color:#f0c9a0; }
  .plan { font-size:12px; color:var(--muted); min-width:150px; }
  tr.issues td { background:#fffdf6; font-size:12px; color:#6b5a1e; }
  tr.issues ul { margin:0; padding-left:16px; }
  aside { width:320px; flex-shrink:0; background:var(--card); border:1px solid var(--line); border-radius:12px; padding:16px; position:sticky; top:16px; }
  aside h2 { font-size:15px; margin:0 0 4px; }
  aside .muted { color:var(--muted); font-size:12px; }
  .ev { border-left:3px solid var(--line); padding:6px 10px; margin:10px 0; background:#fafbfc; border-radius:0 6px 6px 0; }
  .ev code { display:block; font-size:11px; color:var(--muted); margin-top:4px; word-break:break-all; }
  .legend { display:flex; gap:10px; flex-wrap:wrap; padding:0 28px 28px; color:var(--muted); font-size:12px; align-items:center; }
  .hidden { display:none; }
  @media (max-width: 1000px) { main { flex-direction:column; } aside { width:100%; position:static; } }
</style>
</head>
<body>
<header>
  <h1>사업과제 주간보고 타임라인</h1>
  <div class="sub" id="period"></div>
  <div class="summary" id="summary"></div>
</header>
<div class="toolbar" id="toolbar" role="group" aria-label="과제 선택"></div>
<main>
  <div class="board"><table id="grid"></table></div>
  <aside id="detail" aria-live="polite">
    <h2>칸을 눌러 근거 보기</h2>
    <p class="muted">각 상태가 어느 주간보고의 몇 번째 줄에서 나왔는지 보여줌.</p>
  </aside>
</main>
<div class="legend">
  <span class="pill s-완료">완료</span><span class="pill s-진행">진행</span><span class="pill s-지연">지연</span>
  <span class="pill s-이월">이월</span><span class="pill s-확인">확인 필요</span><span class="pill s-누락">누락 의심</span>
  <span>· 누락 의심 = 지난주 계획에 있었는데 이번 주 보고에 없음</span>
</div>
<script>
const DATA = __DATA__;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cls = s => 's-' + s.split(' ')[0];
const WARN = new Set(['누락 의심','확인 필요','지연']);
const WARN_FLAGS = new Set(['진척 없음']);
let filter = 'ALL', onlyWarn = false, selected = null;

document.getElementById('period').textContent =
  `${DATA.weeks[0].label} ~ ${DATA.weeks[DATA.weeks.length-1].label} · 과제 ${DATA.projects.length}개 · 주간보고 원문 기준 자동 생성`;

function counts() {
  const c = {'지연':0,'누락 의심':0,'확인 필요':0,'진척 없음':0};
  DATA.projects.forEach(p => p.tasks.forEach(t => {
    Object.values(t.cells).forEach(x => { if (x.status in c) c[x.status]++; x.flags.forEach(f => { if (f in c) c[f]++; }); });
  }));
  return c;
}
const c = counts();
document.getElementById('summary').innerHTML =
  `<div class="stat"><b>${DATA.projects.reduce((n,p)=>n+p.tasks.length,0)}</b><span>추적 중인 업무</span></div>` +
  Object.entries(c).map(([k,v]) => `<div class="stat"><b>${v}</b><span>${k}</span></div>`).join('') +
  `<div class="stat"><b>${DATA.unlinked.length}</b><span>미연결 항목</span></div>`;

const tb = document.getElementById('toolbar');
function renderToolbar() {
  tb.innerHTML = [['ALL','전체'], ...DATA.projects.map(p => [p.id, p.name])]
    .map(([id,name]) => `<button data-p="${id}" aria-pressed="${filter===id}">${esc(name)}</button>`).join('') +
    `<label><input type="checkbox" id="warn" ${onlyWarn?'checked':''}> 확인할 것만 보기</label>`;
}
tb.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { filter = b.dataset.p; render(); } });
tb.addEventListener('change', e => { if (e.target.id === 'warn') { onlyWarn = e.target.checked; render(); } });

function needsCheck(t) {
  return Object.values(t.cells).some(x => WARN.has(x.status) || x.flags.some(f => WARN_FLAGS.has(f)));
}
function cellHtml(p, t, w) {
  const x = t.cells[w.id];
  if (!x) return '<td></td>';
  const key = `${t.id}|${w.id}`;
  const pct = x.percent != null ? ` ${x.percent}%` : '';
  const bar = x.status === '진행' && x.percent != null ? `<div class="bar"><i style="width:${x.percent}%"></i></div>` : '';
  const flags = x.flags.length ? `<div class="flags">${x.flags.map(f => `<span class="flag ${WARN_FLAGS.has(f)?'warn':''}">${esc(f)}</span>`).join('')}</div>` : '';
  return `<td><button class="cell ${selected===key?'selected':''}" data-key="${key}" aria-label="${esc(t.name)} ${esc(w.label)} ${esc(x.status)}">
    <span class="pill ${cls(x.status)}">${esc(x.status)}${pct}</span>${bar}${flags}</button></td>`;
}
function render() {
  renderToolbar();
  let h = '<thead><tr><th>업무</th>' + DATA.weeks.map(w => {
    const [, wk, range] = w.label.match(/(\d주차)\s*\((.*)\)/) || [null, w.label, ''];
    return `<th>${esc(wk)}<small>${esc(range)}</small></th>`;
  }).join('') + '<th>다음 주 계획</th></tr></thead><tbody>';
  DATA.projects.filter(p => filter==='ALL' || p.id===filter).forEach(p => {
    const tasks = p.tasks.filter(t => !onlyWarn || needsCheck(t));
    h += `<tr class="project"><th colspan="${DATA.weeks.length+2}"><span class="pid">${esc(p.id)}</span>${esc(p.name)}</th></tr>`;
    tasks.forEach(t => {
      h += `<tr><td class="task"><div class="tid">${esc(t.id)}</div>${esc(t.name)}</td>` +
        DATA.weeks.map(w => cellHtml(p, t, w)).join('') +
        `<td class="plan">${t.next_plan.map(n => esc(n.text)).join('<br>')}</td></tr>`;
    });
    if (!onlyWarn) {
      h += `<tr class="issues"><td>이슈·리스크</td>` + DATA.weeks.map(w => {
        const is = p.issues.filter(i => i.week === w.id);
        return `<td>${is.length ? '<ul>' + is.map(i => `<li>${esc(i.text)}</li>`).join('') + '</ul>' : ''}</td>`;
      }).join('') + '<td></td></tr>';
    }
  });
  document.getElementById('grid').innerHTML = h + '</tbody>';
}
document.getElementById('grid').addEventListener('click', e => {
  const b = e.target.closest('.cell'); if (!b) return;
  selected = b.dataset.key;
  const [tid, wid] = selected.split('|');
  const p = DATA.projects.find(p => p.tasks.some(t => t.id === tid));
  const t = p.tasks.find(t => t.id === tid), x = t.cells[wid], w = DATA.weeks.find(w => w.id === wid);
  document.getElementById('detail').innerHTML =
    `<h2>${esc(t.id)} ${esc(t.name)}</h2><div class="muted">${esc(p.name)} · ${esc(w.label)}</div>
     <p><span class="pill ${cls(x.status)}">${esc(x.status)}${x.percent!=null?' '+x.percent+'%':''}</span>
     ${x.flags.map(f => `<span class="flag">${esc(f)}</span>`).join(' ')}</p>
     <div class="muted">원문 근거</div>` +
    x.evidence.map(ev => `<div class="ev">${esc(ev.text)}<code>${esc(ev.source)}</code></div>`).join('');
  render();
});
render();
</script>
</body>
</html>
"""


def main():
    data = load_json(OUTPUT / "timeline.json")
    html = TEMPLATE.replace("__DATA__", json.dumps(data, ensure_ascii=False).replace("</", "<\\/"))
    (OUTPUT / "dashboard.html").write_text(html, encoding="utf-8")
    print("[dashboard] output/dashboard.html 생성")


if __name__ == "__main__":
    main()
