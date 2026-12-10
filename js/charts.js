function fmtDate(ts) {
  const d = new Date(ts);
  return d.getDate() + '/' + (d.getMonth() + 1);
}

function niceStep(range) {
  const raw = range / 4;
  const p = Math.pow(10, Math.floor(Math.log10(raw || 1)));
  const n = raw / p;
  return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * p;
}

export function lineChart(points, unit, fmt) {
  const f = fmt || (v => Math.round(v * 10) / 10);
  if (!points.length) return '<p class="muted">Pas encore de données.</p>';
  const W = 340, H = 200, L = 40, R = 14, T = 16, B = 28;
  const ys = points.map(p => p.y);
  let lo = Math.min(...ys), hi = Math.max(...ys);
  if (hi - lo < 4) { lo -= 2; hi += 2; }
  const step = niceStep(hi - lo);
  lo = Math.floor(lo / step) * step;
  hi = Math.ceil(hi / step) * step;
  const n = points.length;
  const x = i => n === 1 ? L + (W - L - R) / 2 : L + (i * (W - L - R)) / (n - 1);
  const y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
  let grid = '';
  for (let v = lo; v <= hi + 1e-9; v += step) {
    grid += `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="axis" x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${f(v)}</text>`;
  }
  const labelIdx = n <= 4 ? points.map((_, i) => i) : [0, Math.floor((n - 1) / 2), n - 1];
  const xl = labelIdx.map(i => `<text class="axis" x="${x(i)}" y="${H - 8}" text-anchor="middle">${fmtDate(points[i].t)}</text>`).join('');
  const path = points.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.y).toFixed(1)).join(' ');
  const dots = points.map((p, i) => `<g class="pt" data-tip="${fmtDate(p.t)} : ${p.label || (f(p.y) + ' ' + unit)}" data-x="${x(i)}" data-y="${y(p.y)}"><circle class="hit" cx="${x(i)}" cy="${y(p.y)}" r="14"/><circle class="dot" cx="${x(i)}" cy="${y(p.y)}" r="4"/></g>`).join('');
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" class="line-chart">${grid}${xl}<path class="line" d="${path}"/>${dots}<g class="tip" visibility="hidden"><rect rx="6" height="24"/><text y="16"></text></g></svg></div>`;
}

export function bindChartTips(root) {
  root.querySelectorAll('svg.line-chart').forEach(svg => {
    const tip = svg.querySelector('.tip');
    const rect = tip.querySelector('rect');
    const text = tip.querySelector('text');
    svg.querySelectorAll('.pt').forEach(pt => {
      const show = () => {
        svg.querySelectorAll('.pt').forEach(p => p.classList.remove('on'));
        pt.classList.add('on');
        text.textContent = pt.dataset.tip;
        const w = text.getComputedTextLength() + 16;
        let tx = +pt.dataset.x - w / 2;
        tx = Math.max(2, Math.min(340 - w - 2, tx));
        let ty = +pt.dataset.y - 34;
        if (ty < 0) ty = +pt.dataset.y + 12;
        rect.setAttribute('width', w);
        rect.setAttribute('x', tx);
        rect.setAttribute('y', ty);
        text.setAttribute('x', tx + 8);
        text.setAttribute('y', ty + 16);
        tip.setAttribute('visibility', 'visible');
      };
      pt.addEventListener('pointerenter', show);
      pt.addEventListener('click', show);
    });
  });
}

export function volumeBars(rows) {
  const max = Math.max(...rows.map(r => r.hi + 4), ...rows.map(r => r.v));
  const pct = v => (v / max) * 100;
  return `<div class="vbars">
    ${rows.map(r => {
      const state = r.v < r.lo ? 'low' : r.v > r.hi ? 'high' : 'ok';
      const label = state === 'low' ? 'sous l’objectif' : state === 'high' ? 'au-dessus' : 'dans l’objectif';
      return `<div class="vrow" title="${r.name} : ${r.v} séries (${label}, objectif ${r.lo} à ${r.hi})">
        <span class="vname">${r.name}</span>
        <span class="vtrack">
          <span class="vband" style="left:${pct(r.lo)}%;width:${pct(r.hi) - pct(r.lo)}%"></span>
          <span class="vfill" style="width:${Math.max(pct(r.v), r.v ? 2 : 0)}%"></span>
        </span>
        <span class="vval">${r.v}</span>
      </div>`;
    }).join('')}
    <p class="muted small">Zone claire : objectif de séries par semaine pour chaque zone, plus élevé pour tes priorités (fessiers, cuisses, ventre). Les muscles secondaires comptent pour ½ série.</p>
  </div>`;
}
