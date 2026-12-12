// 관리자용 점검 스크립트 (수강생용 아님).
// weekly-timeline/answers/dashboard.html에 엑셀 3개를 넣고, 기대 결과(weekly-expected-cells.json)와 칸마다 비교한다.
// 함정 6(B 4주차 구역 제목)을 모르는 변환기라면 '엑셀에서 빠진 항목' 검사가 잡는지도 확인한다.
// 실행: node practice/dev/check-weekly-dashboard.js   (Playwright와 Chromium 필요)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const W = path.join(__dirname, '..', 'weekly-timeline');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1500, height: 1000 } });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.join(W, 'answers', 'dashboard.html'));
  const files = ['PRJ-A-weekly.xlsx', 'PRJ-B-weekly.xlsx', 'PRJ-C-weekly.xlsx'].map(f => path.join(W, 'reports', f));
  await p.setInputFiles('#files', files);
  await p.waitForSelector('#grid .cell');
  const d = await p.evaluate(() => ({
    items: DATA.items.length, missing: DATA.missing.length, unlinked: DATA.unlinked.length,
    cells: Object.fromEntries(DATA.projects.flatMap(pr => pr.tasks.flatMap(t => Object.entries(t.cells).map(([w, c]) =>
      [t.id + '|' + w, { s: c.status, p: c.percent, f: c.flags, e: c.evidence.map(x => x.source) }])))),
  }));
  const ref = JSON.parse(fs.readFileSync(path.join(__dirname, 'weekly-expected-cells.json')));
  let diff = 0;
  for (const [k, want] of Object.entries(ref)) {
    if (JSON.stringify(d.cells[k]) !== JSON.stringify(want)) { diff++; console.log('다름', k, JSON.stringify(want), JSON.stringify(d.cells[k])); }
  }
  await p.evaluate(() => { SECTION_ALIASES.result = ['금주 실적']; });
  await p.setInputFiles('#files', []);
  await p.setInputFiles('#files', files);
  await p.waitForFunction(() => DATA.missing.length > 0, null, { timeout: 5000 }).catch(() => {});
  const naive = await p.evaluate(() => DATA.missing.map(m => m.source || JSON.stringify(m)));
  await b.close();
  const ok = d.items === 65 && d.missing === 0 && d.unlinked === 0 && diff === 0 && naive.length > 0 && errs.length === 0;
  console.log(`항목 ${d.items}/65, 빠진 항목 ${d.missing}, 미연결 ${d.unlinked}, 기대와 다른 칸 ${diff}/${Object.keys(ref).length}`);
  console.log(`함정 6 재현 시 빠진 항목 검사: ${naive.length}건 잡음`);
  console.log(`페이지 오류 ${errs.length}건`, errs);
  console.log(ok ? '통과' : '실패');
  process.exit(ok ? 0 : 1);
})();
