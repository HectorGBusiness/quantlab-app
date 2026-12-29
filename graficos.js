'use strict';
// Indicadores (cálculo propio) y gráficos con Lightweight Charts de TradingView (licencia Apache 2.0).
const Ind = {
  sma(c, n) { let s = 0; return c.map((x, i) => { s += x; if (i >= n) s -= c[i - n]; return i >= n - 1 ? s / n : null; }); },
  ema(c, n) { const k = 2 / (n + 1), o = Array(c.length).fill(null); if (c.length < n) return o; let e = c.slice(0, n).reduce((a, b) => a + b, 0) / n; o[n - 1] = e; for (let i = n; i < c.length; i++) o[i] = e = c[i] * k + e * (1 - k); return o; },
  bandas(c, n = 20, d = 2) { return Ind.sma(c, n).map((m, i) => { if (m == null) return null; const s = Math.sqrt(c.slice(i - n + 1, i + 1).reduce((a, x) => a + (x - m) ** 2, 0) / n); return [m - d * s, m, m + d * s]; }); },
  rsi(c, n = 14) { const o = Array(c.length).fill(null); let g = 0, p = 0; for (let i = 1; i < c.length; i++) { const d = c[i] - c[i - 1], a = Math.max(d, 0), b = Math.max(-d, 0); if (i <= n) { g += a / n; p += b / n; } else { g = (g * (n - 1) + a) / n; p = (p * (n - 1) + b) / n; } if (i >= n) o[i] = p ? 100 - 100 / (1 + g / p) : g ? 100 : 50; } return o; },
  macd(c) { const a = Ind.ema(c, 12), b = Ind.ema(c, 26), m = c.map((_, i) => b[i] == null ? null : a[i] - b[i]), k = m.findIndex(x => x != null); if (k < 0) return c.map(() => null); const s = Ind.ema(m.slice(k), 9); return m.map((x, i) => x == null || s[i - k] == null ? null : [x, s[i - k], x - s[i - k]]); },
  vol(c, n = 20, anual = 252) { const r = c.map((x, i) => i ? Math.log(x / c[i - 1]) : 0); return c.map((_, i) => { if (i < n) return null; const v = r.slice(i - n + 1, i + 1), m = v.reduce((a, b) => a + b, 0) / n; return Math.sqrt(v.reduce((a, x) => a + (x - m) ** 2, 0) / (n - 1) * anual) * 100; }); },
  tendencia(c, n = 90) { const m = Math.min(n, c.length), y = c.slice(-m).map(Math.log), mx = (m - 1) / 2, my = y.reduce((a, b) => a + b, 0) / m; let a = 0, b = 0; y.forEach((v, i) => { a += (i - mx) * (v - my); b += (i - mx) ** 2; }); const p = a / b; return c.map((_, i) => i < c.length - m ? null : Math.exp(my + p * (i - (c.length - m) - mx))); },
  // Soportes y resistencias: precios donde el mercado giró varias veces en el último año
  niveles(b, precio, k = 5) {
    const v = b.slice(-252), g = [];
    for (let i = k; i < v.length - k; i++) { const w = v.slice(i - k, i + k + 1); if (v[i][2] === Math.max(...w.map(x => x[2]))) g.push(v[i][2]); if (v[i][3] === Math.min(...w.map(x => x[3]))) g.push(v[i][3]); }
    g.sort((a, c) => a - c); const z = [];
    for (const p of g) { const u = z.at(-1); if (u && p / u.p - 1 < .02) { u.p = (u.p * u.n + p) / ++u.n; } else z.push({p, n: 1}); }
    const f = z.filter(x => x.n >= 2); return {soporte: f.filter(x => x.p < precio).at(-1), resistencia: f.find(x => x.p > precio)};
  },
  agrupar(b, modo) { // semanas o meses a partir de días
    if (modo === 'D') return b; const o = []; let k0;
    for (const x of b) { const f = new Date(x[0] + 'T00:00Z'), k = modo === 'M' ? x[0].slice(0, 7) : Math.floor((f / 864e5 + 3) / 7); if (k !== k0) { o.push([...x]); k0 = k; } else { const u = o.at(-1); u[2] = Math.max(u[2], x[2]); u[3] = Math.min(u[3], x[3]); u[4] = x[4]; u[5] = (u[5] || 0) + (x[5] || 0); } } return o;
  }
};
const Graf = (() => {
  const L = () => window.LightweightCharts, C = {up: '#25b57c', dn: '#ef5b67', pr: '#e4e7ea', a: '#3987e5', b: '#c98500', c: '#d55181', gris: '#79828b'};
  let vivos = [];
  const limpiar = () => { vivos.forEach(v => { try { v.remove(); } catch { } }); vivos = []; };
  function crear(el, fmt, extra = {}) {
    const ch = L().createChart(el, {autoSize: true, layout: {background: {color: 'transparent'}, textColor: '#9da4ac', fontSize: 11, fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif', panes: {separatorColor: '#23272c', enableResize: false}, attributionLogo: true},
      grid: {vertLines: {visible: false}, horzLines: {color: '#1b1f23'}}, rightPriceScale: {borderVisible: false}, timeScale: {borderVisible: false, rightOffset: 7, minBarSpacing: .3}, localization: {locale: 'es-ES', priceFormatter: fmt},
      crosshair: {mode: 0, vertLine: {color: '#79828b', labelBackgroundColor: '#262a30'}, horzLine: {color: '#79828b', labelBackgroundColor: '#262a30'}}, handleScroll: {vertTouchDrag: false}, handleScale: {axisPressedMouseMove: false}, ...extra});
    vivos.push(ch); return ch;
  }
  const linea = (ch, t, v, color, o = {}, panel = 0) => { const s = ch.addSeries(L().LineSeries, {color, lineWidth: 2, priceLineVisible: false, lastValueVisible: false, crosshairMarkerRadius: 3, ...o}, panel); s.setData(t.map((x, i) => v[i] == null ? {time: x} : {time: x, value: v[i]})); return s; };
  // Lectura bajo el dedo: siempre con texto, no solo con color
  function lectura(ch, el, t, f) { const def = () => { el.innerHTML = f(t.length - 1); }; def(); const pos = new Map(t.map((x, i) => [String(x), i])); ch.subscribeCrosshairMove(p => { const i = p.time == null ? null : pos.get(typeof p.time === 'object' ? `${p.time.year}-${String(p.time.month).padStart(2, '0')}-${String(p.time.day).padStart(2, '0')}` : String(p.time)); i == null ? def() : el.innerHTML = f(i); }); }

  /** b: [fecha|segundos, apertura, máximo, mínimo, cierre, volumen]. o: {tipo, ind:Set, niveles, marcas, lineas, ver, fmt, diario, anual} */
  function principal(cont, b, o) {
    limpiar();
    if (b.length < 2) { cont.innerHTML = '<div class="vacio">Todavía no hay historia suficiente para dibujar.</div>'; return; }
    const on = k => o.ind.has(k), paneles = ['rsi', 'macd', 'volat'].filter(on).length;
    cont.innerHTML = `<div class="lec"></div><div class="lienzo ${paneles ? 'alto' : ''}" role="img" aria-label="Gráfico de precio"></div><div class="ley"></div>`;
    const [lec, lz, ley] = cont.children, t = b.map(x => x[0]), c = b.map(x => x[4]), ch = crear(lz, o.fmt), leyenda = [], fmt = o.fmt;
    if (!o.diario) ch.applyOptions({timeScale: {timeVisible: true, secondsVisible: false}});
    let s;
    if (o.tipo === 'velas') { s = ch.addSeries(L().CandlestickSeries, {upColor: C.up, downColor: C.dn, borderVisible: false, wickUpColor: C.up, wickDownColor: C.dn, priceLineColor: '#79828b'}); s.setData(b.map(x => ({time: x[0], open: x[1], high: x[2], low: x[3], close: x[4]}))); }
    else { s = ch.addSeries(o.tipo === 'area' ? L().AreaSeries : L().LineSeries, o.tipo === 'area' ? {lineColor: C.pr, topColor: 'rgba(228,231,234,.18)', bottomColor: 'rgba(228,231,234,0)', lineWidth: 2, priceLineColor: '#79828b'} : {color: C.pr, lineWidth: 2, priceLineColor: '#79828b'}); s.setData(b.map(x => ({time: x[0], value: x[4]}))); }
    const extra = {};
    const pon = (k, n, v, color, op) => { extra[n] = v; leyenda.push([color, n]); linea(ch, t, v, color, op); };
    if (on('ema20')) pon('ema20', 'EMA 20', Ind.ema(c, 20), C.a, {lineWidth: 1});
    if (on('sma50')) pon('sma50', 'Media 50', Ind.sma(c, 50), C.b, {lineWidth: 1});
    if (on('sma200')) pon('sma200', 'Media 200', Ind.sma(c, 200), C.c, {lineWidth: 1});
    if (on('boll')) { const B = Ind.bandas(c); [0, 2].forEach(k => linea(ch, t, B.map(x => x && x[k]), C.gris, {lineWidth: 1, lineStyle: 2})); leyenda.push([C.gris, 'Bandas de Bollinger (20, 2)']); }
    if (on('tend')) { linea(ch, t, Ind.tendencia(c), C.pr, {lineWidth: 1, lineStyle: 3}); leyenda.push([C.pr, 'Tendencia de 90 velas']); }
    if (on('vol') && b.some(x => x[5])) { const v = ch.addSeries(L().HistogramSeries, {priceScaleId: 'v', priceLineVisible: false, lastValueVisible: false, priceFormat: {type: 'volume'}}); v.setData(b.map(x => ({time: x[0], value: x[5] || 0, color: x[4] >= x[1] ? 'rgba(37,181,124,.32)' : 'rgba(239,91,103,.32)'}))); ch.priceScale('v').applyOptions({scaleMargins: {top: .82, bottom: 0}, visible: false}); s.priceScale().applyOptions({scaleMargins: {top: .06, bottom: .2}}); }
    const pl = (p, title, color, st = 2) => p != null && s.createPriceLine({price: p, color, lineWidth: 1, lineStyle: st, axisLabelVisible: true, title});
    if (on('niv') && o.niveles) { pl(o.niveles.soporte?.p, 'Soporte', '#5f9e85'); pl(o.niveles.resistencia?.p, 'Resistencia', '#b0737a'); }
    (o.lineas || []).forEach(l => pl(l.p, l.t, l.c, l.st ?? 0));
    if (o.marcas?.length) { const pos = o.marcas.map(m => { let i = t.findLastIndex(x => x <= m.t); return i < 0 ? null : {time: t[i], position: m.compra ? 'belowBar' : 'aboveBar', shape: m.compra ? 'arrowUp' : 'arrowDown', color: m.compra ? C.up : C.dn, text: m.texto}; }).filter(Boolean); pos.sort((x, y) => x.time < y.time ? -1 : x.time > y.time ? 1 : 0); L().createSeriesMarkers(s, pos); }
    let panel = 1; const sub = [];
    if (on('rsi')) { const v = Ind.rsi(c), r = linea(ch, t, v, C.a, {lineWidth: 1}, panel++); [30, 70].forEach(p => r.createPriceLine({price: p, color: '#4b535b', lineWidth: 1, lineStyle: 2, axisLabelVisible: false, title: ''})); sub.push(['RSI', v]); leyenda.push([C.a, 'RSI 14 (guías en 30 y 70)']); }
    if (on('macd')) { const v = Ind.macd(c), k = panel++, hs = ch.addSeries(L().HistogramSeries, {priceLineVisible: false, lastValueVisible: false}, k); hs.setData(t.map((x, i) => v[i] ? {time: x, value: v[i][2], color: v[i][2] >= 0 ? 'rgba(37,181,124,.55)' : 'rgba(239,91,103,.55)'} : {time: x})); linea(ch, t, v.map(x => x && x[0]), C.a, {lineWidth: 1}, k); linea(ch, t, v.map(x => x && x[1]), C.b, {lineWidth: 1}, k); sub.push(['MACD', v.map(x => x && x[0])]); leyenda.push([C.a, 'MACD'], [C.b, 'Señal del MACD']); }
    if (on('volat')) { const v = Ind.vol(c, 20, o.anual); linea(ch, t, v, C.c, {lineWidth: 1}, panel++); sub.push(['Volatilidad %', v]); leyenda.push([C.c, 'Volatilidad anual (20)']); }
    ch.panes().forEach((p, i) => p.setStretchFactor(i ? 1 : 3));
    lectura(ch, lec, t, i => { const x = b[i], ant = b[i - 1], v = ant ? x[4] / ant[4] - 1 : null; return `<b>${o.fecha(x[0])}</b> · ${o.tipo === 'velas' ? `A ${fmt(x[1])} · Máx ${fmt(x[2])} · Mín ${fmt(x[3])} · C ${fmt(x[4])}` : fmt(x[4])}${v == null ? '' : ` · <span class="${v >= 0 ? 'up' : 'dn'}">${o.pct(v)}</span>`}${Object.entries(extra).map(([n, z]) => z[i] == null ? '' : ` · ${n} ${fmt(z[i])}`).join('')}${sub.map(([n, z]) => z[i] == null ? '' : ` · ${n} ${fmt(z[i])}`).join('')}`; });
    ley.innerHTML = leyenda.map(([k, n]) => `<span><i style="background:${k}"></i>${n}</span>`).join('');
    if (o.ver && b.length > o.ver) ch.timeScale().setVisibleLogicalRange({from: b.length - o.ver, to: b.length + 7}); else ch.timeScale().fitContent();
  }
  /** Varias series sobre la misma base. series: [{n, d:[[t, v]]}] */
  function comparar(cont, series, o) {
    if (!o.junto) limpiar();
    const ok = series.filter(s => s.d.length > 1);
    if (!ok.length) { cont.innerHTML = '<div class="vacio">Todavía no hay historia suficiente para dibujar.</div>'; return; }
    cont.innerHTML = `<div class="lec"></div><div class="lienzo ${o.bajo ? 'bajo' : ''}" role="img" aria-label="${o.aria || 'Comparación'}"></div><div class="ley"></div>`;
    const [lec, lz, ley] = cont.children, ch = crear(lz, o.fmt), col = [C.a, C.b, C.c, C.pr];
    if (o.horas) ch.applyOptions({timeScale: {timeVisible: true}});
    const t = [...new Set(ok.flatMap(s => s.d.map(x => x[0])))].sort((a, b) => a < b ? -1 : 1), M = ok.map(s => new Map(s.d));
    const vals = M.map(m => { let u = null; return t.map(x => (u = m.get(x) ?? u)); });
    const S = ok.map((s, k) => linea(ch, t, vals[k], col[k], {lastValueVisible: ok.length > 1}));
    if (o.base != null) S[0].createPriceLine({price: o.base, color: '#79828b', lineWidth: 1, lineStyle: 2, axisLabelVisible: false, title: ''});
    lectura(ch, lec, t, i => `<b>${o.fecha(t[i])}</b>${ok.map((s, k) => vals[k][i] == null ? '' : ` · ${ok.length > 1 ? Esc(s.n) + ' ' : ''}${o.fmt(vals[k][i])}`).join('')}`);
    ley.innerHTML = ok.length > 1 ? ok.map((s, k) => `<span><i style="background:${col[k]}"></i>${Esc(s.n)}</span>`).join('') : '';
    ch.timeScale().fitContent();
  }
  const Esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  return {principal, comparar, limpiar};
})();
