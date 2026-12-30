'use strict';
// Ganancias y pérdidas. La cartera principal es la de los diez agentes; las meme coins van aparte y no se suman a ella. Solo suma lo que manda el servidor.
const Res = (() => {
  const CAR = {equipo: {n: 'Los diez agentes', c: 'vi', i: 'equipo', a: 'data-eq="panel"'}, memes: {n: 'Meme coins', c: 'am', i: 'moneda', a: 'data-op="resultados"'}};
  const DIA = 864e5, MEME = 5, FALLO = .1; // las meme coins compran siempre 5 $, y un envío fallido cuesta 0,10 $ en la simulación
  const diaK = t => { const f = fecha(t); return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`; }, deK = k => new Date(k + 'T12:00:00');
  const nomDia = k => k === diaK(Date.now()) ? 'Hoy' : k === diaK(Date.now() - DIA) ? 'Ayer' : may(semana(deK(k)));
  // Por debajo de un céntimo se enseñan tres decimales para que se vea el signo
  const dinS = x => x && Math.abs(x) < .01 ? sig(x, 3) + usd(Math.abs(x), 3) : usdS(x), signo = x => Math.abs(x || 0) < .0005 ? 0 : x;
  const FL = {up: 'M5 1.200l4.300 7.300H.7z', dn: 'M5 8.800L.7 1.500h8.600z', mu: 'M1 4.200h8v1.600H1z'}, flecha = r => new Html(`<svg class="fl" viewBox="0 0 10 10" aria-hidden="true"><path d="${FL[cls(signo(r))]}"/></svg>`);
  const marca = (r, f = dinS) => h`<b class="pl ${cls(signo(r))}">${flecha(r)}${din(r, f)}</b>`, chip = p => h`<span class="chip ${cls(p)}">${flecha(p)}${pct(p)}</span>`;
  /** Importe grande, con los céntimos más pequeños. */
  const gran = x => { const [a, b] = usdS(x).split(','); return Math.abs(x) < 100 ? h`<span class="priv">${usdS(x)}</span>` : h`<span class="priv">${a}<small>,${b}</small></span>`; };
  const hero = ({t, r, p, lin, mas}) => h`<div class="caja hero ${cls(signo(r))}"><span class="mini">${t}</span><div class="grande ${cls(signo(r))}">${gran(r)}</div><div class="hl">${chip(p)}<span class="mu">${lin}</span></div>${mas}</div>`;
  const reparto = (g, p) => g + p > 0 && h`<div class="reparto" aria-hidden="true"><i class="bu" style="flex:${g}"></i><i class="bd" style="flex:${p}"></i></div>`;

  // ---------- operaciones, todas con la misma forma ----------
  const dura = m => m == null ? '—' : m < 120 ? Math.round(m) + ' min' : m < 2880 ? num(m / 60).replace(',00', '') + ' h' : Math.round(m / 1440) + ' días';
  const id = o => `${o.ts}|${o.tipo}|${o.estrategia}|${o.simbolo || o.token || ''}`; // dos estrategias pueden vender lo mismo a la vez
  const deAbierta = p => ({m: 'memes', ab: true, k: 'a' + p.mercado + p.estrategia + (p.simbolo || p.token), t: p.desde, q: p.estrategia, sim: p.simbolo, nom: p.activo, red: p.token && 'Solana', imp: p.importe, r: p.importe * (p.cambio || 0), pct: p.cambio, ent: p.entrada, act: p.actual, stop: p.stop, obj: p.objetivo, ruta: ruta(p), nota: ''});
  function deHistorial(o) {
    const d = o.porque, imp = o.importe ?? (/open|close/.test(o.tipo) ? MEME : null);
    return {m: 'memes', k: 'h' + id(o), t: o.ts, q: o.estrategia, sim: o.simbolo, nom: o.activo || o.estrategia, red: o.token && 'Solana', imp, r: o.pnl, pct: o.pnl != null && imp ? o.pnl / imp : null, ruta: (o.simbolo || o.token) && ruta(o), tipo: {open: 'Compra', close: 'Cerrada', fail: 'Compra fallida', halt: 'Detenida'}[o.tipo] || o.tipo, ico: o.tipo === 'halt' && h`<i class="ins" style="background:var(--s3)">${svg('avisos')}</i>`,
      datos: [o.precio != null && [num(o.precio), o.tipo === 'close' ? 'precio de salida' : 'precio'], imp != null && [usd(imp), 'invertido'], o.minutos != null && [dura(o.minutos), 'duró']],
      nota: [o.motivo && `Motivo: ${o.motivo}.`, o.tipo === 'close' && o.pnl < 0 && /ganancia/.test(o.motivo) && 'El precio llegó al objetivo, pero lo que costó comprar y vender fue más que la subida.', d && `Por qué entró: ${d.cambio_1h >= 0 ? 'subió' : 'bajó'} ${num(Math.abs(d.cambio_1h))} % en 1 h, ${d.compras_1h} compras y ${d.ventas_1h} ventas, liquidez ${grande(d.liquidez)} $, ${num(d.edad_h)} h de vida.`].filter(Boolean).join('\n')};
  }
  /** Una operación: icono, de quién es, si sigue abierta y cuánto gana o pierde. Al tocarla se abre el detalle. */
  function fila(x, soloHora) {
    const tipo = x.tipo || (x.ab ? 'Abierta' : 'Cerrada'), pos = x.ab && x.stop && x.obj ? Math.max(0, Math.min(100, (x.act - x.stop) / (x.obj - x.stop) * 100)) : null;
    const datos = x.datos || [[usd(x.imp), 'invertido'], [din(x.imp + x.r), 'vale ahora'], [num(x.ent), 'precio de entrada'], [num(x.act), 'precio ahora'], pos == null && [x.stop ? num(x.stop) : 'Sin límite', 'límite de pérdida'], pos == null && [x.obj ? num(x.obj) : 'Sin fijar', 'objetivo']];
    return h`<details class="op" data-k="${x.k}"><summary>${x.ico || insignia(x.sim, x.nom, x.red)}<div class="t"><b>${x.nom}</b><span><i class="cu ${CAR[x.m].c}"></i>${[x.q, soloHora ? soloH(x.t) : horaC(x.t)].filter(Boolean).join(' · ')}</span></div><div class="n">${x.r == null ? x.imp != null && h`<b class="pl">${din(x.imp)}</b>` : marca(x.r)}<span><em class="${x.ab ? 'ab' : ''}">${tipo}</em>${x.pct != null && h` <i class="${cls(signo(x.r))}">${pct(x.pct, Math.abs(x.pct) < .1 ? 2 : 1)}</i>`}</span></div></summary>
<div class="dx">${datos.some(Boolean) && cif(datos)}${pos != null && h`<div class="barra"><i style="left:${pos}%"></i></div><div class="ext"><span>Límite ${num(x.stop)}</span><span>Objetivo ${num(x.obj)}</span></div>`}${x.nota && h`<div class="nota">${x.nota}</div>`}${x.mas}${x.ruta && h`<button class="btn an" data-ir="${x.ruta}">${x.boton || 'Ver en el gráfico'}</button>`}</div></details>`;
  }
  const lista = (l, ...r) => h`<div class="lista ops">${l.map(x => fila(x, ...r))}</div>`;

  // ---------- datos ----------
  let huella = '';
  /** Resultado de cada día del equipo o de un agente. El servidor cierra el día con la última hora en punto; aquí, con el primer valor pasada la medianoche, que es desde donde cuenta «hoy». */
  function porDia(d) {
    const c = d.calendario, val = [d.capital || 1e4], abre = new Map(); for (const x of c) val.push(val.at(-1) + x.r);
    for (const [t, v] of d.curva) { const f = fecha(t), k = diaK(t); if (!abre.has(k) && !f.getHours() && f.getMinutes() < 10) abre.set(k, v); }
    const de = c.map((x, i) => !i ? val[0] : x.d === diaK(Date.now()) ? val.at(-1) - d.hoy : abre.get(x.d) ?? val[i]).concat(val.at(-1));
    return c.map((x, i) => ({...x, r: de[i + 1] - de[i], pct: de[i + 1] / de[i] - 1}));
  }
  const deMemes = l => l.filter(o => o.mercado === 'cripto'); // un servidor antiguo manda también las carteras retiradas
  /** Lo que pesa (historiales) solo se vuelve a pedir cuando hay operaciones nuevas: así la app gasta pocos datos. */
  async function datos() {
    let [ini, op, eq, eo] = await Promise.all([pedir('inicio'), pedir('operaciones', undefined, 3e5), pedir('equipo', undefined, 6e4), pedir('equipo/operaciones', undefined, 6e5)]);
    const ya = new Set(op.historial.map(id)), falta = !veloz && ini.historial.some(o => !ya.has(id(o))), hu = eq.inicio ? suma(eq.agentes, a => a.ops * 1e4 + a.cerradas) + '' : '', otra = !veloz && huella && huella !== hu;
    if (falta || otra) [op, eo] = await Promise.all([falta ? pedir('operaciones', undefined, 0) : op, otra ? pedir('equipo/operaciones', undefined, 0) : eo]);
    if (new Set(op.historial.map(id)).size !== op.historial.length) { memo.clear(); throw new Error('El servidor ha leído dos veces el historial y las cuentas saldrían mal. Suele arreglarse solo en unos minutos.'); }
    if (!veloz) huella = hu; op = {...op, historial: deMemes(op.historial), abiertas: deMemes(op.abiertas)};
    const hoy = diaK(Date.now()), W = [], mas = (o, k, v) => { o[k] = (o[k] || 0) + v; };
    if (eq.inicio) W.push({id: 'equipo', valor: eq.valor, capital: eq.capital, dias: Object.fromEntries(porDia(eq).map(x => [x.d, x.r])), g: suma(eq.calendario, x => x.g), p: suma(eq.calendario, x => x.p)});
    if (ini.estrategias.length) { const dias = {}, n = suma(ini.estrategias, e => e.operaciones), g = suma(ini.estrategias, e => e.ganadas), valor = suma(ini.estrategias, e => e.patrimonio.adverso), capital = suma(ini.estrategias, e => e.capital); for (const o of op.historial) { if (o.tipo === 'close') mas(dias, diaK(o.ts), o.pnl); if (o.tipo === 'fail') mas(dias, diaK(o.ts), -FALLO); } if (suma(ini.estrategias, e => e.abiertas)) mas(dias, hoy, valor - capital - suma(Object.values(dias), x => x)); W.push({id: 'memes', valor, capital, dias, g, p: n - g}); }
    const cm = op.historial.filter(o => o.tipo === 'close');
    for (const w of W) { w.r = w.valor - w.capital; // ganado y perdido en lo cerrado; si el servidor no manda todas las ventas, no se inventa la suma
      const c = w.id === 'equipo' ? {sg: suma(eq.agentes, a => a.ganado), sp: -suma(eq.agentes, a => a.perdido)} : cm.length === w.g + w.p ? cuenta(cm.map(o => ({r: o.pnl}))) : {}; w.sg = c.sg ?? null; w.sp = c.sp ?? null; }
    const L = [...deMemes(ini.abiertas).map(deAbierta), ...op.historial.filter(o => o.tipo === 'close').map(deHistorial), ...(eq.inicio ? [...eq.abiertas.map(p => Equipo.trato(p)), ...eo.operaciones.filter(o => o.tipo === 'cierra').map(o => Equipo.trato(o))] : [])].sort((a, b) => b.t - a.t);
    return {ini, op, eq, eo, W, L, hoy, P: W[0]}; // P: la cartera principal; mientras el equipo no exista, las meme coins
  }
  const en = (w, per, hoy) => per === 'todo' ? w.r : per === '7d' ? suma(Object.entries(w.dias).filter(([k]) => deK(k) > deK(hoy) - 6.5 * DIA), x => x[1]) : w.dias[per === 'hoy' ? hoy : per] || 0;

  // ---------- portada ----------
  function portada(D) {
    if (!D.P) return vacio('Todavía no hay ninguna cartera en marcha.');
    const per = S.per, w = D.P, r = en(w, per, D.hoy), cap = w.capital, todos = Object.keys(w.dias).sort(), ini = todos[0] || D.hoy, ks = []; for (let t = +deK(D.hoy); ks.length < 14 && diaK(t) >= ini; t -= DIA) ks.unshift(diaK(t));
    const vs = ks.map(k => w.dias[k] || 0), hi = Math.max(0, ...vs), lo = Math.min(0, ...vs), k = hi - lo || 1, gana = signo(r) > 0, que = {todo: gana ? 'Vas ganando' : signo(r) < 0 ? 'Vas perdiendo' : 'Vas igual', hoy: 'Resultado de hoy', '7d': 'Últimos 7 días'}[per] || nomDia(per);
    return h`<section class="caja pyg ${cls(signo(r))}"><div class="cz"><span>${que}</span><div class="per" role="group" aria-label="Periodo">${[['hoy', 'Hoy'], ['7d', '7 días'], ['todo', 'Todo']].map(([v, t]) => h`<button data-s="per" data-v="${v}" aria-pressed="${String(v === per || v === 'hoy' && per === D.hoy)}">${t}</button>`)}</div></div>
<div class="grande ${cls(signo(r))}">${gran(r)}</div><div class="hl">${chip(r / cap)}<span class="mu">${din(w.valor, x => usd(x, 0))} de ${usd(cap, 0)} ficticios</span></div>
${ks.length > 1 && h`<div class="barras" style="--b:${(hi / k).toFixed(3)}">${ks.map((d, i) => h`<button data-s="per" data-v="${per === d ? 'todo' : d}" aria-pressed="${String(per === d)}" aria-label="${nomDia(d)}: ${dinS(vs[i])}"><i class="${cls(signo(vs[i]))}" style="--v:${(Math.abs(vs[i]) / k).toFixed(3)}"></i><em>${Number(d.slice(8))}</em></button>`)}</div><div class="ext"><span>Resultado de cada día</span><span>Toca uno para verlo</span></div>`}</section>`;
  }
  const cuenta = l => { const g = l.filter(x => signo(x.r) > 0), p = l.filter(x => signo(x.r) < 0); return {g: g.length, p: p.length, sg: suma(g, x => x.r), sp: suma(p, x => x.r), t: suma(l, x => x.r)}; };
  function resumen(D) {
    if (!D.P) return '';
    const l = D.L.filter(x => x.m === D.P.id), ab = l.filter(x => x.ab), a = cuenta(ab), {g, p} = D.P;
    return h`<h2>Operaciones <button class="ver" data-est="todas">Ver todas</button></h2><div class="dos res"><button class="caja" data-est="abiertas"><span class="mini">Abiertas ahora</span><div class="cifra">${ab.length}</div>${marca(a.t)}${reparto(a.g, a.p)}<div class="mini"><span class="up">${a.g} ganando</span><span class="dn">${a.p} perdiendo</span></div></button><button class="caja" data-est="cerradas"><span class="mini">Ya cerradas</span><div class="cifra">${nf(0).format(g + p)}</div>${marca(D.P.r - a.t)}${reparto(g, p)}<div class="mini"><span class="up">${g} ganadas</span><span class="dn">${p} perdidas</span></div></button></div>
<h3>Lo último que ha hecho</h3>${l.length ? h`${lista(l.slice(0, 8))}<button class="btn an mas" data-est="todas">Ver todas las operaciones</button>` : vacio('Todavía no ha hecho ninguna.')}`;
  }
  /** Quién gana y quién pierde dentro del equipo y, aparte, lo que no entra en la cuenta principal. */
  function carteras(D) {
    const otras = D.W.filter(w => w !== D.P), per = S.per === 'hoy' || S.per === D.hoy ? 'hoy' : 'todo';
    return h`${D.eq.inicio && h`<h2>Por agente <small>${per === 'hoy' ? 'hoy' : 'desde el principio'}</small><button class="ver" data-eq="ranking">Clasificación</button></h2><div class="lista">${[...D.eq.agentes].map(a => ({a, r: per === 'hoy' ? a.hoy : a.valor - D.eq.capital / D.eq.agentes.length})).sort((x, y) => y.r - x.r).map(({a, r}) => Equipo.renglon(a, r))}</div>`}
${otras.length > 0 && h`<h2>Aparte <small>no suma en el total de arriba</small></h2><div class="lista">${otras.map(w => { const c = CAR[w.id], r = en(w, S.per, D.hoy); return h`<button class="fila" ${new Html(c.a)}><i class="cq ${c.c}">${svg(c.i)}</i><div class="t"><b>${c.n}</b><span>${din(w.valor)} de ${usd(w.capital, 0)}</span></div><div class="n">${marca(r)}<span class="${cls(signo(r))}">${pct(r / w.capital)}</span></div></button>`; })}</div>`}`;
  }

  // ---------- pantalla de operaciones ----------
  function pantalla(D) {
    if (S.car !== 'todas' && !D.W.some(w => w.id === S.car)) S.car = 'todas';
    const base = D.L.filter(x => (S.est === 'todas' || x.ab === (S.est === 'abiertas') || !x.ab && S.est === 'cerradas') && (S.car === 'todas' || x.m === S.car)), l = base.filter(x => !S.sig || (S.sig === 'mas' ? signo(x.r) > 0 : signo(x.r) < 0)), ord = {rec: 'Recientes', mej: 'Mejores', peo: 'Peores'}, sig = {rec: 'mej', mej: 'peo', peo: 'rec'}[S.ord];
    if (S.ord !== 'rec') l.sort((a, b) => S.ord === 'mej' ? b.r - a.r : a.r - b.r);
    const ws = D.W.filter(w => S.car === 'todas' || w.id === S.car), con = S.est !== 'abiertas', A = S.est === 'cerradas' ? cuenta([]) : cuenta(base.filter(x => x.ab)), abT = suma(D.L.filter(x => x.ab && (S.car === 'todas' || x.m === S.car)), x => x.r);
    // Los totales cuentan todas las operaciones, aunque la lista solo traiga las últimas
    const tot = suma(ws, w => w.g + w.p), T = {n: base.filter(x => x.ab).length + (con ? tot : 0), g: A.g + (con ? suma(ws, w => w.g) : 0), p: A.p + (con ? suma(ws, w => w.p) : 0), sg: con && ws.some(w => w.sg == null) ? null : A.sg + (con ? suma(ws, w => w.sg) : 0), sp: con && ws.some(w => w.sp == null) ? null : A.sp + (con ? suma(ws, w => w.sp) : 0), t: S.est === 'abiertas' ? A.t : suma(ws, w => w.r) - (S.est === 'cerradas' ? abT : 0)}, cuantas = S.sig === 'mas' ? T.g : S.sig ? T.p : T.n;
    const ver = l.slice(0, S.n), dias = S.ord === 'rec' ? [...new Set(ver.map(x => diaK(x.t)))] : null, cer = D.L.filter(x => !x.ab && (S.car === 'todas' || x.m === S.car)).length, sg = (v, t, n, r, k) => h`<button class="caja ${k}" data-s="sig" data-v="${S.sig === v ? '' : v}" aria-pressed="${String(S.sig === v)}"><span class="mini">${t}</span><div class="cifra">${n}</div>${r != null && h`<b class="pl ${n ? k : 'mu'}">${flecha(n ? r : 0)}${din(r, usdS)}</b>`}</button>`;
    return h`<div class="tri" role="group" aria-label="Estado">${[['todas', 'Todas'], ['abiertas', 'Abiertas'], ['cerradas', 'Cerradas']].map(([v, t]) => h`<button data-s="est" data-v="${v}" aria-pressed="${String(S.est === v)}">${t}</button>`)}</div>
${D.W.length > 1 && h`<div class="seg mini filtro">${[...D.W.map(w => [w.id, CAR[w.id].n]), ['todas', 'Todo junto']].map(([v, t]) => h`<button data-s="car" data-v="${v}" aria-pressed="${String(S.car === v)}">${CAR[v] && h`<i class="cu ${CAR[v].c}"></i>`}${t}</button>`)}</div>`}
<div class="suma"><span>${{abiertas: 'Lo que está abierto va', cerradas: 'Lo ya cerrado suma', todas: 'Resultado total'}[S.est]}</span><b class="${cls(signo(T.t))}">${gran(T.t)}</b></div><div class="dos res">${sg('mas', 'En positivo', nf(0).format(T.g), T.sg, 'up')}${sg('menos', 'En negativo', nf(0).format(T.p), T.sp, 'dn')}</div>
<h2>${nf(0).format(cuantas)} ${S.sig ? (S.sig === 'mas' ? 'en positivo' : 'en negativo') : cuantas === 1 ? 'operación' : 'operaciones'} <button class="ver" data-s="ord" data-v="${sig}" aria-label="Orden: ${ord[S.ord]}. Cambiar">${svg('orden')}${ord[S.ord]}</button></h2>
${!l.length ? vacio('Ninguna con este filtro.') : dias ? dias.map(k => h`<h3>${nomDia(k)}</h3>${lista(ver.filter(x => diaK(x.t) === k), true)}`) : lista(ver)}${l.length > S.n && h`<button class="btn an mas" data-s="n" data-v="${S.n + 60}">Ver ${Math.min(60, l.length - S.n)} más</button>`}
${S.est !== 'abiertas' && tot > cer && h`<p class="p">La lista llega hasta las ${cer} últimas cerradas de ${nf(0).format(tot)}. Los totales de arriba cuentan todas.</p>`}`;
  }
  return {CAR, datos, porDia, portada, resumen, carteras, pantalla, fila, lista, deAbierta, deHistorial, hero, marca, chip, gran, reparto, dinS, cuenta};
})();
