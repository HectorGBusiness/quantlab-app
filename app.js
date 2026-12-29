'use strict';
const $ = s => document.querySelector(s);
// Todo texto que venga de fuera (nombres de monedas, titulares) se escapa siempre
class Html { constructor(s) { this.s = s; } }
const esc = v => v == null ? '' : String(v).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const val = v => v instanceof Html ? v.s : Array.isArray(v) ? v.map(val).join('') : v === false ? '' : esc(v);
const h = (p, ...v) => new Html(p.reduce((a, s, i) => a + s + (i < v.length ? val(v[i]) : ''), ''));

const nf = (d, min = d) => new Intl.NumberFormat('es-ES', {maximumFractionDigits: d, minimumFractionDigits: min, useGrouping: 'always'});
function num(x) {
  if (x == null) return '—';
  const a = Math.abs(x);
  if (a && a < 0.01) return new Intl.NumberFormat('es-ES', {maximumSignificantDigits: 4}).format(x);
  return nf(a >= 10000 ? 0 : a >= 10 ? 2 : 4, a >= 10000 ? 0 : 2).format(x);
}
const usd = (x, d = 2) => x == null ? '—' : nf(d).format(x) + '\u00a0$';
const sig = (x, d) => !Math.round(Math.abs(x) * 10 ** d) ? '' : x > 0 ? '+' : '−';
const usdS = x => x == null ? '—' : sig(x, 2) + usd(Math.abs(x));
const pct = (x, d = 2) => x == null ? '—' : sig(x, d + 2) + nf(d).format(Math.abs(x) * 100) + ' %';
const cls = x => x > 0 ? 'up' : x < 0 ? 'dn' : 'mu';
const grande = x => x == null ? '—' : new Intl.NumberFormat('es-ES', {notation: 'compact', maximumFractionDigits: 1}).format(x);
const fecha = t => typeof t === 'number' ? new Date(t < 1e11 ? t * 1000 : t) : new Date(t);
const fmtF = o => { const f = new Intl.DateTimeFormat('es-ES', o); return t => t ? f.format(fecha(t)) : '—'; };
const hora = fmtF({day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'}), dia = fmtF({day: 'numeric', month: 'short', year: 'numeric'}), diaC = fmtF({day: 'numeric', month: 'short'}), soloH = fmtF({hour: '2-digit', minute: '2-digit'}), horaC = t => new Date().toDateString() === fecha(t).toDateString() ? soloH(t) : diaC(t), hoyL = fmtF({weekday: 'long', day: 'numeric', month: 'long'});
function hace(t) { if (!t) return 'sin datos'; const m = (Date.now() - fecha(t)) / 60000; return m < 1.5 ? 'ahora mismo' : m < 90 ? `hace ${Math.round(m)} min` : m < 2880 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} días`; }
const enc = encodeURIComponent, may = s => s ? s[0].toUpperCase() + s.slice(1) : '';

const I = {inicio: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>', mercados: '<path d="M4 19V5M4 19h16M8 15l4-5 3 3 5-7"/>', equipo: '<circle cx="12" cy="8" r="3"/><circle cx="5.500" cy="10.500" r="2.200"/><circle cx="18.500" cy="10.500" r="2.200"/><path d="M6.800 19c.5-3.300 2.400-5 5.200-5s4.700 1.700 5.200 5M2.500 17.500c.2-1.900 1.200-3 2.900-3.200M21.500 17.500c-.2-1.900-1.200-3-2.900-3.200"/>', ia: '<path d="M12 3.5l1.9 5.6 5.6 1.9-5.6 1.9L12 18.5l-1.9-5.6L4.500 11l5.600-1.900zM18.500 16v4M16.500 18h4"/>',
  operaciones: '<path d="M7 4v16M7 4L4 7M7 4l3 3M17 20V4M17 20l-3-3M17 20l3-3"/>', perfil: '<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20c1.200-3.600 4-5 7.500-5s6.300 1.400 7.500 5"/>', avisos: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4"/>',
  atras: '<path d="M14.500 5L8 12l6.500 7"/>', flecha: '<path d="M12 19V5M5.500 11.500L12 5l6.500 6.500"/>', compartir: '<path d="M12 15V3.500M8 7l4-3.800L16 7M7 11H5.500v9.500h13V11H17"/>', mas: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>', movil: '<rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M11 18h2"/>', puntos: '<circle cx="12" cy="5.500" r=".8"/><circle cx="12" cy="12" r=".8"/><circle cx="12" cy="18.500" r=".8"/>', sigue: '<path d="M9.500 6l6 6-6 6"/>', estrella: '<path d="M12 4l2.500 5.200 5.700.7-4.200 3.900 1.100 5.700L12 16.700l-5.100 2.800L8 13.800 3.800 9.900l5.700-.7z"/>'};
const svg = n => new Html(`<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`);
const NAV = {inicio: 'Inicio', mercados: 'Mercados', ia: 'Equipo', operaciones: 'Operaciones', perfil: 'Perfil'};
const DENTRO = {m: 'mercados', c: 'mercados', comparar: 'mercados', a: 'operaciones', activos: 'operaciones', horarios: 'mercados', informe: 'ia', informes: 'ia', salud: 'perfil', avisos: 'inicio', agente: 'ia', ficha: 'ia', auditor: 'ia'};

// ---------- datos ----------
class SinSesion extends Error {}
let sinRed = null, clave = null; // sinRed: hora de los datos guardados que se están viendo
try { clave = localStorage.getItem('ql-clave'); } catch { }
const memo = new Map(), guardado = {
  leer: k => { try { return JSON.parse(localStorage.getItem('ql:' + k)); } catch { return null; } },
  poner: (k, d) => { try { localStorage.setItem('ql:' + k, JSON.stringify({t: Date.now(), d})); } catch { for (const x of Object.keys(localStorage)) if (x.startsWith('ql:m')) localStorage.removeItem(x); } },
  borrar: () => { Object.keys(localStorage).filter(k => k.startsWith('ql:')).forEach(k => localStorage.removeItem(k)); memo.clear(); }
};
async function pedir(ruta, cuerpo) {
  const post = cuerpo !== undefined, m = memo.get(ruta);
  if (!post && m && Date.now() - m.t < 15000) return m.d; // varias pantallas piden lo mismo
  if (!clave && ruta !== 'vincular') throw new SinSesion();
  let r;
  try {
    r = await fetch(QL.api + ruta, {method: post ? 'POST' : 'GET', headers: {...(clave && ruta !== 'vincular' ? {authorization: 'Bearer ' + clave} : {}), ...(post ? {'content-type': 'application/json'} : {})}, body: post ? JSON.stringify(cuerpo) : undefined, signal: AbortSignal.timeout(25000)});
    if (r.status >= 500 && !post) throw new TypeError('servidor');
  } catch {
    if (post) throw new Error('No hay conexión con el servidor. No se ha cambiado nada.');
    const g = guardado.leer(ruta); if (!g) throw new Error('No hay conexión y no tengo datos guardados de esta pantalla.');
    sinRed = Math.max(sinRed || 0, g.t); return g.d;
  }
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && ruta !== 'vincular') { clave = null; localStorage.removeItem('ql-clave'); guardado.borrar(); throw new SinSesion(); }
  if (!r.ok) throw new Error(d.error || 'El servidor ha respondido con un error.');
  if (post) memo.clear(); else { memo.set(ruta, {t: Date.now(), d}); guardado.poner(ruta, d); }
  return d;
}
let tt; const tostada = t => { const e = $('#tostada'); e.textContent = t; e.classList.add('ver'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('ver'), 3500); };
const toque = () => { try { navigator.vibrate?.(8); } catch { } };
// Preferencias de este móvil
const PREF = {tipo: 'velas', ind: ['vol', 'sma50', 'sma200', 'niv', 'ops'], ocultar: false, ...(() => { try { return JSON.parse(localStorage.getItem('ql-pref')) || {}; } catch { return {}; } })()};
const pref = o => { Object.assign(PREF, o); try { localStorage.setItem('ql-pref', JSON.stringify(PREF)); } catch { } document.body.classList.toggle('oculto', PREF.ocultar); };

// ---------- piezas ----------
function chispa(xs, c) {
  if (!xs || xs.length < 2) return ''; const a = Math.min(...xs), k = Math.max(...xs) - a || 1, y = v => (24 - (v - a) / k * 20).toFixed(1);
  return new Html(`<svg class="chispa" width="58" height="28" viewBox="0 0 62 28" aria-hidden="true"><polyline fill="none" stroke="#7d868f" stroke-width="1.500" stroke-linejoin="round" stroke-linecap="round" points="${xs.map((v, i) => `${(i / (xs.length - 1) * 56 + 1).toFixed(1)},${y(v)}`).join(' ')}"/><circle cx="57" cy="${y(xs.at(-1))}" r="2.600" fill="var(--${c > 0 ? 'up' : c < 0 ? 'dn' : 'mu'})"/></svg>`);
}
// Curva de la portada: tus carteras contra la referencia, en rentabilidad
function curva(a, b, id = 'cv') {
  const t = [...a, ...b], lo = Math.min(...t, 0), k = Math.max(...t, 0) - lo || 1, n = Math.max(a.length, b.length) - 1, X = i => (i / n * 340).toFixed(1), Y = v => (84 - (v - lo) / k * 76).toFixed(1), pts = l => l.map((v, i) => `${X(i)},${Y(v)}`).join(' '), col = `var(--${a.at(-1) >= 0 ? 'up' : 'dn'})`;
  return new Html(`<svg class="curva" viewBox="0 0 340 92" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".3"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><polygon fill="url(#${id})" points="0,92 ${pts(a)} ${X(a.length - 1)},92"/><polyline class="ref" points="${pts(b)}"/><polyline class="mia" stroke="${col}" points="${pts(a)}"/></svg>`);
}
// Insignia de cada activo: letras y color según lo que es
function insignia(sim, nombre) {
  const q = String(sim || ''), n = String(nombre || '?').replace(/^Futuro /, ''), g = !sim ? 'g-meme' : q[0] === '^' || q.startsWith('DX-') ? 'g-ind' : q.endsWith('=X') ? 'g-div' : q.endsWith('=F') ? 'g-mat' : q.endsWith('-USD') ? 'g-cri' : 'g-acc';
  const p = n.split(/[\s/&()-]+/).filter(Boolean); if (g === 'g-div' && p.length > 2) p.splice(1, 1); const t = g === 'g-div' ? p.slice(0, 2).map(x => ({euro: '€', dólar: '$', libra: '£', yen: '¥', yuan: '¥', franco: '₣', rupia: '₹'}[x.toLowerCase()] || [...x][0].toUpperCase())).join('') : p.length > 1 && /^[A-ZÁ-Ú]/.test(p[1]) ? [...p[0]][0] + [...p[1]][0] : [...(p[0] || '?')].slice(0, 2).join('');
  return h`<i class="ins ${g}" aria-hidden="true">${t.toUpperCase()}</i>`;
}
const ESTADO = {activa: 'up', pausada: 'or', detenida: 'dn', retirada: ''};
const PRIO = {critica: ['dn', 'Crítica'], alta: ['or', 'Alta'], media: ['azul', 'Media'], baja: ['', 'Baja'], operacion: ['', 'Operación'], prueba: ['', 'Prueba']};
const et = (c, t) => h`<span class="et ${c}">${t}</span>`, prio = p => et(...(PRIO[p] || ['', p]));
const din = (x, f = usd) => h`<span class="priv">${f(x)}</span>`;
/** Último informe semanal que se ha abierto en este móvil. */
const leido = () => { try { return localStorage.getItem('ql-informe'); } catch { return null; } };
const semanaF = fmtF({weekday: 'short', day: 'numeric', month: 'short'}), semana = t => semanaF(t).replace(',', ''), igualDia = (a, b) => fecha(a).toDateString() === fecha(b).toDateString();
/** «cierra a las 19:00», «abre el lun, 28 dic a las 15:30» */
const cuando = (e, corto) => !e || !e.cambia ? '' : `${e.abierto ? 'cierra' : 'abre'} ${igualDia(e.cambia, Date.now()) ? '' : igualDia(e.cambia, Date.now() + 864e5) ? 'mañana ' : (corto ? '' : 'el ') + semana(e.cambia) + ' '}${corto ? '' : 'a las '}${soloH(e.cambia)}`;
const diaFestivo = f => new Date(f + 'T12:00:00'), nombres = l => l.map(m => m.nombre.replace('Bolsa de ', '')).join(', ').replace(/, ([^,]*)$/, ' y $1');
const filaActivo = a => h`<button class="fila" data-ir="m/${enc(a.simbolo)}">${insignia(a.simbolo, a.nombre)}<div class="t"><b>${a.nombre}</b><span>${a.abierto ? 'Abierto' : a.motivo && !/horario|Pausa|Fin/.test(a.motivo) ? 'Festivo' : 'Cerrado'} · ${horaC(a.hora)}</span></div>${chispa(a.mini, a.cambio)}<div class="n"><b>${num(a.precio)}</b><span class="cam ${cls(a.cambio)}">${pct(a.cambio)}</span></div></button>`;
const seg = (id, ops, sel, c = '') => h`<div class="seg ${c}" role="group">${ops.map(([k, t]) => h`<button data-s="${id}" data-v="${k}" aria-pressed="${String(Array.isArray(sel) ? sel.includes(k) : k === sel)}">${t}</button>`)}</div>`;
const sw = (accion, on, nombre, dis) => h`<button class="sw" role="switch" aria-checked="${String(!!on)}" aria-label="${nombre}" data-sw="${accion}" ${dis ? new Html('disabled') : ''}></button>`;
const linea = (t, s, c, w = true) => h`<div class="fila"><div class="t"><b class="${w ? 'w' : ''}">${t}</b>${s && h`<span>${s}</span>`}</div>${c}</div>`;
const vacio = t => h`<div class="caja vacio">${t}</div>`;
const cif = xs => h`<div class="cifras">${xs.filter(Boolean).map(([v, t, c]) => h`<div><b class="${c || ''}">${v}</b><span>${t}</span></div>`)}</div>`;
const ruta = p => p.mercado === 'activa' ? 'a/' + enc(p.simbolo) : p.simbolo ? 'm/' + enc(p.simbolo) : 'c/' + p.token;
function filaOp(o) {
  const baja = o.lado === -1, t = {open: baja ? 'Apuesta a la baja' : 'Compra', close: baja ? 'Cierra la bajista' : 'Venta', fail: 'Compra fallida', halt: 'Estrategia detenida'}[o.tipo] || o.tipo, d = o.porque;
  return h`<details><summary>${insignia(o.simbolo, o.activo || o.estrategia)}<div class="t"><b>${o.activo || o.estrategia}</b><span>${t} · ${o.grupo || o.estrategia} · ${hora(o.ts)}</span></div>${o.pnl != null && h`<b class="${cls(o.pnl)}">${din(o.pnl, usdS)}</b>`}</summary><div class="det">${[o.precio != null && `Precio: ${num(o.precio)}`, o.importe != null && `Importe: ${usd(o.importe)}`, o.motivo && `Motivo: ${o.motivo}`, o.minutos != null && `Duró ${o.minutos < 120 ? Math.round(o.minutos) + ' min' : num(o.minutos / 60) + ' h'}`,
    d && `Por qué entró: ${d.cambio_1h >= 0 ? 'subió' : 'bajó'} ${num(Math.abs(d.cambio_1h))} % en 1 h, ${d.compras_1h} compras y ${d.ventas_1h} ventas, liquidez ${grande(d.liquidez)} $, ${num(d.edad_h)} h de vida.`, 'Dinero ficticio.'].filter(Boolean).join('\n')}${(o.simbolo || o.token) && h`\n<button class="btn" style="margin-top:12px" data-ir="${ruta(o)}">Ver en el gráfico</button>`}</div></details>`;
}
function filaAbierta(p) {
  const lo = p.stop, hi = p.objetivo, pos = lo && hi ? Math.max(0, Math.min(100, (p.actual - lo) / (hi - lo) * 100)) : null;
  return h`<button class="fila pos" data-ir="${ruta(p)}">${insignia(p.simbolo, p.activo)}<div class="t"><b>${p.activo}</b><span>${p.mercado === 'activa' ? `${p.lado < 0 ? 'A la baja' : 'Al alza'} · ${diaC(p.desde)}` : p.mercado === 'bolsa' ? `Desde ${diaC(p.desde)}` : p.estrategia}${lo ? ` · stop a ${nf(p.mercado !== 'activa' && p.actual > lo ? 0 : 1).format(Math.max(0, (p.lado || 1) * (1 - lo / p.actual)) * 100)} %` : ' · sin stop'}</span>${pos != null && h`<div class="barra"><i style="left:${pos}%"></i></div><div class="ext"><span>Stop ${num(lo)}</span><span>Objetivo ${num(hi)}</span></div>`}</div><div class="n"><b class="${cls(p.cambio)}">${pct(p.cambio)}</b><span class="mu">${din(p.importe * p.cambio, usdS)}</span></div></button>`;
}
// Un mismo activo puede estar en varias carteras: en la portada sale una sola vez
const juntar = l => { const m = new Map(); for (const p of l) { const k = p.simbolo || p.token, x = m.get(k), g = p.importe * (p.cambio || 0); x ? (x.n++, x.importe += p.importe, x.pnl += g) : m.set(k, {...p, n: 1, pnl: g}); } return [...m.values()].sort((a, b) => Math.abs(b.pnl / b.importe) - Math.abs(a.pnl / a.importe)); };
const suma = (l, f) => l.reduce((s, x) => s + (f(x) || 0), 0);

// ---------- pantallas ----------
const S = {eq: 'panel', eqop: 'abiertas', ag: 'ahora', mes: '', clase: 'favoritos', rango: '6M', vela: 'D', ia: 'equipo', an: 'senales', op: 'activa', dias: 'opera', av: 'eventos', comp: ['^GSPC', 'BTC-USD'], cr: '1A', q: ''};
let ajustes = null; const chat = [];
const cargarAjustes = async () => { const d = await pedir('perfil'); ajustes = d.ajustes; return d; };
const P = {
  ...Equipo.pantallas,
  async inicio() {
    const [d, inf] = await Promise.all([pedir('inicio'), pedir('informes').catch(() => [])]), sem = inf.find(x => x.id.startsWith('semanal')), dio = inf.find(x => x.id.startsWith('diario')), nuevo = sem && leido() !== sem.id, s = d.salud, viejo = !s.ultimo_ciclo || Date.now() / 1000 - s.ultimo_ciclo > 900, nivel = viejo ? 'PROBLEMA' : s.nivel;
    const txt = {OK: 'Todo funciona', AVISO: 'Funciona, con avisos', PROBLEMA: viejo ? 'El motor está parado' : 'Hay un problema'}[nivel], bol = d.carteras.filter(c => c.pausable), ref = d.carteras.find(c => !c.pausable);
    const vc = suma(d.estrategias, e => e.patrimonio.adverso), cc = suma(d.estrategias, e => e.capital), vb = suma(bol, c => c.valor), cb = suma(bol, c => c.capital), act = d.estrategias.filter(e => e.estado === 'activa').length;
    const dias = [...new Set(bol.flatMap(c => c.valores.map(x => x[0])))].sort(), mia = dias.map(t => suma(bol, c => c.valores.filter(x => x[0] <= t).at(-1)?.[1] ?? c.capital) / cb - 1), rf = dias.map(t => (ref.valores.filter(x => x[0] <= t).at(-1)?.[1] ?? ref.capital) / ref.capital - 1), g = d.abiertas.filter(x => x.cambio > 0).length;
    if (mia.length) { mia[mia.length - 1] = vb / cb - 1; rf[rf.length - 1] = ref.rent; }
    const A = d.activa, ini = (t, l) => l.filter(x => x[0] <= t).at(-1)?.[1] ?? 100;
    return h`<div class="saludo"><span>${may(hoyL(Date.now()))}</span><button class="estado ${nivel}" data-ir="salud"><i></i>${nivel === 'OK' ? `Activo, ${hace(s.ultimo_ciclo)}` : txt}</button></div>
${nuevo && h`<button class="caja festivo nuevo" data-ir="informe/${enc(sem.id)}"><b>Tu informe semanal está listo</b><span>Semana hasta el ${diaC(sem.fecha)}. Toca para leerlo.</span></button>`}${d.festivos?.length > 0 && h`<button class="caja festivo" data-ir="horarios">${d.festivos.slice(0, 2).map(x => { const c = x.mercados.filter(m => !m.cierra), a = x.mercados.filter(m => m.cierra), t = diaFestivo(x.fecha), n = igualDia(t, Date.now()) ? 'Hoy' : igualDia(t, Date.now() + 864e5) ? 'Mañana' : may(semana(t)); return h`<b>${n}, ${x.mercados[0].motivo}</b>${c.length > 0 && h`<span>No abre: ${nombres(c)}</span>`}${a.length > 0 && h`<span>Cierra antes: ${a.map(m => `${m.nombre.replace('Bolsa de ', '')} ${soloH(m.cierra)}`).join(', ')}</span>`}`; })}</button>`}${Equipo.enInicio(d.equipo)}${A && h`<button class="caja hero ${cls(A.valor - 100)}" data-op="activa"><span class="mini">Cartera activa · empezó con 100 $ ficticios</span><div class="grande">${din(A.valor)}</div><div class="hl"><span class="chip ${cls(A.valor - 100)}">${pct(A.rent)}</span><span class="mu">hoy ${din(A.hoy, usdS)}</span>${A.estado !== 'activa' && et('or', may(A.estado))}</div>${A.curva.length > 3 && curva(A.curva.map(x => x[1] / 100 - 1), A.curva.map(x => ini(x[0], A.referencia) / 100 - 1), 'ca')}<div class="pie"><span><i class="l1"></i>Comprando y vendiendo</span><span><i class="l2"></i>Sin tocar nada ${pct(A.sin_tocar / 100 - 1)}</span></div></button>
<div class="cuatro">${A.grupos.map(g => h`<button class="caja" data-op="activa"><span class="mini">${g.nombre}</span><b class="${cls(g.resultado)}">${din(g.resultado, usdS)}</b><span class="mini">${g.abiertas} de ${g.huecos}</span></button>`)}</div>`}
<button class="caja hero ${cls(vb - cb)}" data-op="resultados"><span class="mini">Bolsa simulada</span><div class="grande">${din(vb, x => usd(x, 0))}</div><div class="hl"><span class="chip ${cls(vb - cb)}">${pct(vb / cb - 1)}</span><span class="mu">${din(vb - cb, x => (x > 0 ? '+' : x < 0 ? '−' : '') + usd(Math.abs(x), 0))} desde el ${dias.length ? diaC(dias[0]) : 'inicio'}</span></div>${mia.length > 2 && curva(mia, rf)}<div class="pie"><span><i class="l1"></i>Tus tres carteras</span><span><i class="l2"></i>Referencia ${pct(ref.rent)}</span></div></button>
<div class="dos"><button class="caja" data-op="resultados"><span class="mini">Meme coins simuladas</span><div class="cifra">${din(vc)}</div><span class="chip ${cls(vc - cc)}">${pct(vc / cc - 1, 1)}</span><div class="mini sep">hoy ${din(d.hoy, usdS)}</div></button><button class="caja" data-op="abiertas"><span class="mini">Posiciones abiertas</span><div class="cifra">${d.abiertas.length}</div><div class="reparto" aria-hidden="true"><i class="bu" style="flex:${g}"></i><i class="bd" style="flex:${d.abiertas.length - g}"></i></div><div class="mini sep">${g} ganando, ${d.abiertas.length - g} no</div></button></div>
${d.alertas.length > 0 && h`<h2>Alertas <small>últimas 48 h</small></h2><div class="lista">${d.alertas.slice(0, 3).map(a => h`<button class="fila" data-ir="avisos"><div class="t"><b class="w">${a.titulo}</b><span>${hace(a.ts)}</span></div>${prio(a.prioridad)}</button>`)}</div>`}
<h2>Mercados <small>${d.abiertos} de ${d.vigilados} abiertos</small></h2><div class="lista">${d.clave.map(filaActivo)}</div>
<h2>Tus posiciones que más se mueven</h2>${d.abiertas.length ? h`<div class="lista">${juntar(d.abiertas).slice(0, 4).map(p => h`<button class="fila" data-ir="${ruta(p)}">${insignia(p.simbolo, p.activo)}<div class="t"><b>${p.activo}</b><span>${p.n > 1 ? `En ${p.n} carteras` : p.estrategia}</span></div><div class="n"><b class="${cls(p.pnl)}">${pct(p.pnl / p.importe)}</b><span class="mu">${din(p.pnl, usdS)}</span></div></button>`)}</div>` : vacio('Ninguna ahora mismo.')}
<h2>Lo que más se sale de lo normal</h2><div class="lista">${d.movimientos.map(filaActivo)}</div>
${(sem || dio) && h`<h2>Informes</h2><div class="lista">${[sem, dio].filter(Boolean).map(x => h`<button class="fila" data-ir="informe/${enc(x.id)}"><div class="t"><b>${x.tipo}</b><span>${may(dia(x.fecha))}</span></div>${et('azul', 'Abrir')}</button>`)}</div>`}
<h2>Trabajando para ti</h2><div class="lista">${A && linea('Cartera activa', `55 activos, cada minuto · ${A.cerradas} operaciones cerradas`, et(A.estado === 'activa' ? 'up' : 'or', may(A.estado)))}${linea('Simulador de meme coins', `${act} de ${d.estrategias.length} estrategias activas · cada minuto`, et(act ? 'up' : 'or', act ? 'Activo' : 'Parado'))}${linea('Vigilante de mercados', `50 activos · ${hace(s.servicios.Cotizaciones)}`, et('up', 'Activo'))}${linea('Comunicados oficiales', `Fed, BCE y Banco de Inglaterra · ${hace(s.servicios['Comunicados de bancos centrales'])}`, et('up', 'Activo'))}${linea('Laboratorio de estrategias', `Última prueba ${hace(s.servicios.Laboratorio)}`, et('up', 'Semanal'))}</div><p class="p">Precios reales, dinero ficticio. Los resultados descuentan los costes del peor caso.</p>`;
  },
  async mercados() {
    const [d] = await Promise.all([pedir('mercados'), cargarAjustes()]), favs = new Set(ajustes.favoritos); if (S.clase === 'favoritos' && !favs.size) S.clase = 'indice';
    const ops = [favs.size && ['favoritos', 'Favoritos'], ...Object.entries(d.clases), ['memes', 'Meme coins']].filter(Boolean); let c;
    if (S.q) { const q = S.q.toLowerCase(), l = d.activos.filter(a => (a.nombre + ' ' + a.simbolo).toLowerCase().includes(q)); c = l.length ? h`<div class="lista">${l.map(filaActivo)}</div>` : vacio('Ningún activo vigilado con ese nombre.'); }
    else if (S.clase === 'memes') { const m = await pedir('monedas'); c = m.length ? h`<div class="lista">${m.map(x => h`<button class="fila" data-ir="c/${x.token}">${insignia('', x.simbolo || x.token)}<div class="t"><b>${x.simbolo || x.token.slice(0, 4) + '…' + x.token.slice(-4)}</b><span>Mueve ${grande(x.vol_h1)} $/h</span><span>Liquidez ${grande(x.liq)} $</span></div><div class="n"><b>${num(x.precio)}</b><span class="${cls(x.ch_h1)}">${x.ch_h1 == null ? '—' : pct(x.ch_h1 / 100, 1)} 1 h</span></div></button>`)}</div><p class="p">Las 40 con más volumen entre las miradas en la última hora. Los nombres se copian y engañan: lo único fiable es la dirección.</p>` : vacio('No hay monedas miradas en la última hora.'); }
    else c = h`<div class="lista">${d.activos.filter(a => S.clase === 'favoritos' ? favs.has(a.simbolo) : a.clase === S.clase).map(filaActivo)}</div><p class="p">Actualizado ${hace(d.actualizado)}. La línea son los últimos 30 días. Algunas bolsas llegan con 15 minutos de retraso.</p>`;
    return h`<div class="busca"><input id="buscar" type="search" placeholder="Buscar entre 50 activos" aria-label="Buscar activo" value="${S.q}" autocomplete="off"><button class="btn" style="margin:0" data-ir="comparar">Comparar</button></div>${!S.q && seg('clase', ops, S.clase)}${c}${!S.q && S.clase !== 'memes' && h`<div class="lista" style="margin-top:12px"><button class="fila" data-ir="horarios"><div class="t"><b>Horarios y festivos</b><span>Cuándo abre y cierra cada mercado</span></div></button></div>`}`;
  },
  async m(sym) {
    const [d] = await Promise.all([pedir('mercado/' + sym), cargarAjustes()]), fav = ajustes.favoritos.includes(d.simbolo), c = d.precio / d.anterior - 1, v = d.valoracion, m = v && v.metricas;
    titulo(d.nombre, true, h`<button class="ico" data-fav="${d.simbolo}" aria-label="Favorito" aria-pressed="${String(fav)}" style="color:var(--${fav ? 'or' : 'mu'})">${svg('estrella')}</button>`);
    despues = () => pintarMercado(d); const N = {tendencia: 'Seguir la tendencia', ruptura: 'Ruptura de máximos', reversion: 'Comprar caídas'};
    return h`<div class="cabm">${insignia(d.simbolo, d.nombre)}<div><div class="precio">${num(d.precio)}</div><div class="hl"><span class="chip ${cls(c)}">${pct(c)}</span><span class="mu">${hora(d.hora)}</span></div></div></div><div class="graf" id="g"></div>
${seg('rango', ['1D', '1M', '6M', '1A', '5A'].map(x => [x, x]), S.rango, 'mini')}${S.rango !== '1D' && h`${seg('tipo', [['velas', 'Velas'], ['linea', 'Línea'], ['area', 'Área'], ['D', 'Diario'], ['S', 'Semanal'], ['M', 'Mensual']], [PREF.tipo, S.vela], 'mini')}${seg('ind', [['vol', 'Volumen'], ['ema20', 'EMA 20'], ['sma50', 'Media 50'], ['sma200', 'Media 200'], ['boll', 'Bollinger'], ['niv', 'Soportes'], ['tend', 'Tendencia'], ['ops', 'Entradas y salidas'], ['rsi', 'RSI'], ['macd', 'MACD'], ['volat', 'Volatilidad']], PREF.ind, 'mini ind')}`}
<div class="accs"><button class="btn ia" data-pregunta="Explícame ${d.nombre}">Preguntar a la IA</button><button class="btn" data-comparar="${d.simbolo}">Comparar</button></div>
${d.posiciones.length > 0 && h`<h2>Posición simulada</h2><div class="lista">${d.posiciones.map(p => linea(p.cartera, `Entrada ${num(p.entrada)}${p.stop ? ` · stop ${num(p.stop)}` : ''}`, h`<b class="${cls(d.precio - p.entrada)}">${pct(d.precio / p.entrada - 1)}</b>`))}</div>`}
<h2>Datos</h2><div class="caja">${cif([[num(d.rsi), `RSI de 14 días${d.rsi > 70 ? ' (muy comprado)' : d.rsi < 30 ? ' (muy vendido)' : ''}`], [d.volatilidad == null ? '—' : nf(0).format(d.volatilidad * 100) + ' %', 'volatilidad anual'], [num(d.media50), 'media de 50 días'], [num(d.media200), 'media de 200 días'], [`${num(d.bajo)} – ${num(d.alto)}`, 'rango de hoy'], [d.volumen ? grande(d.volumen) : '—', 'volumen de hoy']])}${d.alto52 > d.bajo52 && h`<div class="barra"><i style="left:${Math.max(0, Math.min(100, (d.precio - d.bajo52) / (d.alto52 - d.bajo52) * 100))}%"></i></div><div class="ext"><span>Mín. del año ${num(d.bajo52)}</span><span>Máx. ${num(d.alto52)}</span></div>`}</div>
${d.senales && h`<h2>Qué dicen las estrategias</h2><div class="lista">${Object.keys(N).map(k => linea(N[k], '', d.senales[k] ? et('up', 'Estaría dentro') : et('', 'Fuera')))}</div><p class="p">Son reglas de una simulación, no recomendaciones. En 10 años ninguna superó a comprar y mantener.</p>`}
${v && h`<h2>Valoración <small>estimada con cuentas oficiales</small></h2><div class="caja"><b>${may(v.estado)}</b><div class="p">${may(v.motivo)}</div>${m.valor_neutral != null && cif([[usd(m.valor_pesimista), 'valor pesimista'], [usd(m.valor_neutral), 'valor neutral'], [usd(m.valor_optimista), 'valor optimista'], [num(m.per), 'PER']])}</div>`}
${d.eventos.length > 0 && h`<h2>Eventos detectados</h2><div class="lista">${d.eventos.map(e => linea(e.titulo, hora(e.ts) + (e.causa ? ' · ' + e.causa : ''), prio(e.prioridad)))}</div>`}`;
  },
  async c(tok) {
    const d = await pedir('moneda/' + enc(tok)), u = d.serie.at(-1); titulo(d.simbolo || 'Meme coin', true);
    despues = () => { const des = new Date().getTimezoneOffset() * 60, x = d.serie.map(r => [Math.round(r[0] / 1000) - des, r[1], r[1], r[1], r[1], r[3]]).filter((r, i, a) => !i || r[0] > a[i - 1][0]);
      Graf.principal($('#g'), x, {tipo: 'area', ind: new Set(['ops']), fmt: num, pct, fecha: t => hora(t + des), marcas: d.operaciones.map(o => ({t: Math.round(o.ts / 1000) - des, compra: o.tipo === 'open', texto: o.tipo === 'open' ? 'Compra' : 'Venta'}))}); };
    return h`<div class="precio">${u ? num(u[1]) : '—'}</div><div class="mu">${u ? `Visto ${hace(u[0])} · liquidez ${grande(u[2])} $` : 'Sin datos'}</div><div class="graf" id="g"></div>${d.operaciones.length > 0 && h`<h2>Operaciones simuladas</h2><div class="lista">${d.operaciones.map(o => linea(o.tipo === 'open' ? 'Compra' : 'Venta', `${o.estrategia} · ${hora(o.ts)} · ${num(o.precio)}`, o.pnl != null && h`<b class="${cls(o.pnl)}">${din(o.pnl, usdS)}</b>`))}</div>`}<h2>Dirección</h2><div class="caja mono">${tok}</div><p class="p">Las meme coins pueden desaparecer de golpe. El sistema solo las usa con dinero ficticio.</p>`;
  },
  async comparar() {
    titulo('Comparar', true); const l = await pedir('mercados'), ds = await Promise.all(S.comp.map(s => pedir('mercado/' + enc(s))));
    despues = () => { const n = {'1M': 31, '6M': 183, '1A': 366, '5A': 1827}[S.cr], d0 = new Date(Date.now() - n * 864e5).toISOString().slice(0, 10); Graf.comparar($('#g'), ds.map(d => { const b = d.barras.filter(x => x[0] >= d0), k = b[0]?.[4]; return {n: d.nombre, d: b.map(x => [x[0], (x[4] / k - 1) * 100])}; }), {fmt: v => pct(v / 100, 1), fecha: dia, base: 0, aria: 'Comparación de rentabilidad'}); };
    return h`<div class="graf" id="g"></div>${seg('cr', ['1M', '6M', '1A', '5A'].map(x => [x, x]), S.cr, 'mini')}<p class="p">Cambio desde el inicio del periodo. Elige hasta tres.</p><h2>Activos</h2><div class="lista">${l.activos.map(a => { const on = S.comp.includes(a.simbolo); return h`<button class="fila" data-comp="${a.simbolo}" aria-pressed="${String(on)}">${insignia(a.simbolo, a.nombre)}<div class="t"><b>${a.nombre}</b><span>${l.clases[a.clase]}</span></div>${on ? et('azul', 'En el gráfico') : et('', 'Añadir')}</button>`; })}</div>`;
  },
  async ia() {
    const tabs = seg('ia', [['equipo', 'Equipo'], ['chat', 'Asistente'], ['analisis', 'Análisis'], ['dev', 'Desarrollo']], S.ia);
    if (S.ia === 'equipo') return h`${tabs}${await Equipo.panel()}`;
    if (S.ia === 'chat') return h`<div class="sala">${tabs}${chat.length ? h`<div class="chat" aria-live="polite">${chat.map(m => m.yo ? h`<div class="yo">${m.t}</div>` : h`<div class="el">${m.t}<small>Calculado con reglas sobre tus datos. ${m.q && h`<button class="azul" data-claude="${m.q}">Preguntar a Claude</button>`}</small></div>`)}</div>` : h`<div class="bienv"><div class="orbe">${svg('ia')}</div><h2>¿Qué quieres saber?</h2><p>Tus resultados, tus riesgos o cualquiera de los 50 activos. Solo consulta: no puede operar ni cambiar nada.</p></div><div class="ideas">${Asistente.SUGERENCIAS.slice(0, 6).map(q => h`<button data-pregunta="${q}">${q}</button>`)}</div>`}<div class="pregunta">${chat.length > 0 && h`<div class="seg mini">${Asistente.SUGERENCIAS.map(q => h`<button data-pregunta="${q}">${q}</button>`)}</div>`}<form id="fq"><input id="q" placeholder="Escribe una pregunta" aria-label="Pregunta" autocomplete="off" maxlength="300"><button class="env" aria-label="Enviar">${svg('flecha')}</button></form>${!chat.length && h`<p class="p" style="text-align:center">Responde con reglas. Para razonar, abre Claude con tus datos.</p>`}</div></div>`;
    if (S.ia === 'dev') { const l = await pedir('propuestas'); return h`${tabs}<div class="caja"><b>Pide un cambio en la app</b><div class="p">Se guarda aquí como propuesta. Nada cambia solo: Claude Code la prepara y la prueba, y tú decides si se publica. Cada versión queda guardada en GitHub y se puede deshacer.</div><form id="fp"><label for="txt">Qué quieres cambiar</label><textarea id="txt" maxlength="2000" minlength="5" required></textarea><button class="btn pr an" style="margin-top:10px">Guardar propuesta</button></form></div>${l.length > 0 && h`<h2>Propuestas</h2>${l.map(p => h`<details><summary><div class="t"><b>${p.texto}</b><span>${hora(p.ts)}</span></div>${et({hecha: 'up', aceptada: 'azul', rechazada: 'dn', deshecha: 'or'}[p.estado] || '', may(p.estado))}</summary><div class="det">${p.texto}${p.nota ? `\n\nNota: ${p.nota}` : ''}<div style="margin-top:12px"><button class="btn ia" data-code="${p.texto}">Enviar a Claude Code</button>${p.estado !== 'aceptada' && h`<button class="btn" data-prop="${p.id}" data-v="aceptada">Aceptar</button>`}${p.estado !== 'rechazada' && h`<button class="btn" data-prop="${p.id}" data-v="rechazada">Rechazar</button>`}${p.estado === 'aceptada' && h`<button class="btn" data-prop="${p.id}" data-v="hecha">Marcar hecha</button>`}</div></div></details>`)}`}<h2>Permisos de la IA</h2><div class="lista">${[['Consulta', 'Leer datos y resultados', 'up', 'Permitido'], ['Análisis', 'Explicar y comparar', 'up', 'Permitido'], ['Propuesta', 'Guardar cambios pedidos', 'up', 'Permitido'], ['Desarrollo', 'Cambiar la app, solo desde Claude Code', 'or', 'Con tu permiso'], ['Ejecución', 'Operar con dinero real', 'dn', 'Bloqueado']].map(([a, b, c, d]) => linea(a, b, et(c, d)))}</div>`; }
    const d = await pedir('analisis'), N = {tendencia: 'Tendencia', ruptura: 'Ruptura', reversion: 'Caídas'};
    const V = {
      senales: () => d.comparacion.length ? h`<div class="lista">${d.comparacion.map(x => h`<button class="fila" data-ir="m/${enc(x.simbolo)}">${insignia(x.simbolo, x.nombre)}<div class="t"><b>${x.nombre}</b><span>${Object.keys(N).filter(k => x.senales[k]).map(k => N[k]).join(', ') || 'Ninguna estrategia dentro'}${x.valoracion ? ` · ${x.valoracion}` : ''}</span>${x.contradicciones.map(c => h`<span class="or">${c}</span>`)}</div>${et(x.a_favor > 1 ? 'azul' : '', `${x.a_favor} de 3`)}</button>`)}</div><p class="p">Cuántas de las tres estrategias estarían dentro, y dónde se contradicen los métodos.</p>` : vacio('Se calcula cada mañana a las 8:00.'),
      empresas: () => h`<div class="lista">${d.valoraciones.map(x => h`<button class="fila" data-ir="m/${enc(x.simbolo)}">${insignia(x.simbolo, x.nombre)}<div class="t"><b>${x.nombre}</b><span>${may(x.motivo)}</span></div>${et({'posible infravalorada': 'up', cara: 'dn', 'posible trampa de valor': 'or'}[x.estado] || '', x.estado)}</button>`)}</div><p class="p">Estimación con cuentas oficiales y tres escenarios. Pequeños cambios en el crecimiento la mueven mucho.</p>`,
      lab: () => h`${d.laboratorio.map(l => h`<div class="caja"><div style="display:flex;gap:10px;align-items:center"><b style="flex:1">${l.nombre}</b>${et(l.veredicto === 'validada' ? 'up' : 'or', l.veredicto)}</div><div class="p">${l.idea}</div>${cif([[nf(2).format(l.sharpe_fuera), 'rentabilidad/riesgo'], [nf(2).format(l.sharpe_comprar_mantener), 'de no hacer nada'], [pct(l.caida_max_fuera, 0), 'peor caída media'], [l.operaciones_fuera, 'operaciones de prueba']])}<div class="p">${may(l.motivo)}</div></div>`)}<p class="p">Última prueba: ${dia(d.laboratorio_ts)}. Se repite cada semana con 10 años de historia.</p>`,
      hip: () => d.hipotesis.lista.length ? h`${d.hipotesis.lista.map(x => h`<div class="caja"><b>${x.activo}</b> ${et('', x.resultado ? x.resultado.resultado : 'abierta')}<div class="p">${x.tesis || ''}</div></div>`)}` : vacio('Ninguna oportunidad ha pasado las cinco comprobaciones todavía. El filtro es estricto a propósito.'),
      inv: () => h`<div class="caja"><b>Grandes inversores seguidos</b><div class="p">${d.inversores.seguidos.join(', ')}. Se avisa cuando publican sus posiciones, cada trimestre.</div></div>${d.inversores.ultimos.map(x => h`<div class="caja">${x.titulo}<div class="p">${hora(x.ts)}</div></div>`)}<h2>Datos oficiales</h2><div class="lista">${d.macro.map(x => linea(x.nombre, x.periodo, h`<b>${num(x.valor)}</b>`))}</div>`,
      motores: () => h`<div class="lista">${[['Simulador de meme coins', 'Cinco reglas con tres niveles de costes', 1], ['Detector de anomalías', 'Compara cada activo con su propio histórico', 1], ['Laboratorio', 'Prueba reglas con 10 años de datos', 1], ['Valoración de empresas', 'Cuentas oficiales de la SEC', 1], ['Equipo de agentes', 'Diez programas con reglas y un auditor, cada minuto', 1], ['Cartera activa', '55 activos cada minuto, 100 $ ficticios', 1], ['Carteras simuladas', 'Tres estrategias y una referencia', 1], ['Claude', 'Botón con tus datos, o conectado desde Perfil', 2], ['IA de pago dentro de la app', 'Descartada: tendría coste', 0]].map(([a, b, c]) => linea(a, b, et(['', 'up', 'azul'][c], ['No conectada', 'En marcha', 'Bajo demanda'][c])))}</div>`,
      informes: async () => { const l = await pedir('informes'); return l.length ? h`<div class="lista">${l.map(x => h`<button class="fila" data-ir="informe/${enc(x.id)}"><div class="t"><b>${x.tipo}</b><span>${dia(x.fecha)}</span></div></button>`)}</div>` : vacio('El diario sale a las 8:00 y el semanal, los viernes a las 20:30.'); }
    };
    return h`${tabs}${seg('an', [['senales', 'Comparación'], ['empresas', 'Empresas'], ['lab', 'Laboratorio'], ['hip', 'Oportunidades'], ['inv', 'Inversores y macro'], ['motores', 'Motores'], ['informes', 'Informes']], S.an, 'mini')}${await V[S.an]()}`;
  },
  async informe(id) {
    const r = await pedir('informe/' + id), d = r.datos; titulo(r.tipo, true); if (id.startsWith('semanal')) try { if (!(leido() > id)) localStorage.setItem('ql-informe', id); } catch { }
    if (/^(auditoria|fiabilidad)-/.test(id)) return Equipo.informeAud(r, d);
    const cab = h`<p class="mu" style="margin:4px 2px 12px">${dia(r.fecha)}</p><div class="caja">${d.resumen.map((x, i) => h`<div style="${i ? 'margin-top:9px' : 'font-weight:600'}">${x}</div>`)}</div>`, ev = d.eventos.length > 0 && h`<h2>Hechos detectados</h2><div class="lista">${d.eventos.map(e => linea(e.titulo, hora(e.ts), prio(e.prioridad)))}</div>`;
    const cart = h`${Equipo.enInforme(d.equipo)}${d.activa && h`<h2>Cartera activa <small>100 $ ficticios</small></h2><div class="caja"><div class="cifra">${din(d.activa.valor)}</div>${cif([[pct(d.activa.rent), 'desde el inicio', cls(d.activa.rent)], [usd(d.activa.sin_tocar), 'sin tocar nada'], [din(d.activa.periodo.resultado, usdS), `en ${d.activa.periodo.cerradas} operaciones del periodo`, cls(d.activa.periodo.resultado)], [usd(d.activa.costes), 'en comisiones']])}</div><div class="lista">${d.activa.grupos.map(g => linea(g.nombre, `${g.cerradas} cerradas`, h`<b class="${cls(g.resultado)}">${din(g.resultado, usdS)}</b>`))}</div>`}<h2>Carteras de bolsa</h2><div class="lista">${d.carteras.map(c => linea(c.nombre, din(c.valor), h`<b class="${cls(c.rent)}">${pct(c.rent)}</b>`))}</div>`;
    if (r.tipo === 'Informe diario') return h`${cab}<h2>Bolsas</h2><div class="lista">${d.indices.map(filaActivo)}</div><h2>Lo que más se salió de lo normal</h2><div class="lista">${d.movimientos.map(filaActivo)}</div>${ev}${cart}<h2>Meme coins</h2><div class="lista">${d.estrategias.map(e => linea(e.nombre, `${e.operaciones} operaciones`, din(e.valor)))}</div><p class="p">Hecho por el sistema con sus datos, sin investigar noticias.</p>`;
    despues = () => Graf.comparar($('#g'), [...d.estrategias].filter(e => !e.control).sort((a, b) => b.patrimonio.adverso - a.patrimonio.adverso).slice(0, 2).concat(d.estrategias.filter(e => e.control)).map(e => ({n: e.nombre, d: seguido(e.curva)})), {fmt: v => usd(v), fecha: horaG, base: 25, horas: true});
    return h`${cab}<h2>Dinero ficticio por estrategia <small>las dos mejores y el azar</small></h2><div class="graf" id="g"></div>${d.estrategias.map(e => h`<div class="caja"><div style="display:flex;gap:10px"><b style="flex:1">${e.nombre}</b><b class="${cls(e.patrimonio.adverso - 25)}">${din(e.patrimonio.adverso)}</b></div><div class="p">${e.explicacion}</div>${cif([[usdS(e.semana.resultado), 'esta semana', cls(e.semana.resultado)], [`${e.ganadas} de ${e.operaciones}`, 'ganadas en total'], [usd(e.patrimonio.optimista), 'con costes buenos'], [e.supera_control == null ? 'Es la referencia' : e.supera_control ? 'Sí' : 'No', '¿supera al azar?']])}</div>`)}${cart}${d.mejores.length > 0 && h`<h2>Mejores operaciones</h2><div class="lista">${d.mejores.map(o => linea(o.activo, `${o.estrategia} · ${o.motivo}`, h`<b class="${cls(o.pnl)}">${din(o.pnl, usdS)}</b>`))}</div><h2>Peores operaciones</h2><div class="lista">${d.peores.map(o => linea(o.activo, `${o.estrategia} · ${o.motivo}`, h`<b class="${cls(o.pnl)}">${din(o.pnl, usdS)}</b>`))}</div>`}${ev}<p class="p">En la nube ha estado en marcha el ${nf(0).format(d.cobertura * 100)} % del tiempo. Todo es dinero ficticio.</p>`;
  },
  async operaciones() {
    const d = await pedir('operaciones'), A = d.activa, ac = d.abiertas.filter(x => x.mercado === 'activa'); if (!A && S.op === 'activa') S.op = 'abiertas'; const c = d.abiertas.filter(x => x.mercado === 'cripto'), b = d.abiertas.filter(x => x.mercado === 'bolsa');
    const V = {
      activa: () => {
        despues = () => { const l = [{n: 'Cartera activa', d: seguido(A.curva)}]; if (A.referencia.length > 1) l.push({n: 'Sin tocar nada', d: seguido(A.referencia)}); Graf.comparar($('#ga'), l, {bajo: true, fmt: v => usd(v), fecha: horaG, base: 100, horas: true}); };
        const h_ = d.historial.filter(x => x.mercado === 'activa'), dif = A.valor - A.sin_tocar;
        return h`<div class="caja hero ${cls(A.valor - 100)}"><span class="mini">Vale ahora, de 100 $ ficticios</span><div class="grande">${din(A.valor)}</div><div class="hl"><span class="chip ${cls(A.valor - 100)}">${pct(A.rent)}</span><span class="mu">hoy ${din(A.hoy, usdS)} · ${hace(A.desde).replace('hace', 'empezó hace')}</span></div>${cif([[`${A.ganadas} de ${A.cerradas}`, 'operaciones ganadas'], [din(A.efectivo), 'sin invertir'], [din(A.costes), 'gastado en comisiones'], [din(A.sin_costes, usdS), 'resultado sin comisiones', cls(A.sin_costes)]])}</div>
${A.estado === 'detenida' && h`<div class="caja or">Detenida por ${A.motivo_parada}. Ha cerrado todo y no compra más.</div>`}${A.estado === 'pausada' && h`<div class="caja or">En pausa desde tu Perfil: no compra nada nuevo, pero vigila lo que tiene.</div>`}${A.freno && h`<div class="caja or">Hoy ha perdido un 3 %. No abre nada más hasta mañana.</div>`}
<h2>¿Merece la pena moverse tanto?</h2><div class="graf" id="ga"></div><p class="p">${Math.abs(dif) < .005 ? 'De momento va igual que' : h`Va <b class="${cls(dif)}">${din(Math.abs(dif))}</b> ${dif > 0 ? 'por encima de' : 'por debajo de'}`} comprar lo mismo el primer día y no tocarlo.</p>
<h2>Reparto</h2><div class="lista">${A.grupos.map(g => h`<div class="fila"><div class="t"><b>${g.nombre}</b><span>${usd(g.dinero, 0)} · ${g.abiertas} de ${g.huecos} abiertas · ${!g.horario ? '24 horas' : cuando(g.horario, true) || (g.horario.abierto ? 'abierto' : 'cerrado')}</span><div class="uso"><i style="width:${Math.min(100, g.invertido / g.dinero * 100)}%"></i></div></div><div class="n"><b class="${cls(g.resultado)}">${din(g.resultado, usdS)}</b><span class="mu">${g.ganadas} de ${g.cerradas}</span></div></div>`)}</div>
<h2>Abiertas <small>${ac.length}</small></h2>${ac.length ? h`<div class="lista">${[...ac].sort((x, y) => y.cambio - x.cambio).map(filaAbierta)}</div>` : vacio('Ninguna. Entra cuando un activo cambia de tendencia.')}${A.pendientes.length > 0 && h`<p class="p">Esperando el siguiente precio: ${A.pendientes.map(p => `${p.abrir ? 'abrir' : 'cerrar'} ${p.activo}`).join(', ')}.</p>`}
<h2>Últimas operaciones</h2>${h_.length ? h_.slice(0, 25).map(filaOp) : vacio('Todavía ninguna.')}
<h2>Cómo decide</h2><div class="caja"><div class="p" style="margin-top:0">Cada minuto mira 55 activos. Compra cuando la tendencia de las últimas horas empieza a subir y la larga acompaña, y vende cuando se da la vuelta o llega a su límite de pérdida (${A.grupos.map(g => `${g.id === 'etf' ? 'ETF' : g.nombre.toLowerCase()} ${nf(0).format(g.stop * 100)} %`).join(', ')}).</div><div class="p">Los derivados son futuros y pueden apostar a que algo baja. No usa dinero prestado. Si pierde un 3 % en un día, descansa; si cae un 20 % desde su máximo, se detiene.</div><div class="p">Con precios de los dos últimos años, estas reglas perdieron dinero y quedaron por debajo de no tocar nada. Las comisiones son la mayor parte.</div><button class="btn an" style="margin-top:14px" data-ir="activos">Ver los 55 activos</button></div>`;
      },
      abiertas: () => { if (!d.abiertas.length) return vacio('No hay posiciones abiertas.'); const t = suma(d.abiertas, x => x.importe * x.cambio), g = d.abiertas.filter(x => x.cambio > 0).length, gr = [...new Set(b.map(x => x.estrategia))], or = l => [...l].sort((x, y) => y.cambio - x.cambio);
        return h`<div class="caja hero ${cls(t)}"><span class="mini">Resultado de lo que está abierto</span><div class="grande">${din(t, usdS)}</div><div class="reparto" aria-hidden="true"><i class="bu" style="flex:${g}"></i><i class="bd" style="flex:${d.abiertas.length - g}"></i></div><div class="pie"><span>${g} ganando</span><span>${d.abiertas.length - g} perdiendo o igual</span></div></div>${ac.length > 0 && h`<h2>Cartera activa <small>${ac.length}</small></h2><div class="lista">${or(ac).map(filaAbierta)}</div>`}${c.length > 0 && h`<h2>Meme coins <small>${c.length}</small></h2><div class="lista">${or(c).map(filaAbierta)}</div>`}${gr.map(k => { const l = b.filter(x => x.estrategia === k); return h`<h2>${k} <small>${l.length} en bolsa y otros</small></h2><div class="lista">${or(l).map(filaAbierta)}</div>`; })}`; },
      historial: () => d.historial.length ? h`${d.historial.slice(0, 120).map(filaOp)}` : vacio('Aún no hay operaciones.'),
      resultados: () => {
        despues = () => { let j = false; for (const e of d.estrategias) { const el = document.getElementById('g-' + e.id); if (el) { Graf.comparar(el, [{n: e.nombre, d: seguido(d.curva[e.id])}], {junto: j, bajo: true, fmt: v => usd(v), fecha: horaG, base: 25, horas: true}); j = true; } } for (const e of d.carteras) { const el = document.getElementById('g-' + e.id); if (el) { Graf.comparar(el, [{n: e.nombre, d: e.valores}], {junto: j, bajo: true, fmt: v => usd(v, 0), fecha: dia, base: 10000}); j = true; } } };
        return h`${d.estrategias.map(e => h`<div class="caja"><div style="display:flex;gap:10px;align-items:center"><b style="flex:1">${e.nombre}</b>${et(ESTADO[e.estado], e.estado)}</div><div class="p">${e.explicacion}</div>${cif([[din(e.patrimonio.adverso), 'de 25 $', cls(e.patrimonio.adverso - 25)], [`${e.ganadas} de ${e.operaciones}`, 'ganadas'], [usd(e.patrimonio.base), 'con costes normales'], [usd(e.patrimonio.optimista), 'con costes buenos']])}${e.operaciones > 0 && h`<div class="graf" id="g-${e.id}"></div>`}</div>`)}<h2>Bolsa y otros mercados</h2>${d.carteras.map(x => h`<div class="caja"><div style="display:flex;gap:10px;align-items:center"><b style="flex:1">${x.nombre}</b><b class="${cls(x.rent)}">${pct(x.rent)}</b></div>${x.valores.length > 1 && h`<div class="graf" id="g-${x.id}"></div>`}<div class="p">Costes pagados: ${usd(x.costes)}. Ventas cerradas: ${x.cerradas}, ${x.ganadoras} ganadoras.</div></div>`)}`;
      },
      riesgo: () => h`<div class="caja"><span class="mini">Dinero real en riesgo</span><div class="cifra">0 $</div><div class="p">El sistema no puede operar con dinero real.</div></div><h2>Si todo cae hasta su stop <small>ficticio</small></h2>${A && h`<div class="caja"><span class="mini">Cartera activa</span><div class="cifra">${din(suma(ac, x => x.riesgo))}</div></div>`}<div class="dos"><div class="caja"><span class="mini">Bolsa</span><div class="cifra">${din(suma(b, x => x.riesgo), x => usd(x, 0))}</div></div><div class="caja"><span class="mini">Meme coins</span><div class="cifra">${din(suma(c, x => x.riesgo))}</div></div></div>
<h2>Límites de cada estrategia</h2>${d.estrategias.map(e => { const r = e.reglas, ab = c.filter(x => x.estrategia === e.nombre), us = suma(ab, x => x.importe) / e.capital; return h`<details><summary><div class="t"><b>${e.nombre}</b><span>Riesgo ${e.nivel_riesgo} · ${Math.round(us * 100)} % invertido</span></div>${et(ESTADO[e.estado], e.estado)}</summary><div class="det">${[`Compra ${usd(r.por_operacion)} cada vez, con ${r.max_abiertas} abiertas como mucho.`, `Vende al ganar ${nf(0).format(r.take_profit * 100)} %, al perder ${nf(0).format(r.stop_loss * 100)} % o a las ${num(r.max_horas).replace(',00', '')} horas.`, `Se para si pierde ${usd(r.perdida_diaria)} en un día.`, `Solo compra con más de ${grande(r.liquidez_min)} $ de liquidez.`].join('\n')}</div></details>`; })}<p class="p">Los límites no se pueden cambiar desde la app. Una caída brusca puede saltarse el stop y perder más.</p>`
    };
    return h`${!d.integro && h`<div class="caja dn">El registro de operaciones no supera su comprobación. Mira Salud.</div>`}${seg('op', [A && ['activa', 'Cartera activa'], ['abiertas', `Abiertas (${d.abiertas.length})`], ['historial', 'Historial'], ['resultados', 'Resultados'], ['riesgo', 'Riesgo']].filter(Boolean), S.op)}${V[S.op]()}<p class="p">Todo es dinero ficticio.</p>`;
  },
  async a(sym) {
    const d = await pedir('activo/' + sym), p = d.posicion, des = new Date().getTimezoneOffset() * 60, x = d.barras.map(([t, c]) => [t - des, c, c, c, c, 0]); titulo(d.nombre, true);
    if (d.precio && d.hora && x.length && d.hora - des > x.at(-1)[0]) x.push([d.hora - des, d.precio, d.precio, d.precio, d.precio, 0]);
    despues = () => Graf.principal($('#g'), x, {tipo: 'area', ind: new Set(), fmt: num, pct, fecha: t => hora(t + des), marcas: d.operaciones.map(o => ({t: Math.round(o.ts / 1000) - des, compra: (o.tipo === 'open') === (o.lado > 0), texto: o.tipo === 'open' ? 'Entra' : 'Sale'})).concat((d.equipo?.operaciones || []).map(o => ({t: Math.round(o.t / 1000) - des, compra: o.tipo === 'abre', texto: Equipo.SIG[o.agente]}))).filter(m => x.length && m.t >= x[0][0]), lineas: p ? [{p: p.entrada, t: 'Entrada', c: '#5b9bff'}, {p: p.stop, t: 'Stop', c: '#ef5b67'}] : []});
    const c = p && p.lado * (d.precio / p.entrada - 1);
    return h`<div class="cabm">${insignia(d.simbolo, d.nombre)}<div><div class="precio">${num(d.precio)}</div><div class="hl"><span class="chip ${cls(d.cambio)}">${pct(d.cambio)}</span><span class="mu">${d.grupo} · ${d.horario ? d.horario.abierto ? 'abierto' : 'cerrado' : '24 horas'} · ${hora(d.hora)}</span></div></div></div><div class="graf" id="g"></div>
<div class="lista">${d.horario && linea(d.horario.abierto ? 'Mercado abierto' : 'Mercado cerrado', [d.horario.motivo, cuando(d.horario)].filter(Boolean).join(' · '), h`<button class="et" style="min-height:36px" data-ir="horarios">Horarios</button>`)}${linea('Tendencia de las últimas horas', '', et({1: 'up', '-1': 'dn'}[d.tendencia] || '', {1: 'Sube', '-1': 'Baja'}[d.tendencia] || 'Sin datos'))}${p && linea(p.lado > 0 ? 'Dentro, al alza' : 'Dentro, a la baja', `${usd(p.importe)} desde ${hora(p.desde)}`, h`<b class="${cls(c)}">${pct(c)}</b>`)}</div>
<h2>Operaciones de la cartera activa</h2>${d.operaciones.length ? d.operaciones.map(filaOp) : vacio('Todavía no ha operado con este activo.')}${Equipo.enActivo(d.equipo)}<p class="p">Dinero ficticio. Precios de Yahoo Finance; los futuros llegan con unos 10 minutos de retraso.</p>`;
  },
  async horarios() {
    titulo('Horarios', true); const d = await pedir('horarios'), todos = S.dias === 'todos', l = d.dias.map(x => ({...x, mercados: x.mercados.filter(m => todos || m.opera)})).filter(x => x.mercados.length), anos = [...new Set(l.map(x => x.fecha.slice(0, 4)))];
    const fila = m => { const e = m.estado; return h`<div class="fila"><div class="t"><b>${m.nombre}</b><span>${!e ? 'Sin calendario para esta fecha' : [e.motivo && e.motivo !== 'Fuera de horario' && e.motivo, may(cuando(e))].filter(Boolean).join(' · ')}</span><span>${m.normal ? 'Normal: ' + m.normal.map(t => t.map(soloH).join('–')).join(' y ') : 'Normal: de domingo a viernes, casi 24 h'}</span></div>${e && et(e.abierto ? 'up' : 'dn', e.abierto ? 'Abierto' : 'Cerrado')}</div>`; };
    return h`<h2>Donde opera la cartera activa</h2><div class="lista">${d.mercados.filter(m => m.opera).map(fila)}${linea('Criptos y meme coins', 'Todos los días, 24 horas', et('up', 'Abierto'))}</div>
<h2>Otras bolsas que vigila</h2><div class="lista">${d.mercados.filter(m => !m.opera).map(fila)}</div>
<h2>Próximos festivos</h2>${seg('dias', [['opera', 'Donde opera'], ['todos', 'Todas las bolsas']], S.dias)}${anos.map(a => h`${anos.length > 1 && h`<h2><small>${a}</small></h2>`}<div class="lista">${l.filter(x => x.fecha.startsWith(a)).map(x => { const c = x.mercados.filter(m => !m.cierra), k = x.mercados.filter(m => m.cierra); return h`<div class="fila"><div class="t"><b class="w">${may(semana(diaFestivo(x.fecha)))}</b><span>${[...new Set(x.mercados.map(m => m.motivo))].join(' · ')}</span>${c.length > 0 && h`<span>No abre: ${nombres(c)}</span>`}${k.length > 0 && h`<span>Cierra antes: ${k.map(m => `${m.nombre.replace('Bolsa de ', '')} ${soloH(m.cierra)}`).join(', ')}</span>`}</div>${et(c.length ? 'dn' : 'or', c.length ? 'Cerrado' : 'Media sesión')}</div>`; })}</div>`)}
<p class="p">Horas de tu móvil. Calendario hasta el final de 2027 (la bolsa de EE. UU., hasta 2028). En los festivos con media sesión, los futuros vuelven a abrir a medianoche, salvo en viernes y en Nochebuena. Las horas de los futuros son las de los índices; oro, petróleo y otros cierran algo más tarde.</p><p class="p">Corea, Arabia Saudí y las divisas no tienen calendario aquí: su estado sale de Yahoo Finance.</p>`;
  },
  async activos() {
    titulo('Qué vigila', true); const l = await pedir('activos');
    return h`${[...new Set(l.map(x => x.grupo))].map(g => h`<h2>${g} <small>${l.filter(x => x.grupo === g).length}</small></h2><div class="lista">${l.filter(x => x.grupo === g).map(x => h`<button class="fila" data-ir="a/${enc(x.simbolo)}">${insignia(x.simbolo, x.nombre)}<div class="t"><b>${x.nombre}</b><span>${x.abierto ? 'Abierto' : 'Cerrado'} · tendencia ${{1: 'al alza', '-1': 'a la baja'}[x.tendencia] || 'sin datos'}</span></div><div class="n"><b>${num(x.precio)}</b><span class="cam ${cls(x.cambio)}">${pct(x.cambio)}</span></div></button>`)}</div>`)}`;
  },
  async avisos() {
    titulo('Alertas', true); const d = await pedir('avisos'); try { localStorage.setItem('ql-vistas', String(Date.now())); } catch { }
    const l = S.av === 'eventos' ? d.eventos.map(e => h`<details><summary><div class="t"><b class="w">${e.titulo}</b><span>${hora(e.ts)}</span></div>${prio(e.prioridad)}</summary><div class="det">${[e.causa ? `Causa: ${e.causa}` : 'Causa sin investigar. Que algo sea raro no lo convierte en una oportunidad.', e.fuente && `Fuente: ${e.fuente}`].filter(Boolean).join('\n')}<div style="margin-top:12px"><button class="btn ia" data-claude="Investiga la causa de esto: ${e.titulo}">Investigar con Claude</button></div></div></details>`)
      : d.enviados.map(a => h`<details><summary><div class="t"><b class="w">${a.titulo}</b><span>${hora(a.ts)} · ${a.enviado ? 'enviado al móvil' : 'no enviado'}</span></div>${prio(a.prioridad)}</summary><div class="det">${a.cuerpo}${a.enviado ? '' : `\n\nPor qué no se envió: ${a.motivo}`}</div></details>`);
    return h`${seg('av', [['eventos', 'Detectado'], ['enviados', 'Avisos al móvil']], S.av)}${l.length ? l : vacio('Nada todavía.')}`;
  },
  async salud() {
    titulo('Salud del sistema', true); const d = await pedir('salud');
    return h`<div class="lista">${d.comprobaciones.map(c => linea(c.texto, '', et({OK: 'up', AVISO: 'or', PROBLEMA: 'dn'}[c.nivel], {OK: 'Bien', AVISO: 'Aviso', PROBLEMA: 'Problema'}[c.nivel])))}</div><h2>Última actualización</h2><div class="lista">${Object.entries(d.servicios).map(([k, t]) => linea(k, '', h`<span class="mu">${hace(t)}</span>`))}</div><h2>Uso del plan gratuito</h2><div class="caja">${[['Base de datos', d.mb, 500, 'MB'], ['DexScreener hoy', d.cupos.dexscreener || 0, 79000, 'consultas'], ['GeckoTerminal hoy', d.cupos.geckoterminal || 0, 11500, 'consultas']].map(([n, v, t, u]) => h`<div style="margin-bottom:14px"><div class="ext" style="margin:0"><span>${n}</span><span>${nf(0).format(v)} de ${nf(0).format(t)} ${u}</span></div><div class="uso"><i style="width:${Math.min(100, v / t * 100)}%"></i></div></div>`)}<div class="mini">Coste: 0 €. En marcha el ${d.cobertura == null ? '—' : nf(0).format(d.cobertura * 100)} % del último día.</div></div>${d.errores.length > 0 && h`<h2>Últimos fallos</h2>${d.errores.map(e => h`<div class="caja mono">${e.que}: ${JSON.stringify(e.detalle).slice(0, 300)}</div>`)}`}`;
  },
  async perfil() {
    const [d, o] = await Promise.all([cargarAjustes(), pedir('operaciones')]), a = d.ajustes;
    return h`<div class="caja ficha"><img src="icono-192.png" alt=""><div class="t"><b>QuantLab</b><span>Funciona en la nube, sin ordenador</span></div>${et('up', '0 € al mes')}</div><h2>Estrategias de meme coins</h2><div class="lista">${o.estrategias.filter(e => e.estado !== 'retirada').map(e => linea(e.nombre, e.control ? 'Compra al azar para comparar: no se puede pausar' : e.estado === 'detenida' ? 'Detenida por su límite de pérdidas' : e.explicacion, sw('e:' + e.id, !e.pausada, e.nombre, e.control)))}</div>
${o.activa && h`<h2>Cartera activa</h2><div class="lista">${linea('Acciones, ETF, derivados y criptos', o.activa.estado === 'detenida' ? 'Detenida por su límite de caída' : '100 $ ficticios', sw('c:activa', !a.carteras_pausadas.includes('activa'), 'Cartera activa'))}</div>`}<h2>Carteras de bolsa</h2><div class="lista">${o.carteras.filter(c => c.pausable).map(c => linea(c.nombre, c.pausada && !c.pausa_usuario ? 'En pausa por su límite de caída' : '', sw('c:' + c.id, !c.pausa_usuario, c.nombre)))}</div><p class="p">En pausa no compra nada nuevo, pero sigue vigilando lo que tiene.</p>
<h2>Avisos al móvil</h2><div class="lista">${linea('Prioridad crítica', 'Llega siempre', et('', 'Siempre'))}${linea('Prioridad alta', 'Como mucho 6 al día', sw('avisos_alta', a.avisos_alta, 'Prioridad alta'))}${linea('Operaciones simuladas', '', sw('avisos_operaciones', a.avisos_operaciones, 'Operaciones simuladas'))}<div class="fila" style="flex-wrap:wrap"><div class="t"><b class="w">Horas de silencio</b><span>Solo lo crítico</span></div><div style="display:flex;gap:8px"><input type="time" id="s1" aria-label="Desde" value="${a.silencio_desde}"><input type="time" id="s2" aria-label="Hasta" value="${a.silencio_hasta}"></div></div></div><div style="margin-top:10px"><button class="btn" data-hacer="silencio">Guardar horas</button><button class="btn" data-hacer="probar">Enviar aviso de prueba</button></div><p class="p">${d.ntfy ? h`Llegan por la app ntfy aunque esta esté cerrada. Tu tema: <span class="mono">${d.ntfy}</span>` : 'Los avisos están apagados en el servidor.'}</p>
<h2>Esta app</h2><div class="lista">${linea('Ocultar importes', 'Difumina el dinero en pantalla', sw('ocultar', PREF.ocultar, 'Ocultar importes'))}${linea('Texto y movimiento', 'Siguen los ajustes de accesibilidad del móvil', '')}</div>
<h2>Claude</h2><div class="caja"><b>Conecta tu app de Claude</b><div class="p">Crea una dirección privada para que Claude lea estos datos cuando le preguntes. Solo lectura: no puede cambiar ni operar nada. Si creas otra, la anterior deja de valer.</div><button class="btn ia an" style="margin-top:12px" data-hacer="claude">Crear dirección</button><div id="dir"></div></div>
<h2>Dispositivos</h2><div class="lista">${d.dispositivos.map(x => linea(x.nombre + (x.este ? ' (este)' : ''), `Usado ${hace(x.visto)}`, h`<button class="et dn" style="min-height:36px" data-quitar="${x.id}">Quitar</button>`))}</div><div style="margin-top:10px"><button class="btn" data-hacer="codigo">Vincular otro</button><div id="cod"></div></div>
<h2>Sistema</h2><div class="lista"><button class="fila" data-ir="salud"><div class="t"><b>Salud, servicios y consumo</b></div></button><button class="fila" data-hacer="copia"><div class="t"><b>Guardar copia de seguridad</b><span>Registros, ajustes e informes en un archivo</span></div></button>${linea('Dinero real', 'No existe en este sistema: solo simula', et('or', 'Bloqueado'))}</div>
<h2>Actividad reciente</h2><div class="lista">${d.actividad.slice(0, 12).map(x => linea({ajuste: 'Ajuste cambiado', dispositivo_vinculado: 'Dispositivo vinculado', dispositivo_desvinculado: 'Dispositivo quitado', vinculo_fallido: 'Intento de acceso fallido', codigo_creado: 'Código creado', asistente_conectado: 'Dirección para Claude creada'}[x.accion] || x.accion, `${x.dispositivo || ''} · ${hora(x.ts)}`, ''))}</div><p class="p">Versión ${QL.version}. Gráficos: Lightweight Charts, de TradingView (tradingview.com), licencia Apache 2.0.</p>`;
  },
  async entrar() {
    titulo('QuantLab'); const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua), android = /Android/.test(ua), dentro = navigator.standalone || matchMedia('(display-mode: standalone)').matches, movil = ios || android;
    const cab = (t, p) => h`<img src="icono-192.png" alt=""><h2>${t}</h2><p class="mu">${p}</p>`;
    if (movil && !dentro && !S.sin) {
      const paso = (n, ic, t, p) => h`<div class="fila"><i class="paso">${n}</i><div class="t"><b class="w">${t}</b><span>${p}</span></div><i class="pic">${svg(ic)}</i></div>`;
      return h`<div class="entrar">${cab('Pon QuantLab en tu móvil', 'Son tres toques y queda como una app más.')}${instalar ? h`<button class="btn pr" data-hacer="instalar">Instalar la app</button>` : h`<div class="lista">${ios ? h`${paso(1, 'compartir', 'Toca Compartir', 'En la barra de Safari. Si no lo ves, está dentro del botón de los tres puntos.')}${paso(2, 'mas', 'Añadir a pantalla de inicio', 'Baja un poco en la lista hasta encontrarlo.')}` : h`${paso(1, 'puntos', 'Abre el menú de Chrome', 'Los tres puntos de arriba a la derecha.')}${paso(2, 'mas', 'Instalar aplicación', 'También puede llamarse Añadir a pantalla de inicio.')}`}${paso(3, 'movil', 'Ábrela desde el icono nuevo', 'Allí escribes tu código.')}</div>`}<button class="btn txt" data-hacer="sinInstalar">Usarla aquí sin instalar</button></div>`;
    }
    return h`<form class="entrar" id="fv">${cab('Escribe tu código', 'Solo hace falta la primera vez. Sirve para que nadie más vea tus datos.')}<label for="codigo">Código</label><input id="codigo" autocomplete="one-time-code" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="12" required placeholder="xxxxx-xxxxx"><input id="nom" type="hidden" value="${movil ? 'Mi móvil' : 'Ordenador'}"><button class="btn pr">Entrar</button><p class="p dn" id="err" role="alert"></p></form>`;
  }
};
const horaG = t => hora(t + new Date().getTimezoneOffset() * 60); // deshace el ajuste a hora local de los gráficos
const seguido = c => { let u = 0; const des = new Date().getTimezoneOffset() * 60; return c.map(([t, v]) => [u = Math.max(u + 1, Math.round(t / 1000) - des), v]); }; // tiempos crecientes y en hora local
function pintarMercado(d) {
  const g = $('#g'); if (!g) return; const des = new Date().getTimezoneOffset() * 60;
  if (S.rango === '1D') { const u = d.intradia.at(-1)?.[0] || 0, x = d.intradia.filter(r => r[0] > u - 86400).map(r => [r[0] - des, r[1], r[1], r[1], r[1], 0]); return Graf.principal(g, x, {tipo: 'area', ind: new Set(), fmt: num, pct, fecha: t => hora(t + des), lineas: [{p: d.anterior, t: 'Cierre anterior', c: '#79828b'}]}); }
  const b = Ind.agrupar(d.barras, S.vela), n = Math.ceil({'1M': 22, '6M': 126, '1A': 252, '5A': 1260}[S.rango] / {D: 1, S: 5, M: 21}[S.vela]), ops = PREF.ind.includes('ops');
  Graf.principal(g, b, {tipo: PREF.tipo, ind: new Set(PREF.ind), fmt: num, pct, fecha: dia, diario: true, ver: Math.max(n, 8), anual: {D: 252, S: 52, M: 12}[S.vela], niveles: Ind.niveles(d.barras, d.precio), marcas: ops ? d.operaciones.map(o => ({t: o.dia, compra: o.lado === 'compra', texto: o.lado === 'compra' ? 'Compra' : 'Venta'})) : [],
    lineas: ops ? d.posiciones.filter(p => p.stop).slice(0, 1).flatMap(p => [{p: p.entrada, t: 'Entrada', c: '#5b9bff'}, {p: p.stop, t: 'Stop', c: '#ef5b67'}]) : []});
}
// ---------- navegación ----------
let despues = null, turno = 0;
function titulo(t, atras, extra) {
  $('#cab').innerHTML = val(h`${atras && h`<button class="ico" style="margin-left:-12px" data-atras aria-label="Volver">${svg('atras')}</button>`}<h1>${t}</h1>${extra || h`<span class="sim">Simulado</span>`}${!atras && t !== 'QuantLab' && h`<button class="ico" data-ir="avisos" aria-label="Alertas">${svg('avisos')}<span id="nal"></span></button>`}`); alertas();
}
function alertas() { const e = guardado.leer('inicio'), v = Number(localStorage.getItem('ql-vistas') || 0), n = e ? e.d.alertas.filter(a => Date.parse(a.ts) > v).length : 0, el = $('#nal'); if (el) { el.className = n ? 'punto' : ''; el.textContent = n || ''; } }
const partes = () => { const p = location.hash.replace(/^#\//, '').split('/'); return P[p[0]] ? [p[0], p.slice(1).join('/')] : ['inicio', '']; };
async function pintar(suave) {
  const [p, arg] = partes(), mio = ++turno, vista = $('#vista'); despues = null; sinRed = null;
  if (!suave) { if (NAV[p]) titulo(NAV[p]); vista.innerHTML = '<div class="car"></div>'.repeat(4); scrollTo(0, 0); }
  $('#nav').hidden = p === 'entrar'; const sel = DENTRO[p] || p;
  $('#nav').innerHTML = val(Object.entries(NAV).map(([k, t]) => h`<button class="${k}" data-ir="${k}" ${k === sel ? new Html('aria-current="page"') : ''}>${svg(k === 'ia' ? 'equipo' : k)}${t}</button>`));
  try {
    const v = await P[p](p === 'c' ? decodeURIComponent(arg) : arg); if (mio !== turno) return;
    const ab = suave ? [...document.querySelectorAll('details[open] summary')].map(e => e.textContent) : [], sc = [...document.querySelectorAll('.seg')].map(e => e.scrollLeft), y = scrollY;
    Graf.limpiar(); vista.innerHTML = val(v); vista.classList.toggle('entra', !suave);
    document.querySelectorAll('.seg').forEach((e, i) => { const x = e.querySelectorAll('[aria-pressed=true]'); e.scrollLeft = suave ? sc[i] || 0 : x.length === 1 ? x[0].offsetLeft - e.clientWidth / 2 + x[0].offsetWidth / 2 : 0; });
    document.querySelectorAll('summary').forEach(e => { if (ab.includes(e.textContent)) e.parentElement.open = true; });
    if (despues) despues(); if (suave) scrollTo(0, y); alertas();
  } catch (e) {
    if (mio !== turno) return;
    if (e instanceof SinSesion) { location.hash = '#/entrar'; return; }
    console.error(e);
    if (!suave) vista.innerHTML = val(h`<div class="caja vacio">${e.message}<br><button class="btn" style="margin:14px 0 0" data-hacer="reintentar">Reintentar</button></div>`);
  }
  const b = $('#banda'); b.hidden = !sinRed; if (sinRed) b.textContent = `Sin conexión. Estos datos son de ${hora(sinRed)} y pueden estar desactualizados.`;
}
async function ajustar(c, ok) { try { ajustes = (await pedir('ajustes', c)).ajustes; tostada(ok || 'Guardado'); } catch (e) { tostada(e.message); } pintar(true); }
async function preguntar(q) {
  q = q.trim(); if (!q) return; S.ia = 'chat'; chat.push({yo: true, t: q}, {t: 'Mirando tus datos…'}); if (chat.length > 30) chat.splice(0, 2);
  const ir = () => { $('.chat')?.lastElementChild?.scrollIntoView({block: 'nearest', behavior: 'smooth'}); };
  if (partes()[0] !== 'ia') location.hash = '#/ia'; else { await pintar(true); ir(); }
  let t; try { t = await Asistente.responder(q); } catch (e) { if (e instanceof SinSesion) { location.hash = '#/entrar'; return; } t = e.message; }
  chat[chat.length - 1] = {t, q}; await pintar(true); ir();
}
const copiar = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } };
async function abrirClaude(q) { const w = window.open('about:blank', '_blank'); try { const t = await Asistente.contexto(q), u = 'https://claude.ai/new?q=' + enc(t.slice(0, 6000)); await copiar(t); w ? w.location = u : location.href = u; tostada('Texto copiado por si Claude no lo rellena solo'); } catch (e) { w?.close(); tostada(e.message); } }
let instalar = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalar = e; if (partes()[0] === 'entrar') pintar(true); });
const HACER = {
  sinInstalar: () => { S.sin = true; pintar(); }, instalar: async () => { const e = instalar; instalar = null; await e?.prompt(); },
  reintentar: () => pintar(), silencio: () => ajustar({silencio_desde: $('#s1').value, silencio_hasta: $('#s2').value}, $('#s1').value && $('#s2').value ? 'Horas de silencio guardadas' : 'Horas de silencio quitadas'),
  probar: async () => { try { await pedir('aviso-prueba', {}); tostada('Enviado. Debe llegarte por ntfy.'); } catch (e) { tostada(e.message); } },
  codigo: async () => { try { const d = await pedir('codigo', {}); $('#cod').innerHTML = val(h`<div class="caja"><div class="cod">${d.codigo}</div><p class="p">Escríbelo en el otro dispositivo. Vale ${d.minutos} minutos y un solo uso.</p></div>`); } catch (e) { tostada(e.message); } },
  claude: async () => { try { const d = await pedir('asistente', {}), ok = await copiar(d.url); $('#dir').innerHTML = val(h`<p class="mono" style="margin:12px 0 4px">${d.url}</p><p class="p">${ok ? 'Copiada. ' : ''}En claude.ai: Personalizar, Conectores, Añadir conector personalizado. Pégala y no la compartas: quien la tenga puede leer tus datos simulados.</p>`); } catch (e) { tostada(e.message); } },
  copia: async () => { try { const d = await pedir('copia'), u = URL.createObjectURL(new Blob([JSON.stringify(d)], {type: 'application/json'})), a = Object.assign(document.createElement('a'), {href: u, download: `quantlab-${d.creada.slice(0, 10)}.json`}); a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); tostada('Copia preparada'); } catch (e) { tostada(e.message); } }
};
document.addEventListener('click', async ev => {
  const e = ev.target.closest('button'); if (!e) return; const d = e.dataset;
  if (d.op) { S.op = d.op; location.hash = '#/operaciones'; }
  else if (d.eq) { S.ia = 'equipo'; S.eq = d.eq; location.hash = '#/ia'; }
  else if (d.ir) { ev.preventDefault(); d.ir === partes()[0] ? (scrollTo({top: 0, behavior: 'smooth'}), pintar(true)) : location.hash = '#/' + d.ir; }
  else if ('atras' in d) history.length > 1 ? history.back() : location.hash = '#/inicio';
  else if (d.s) { toque(); if (d.s === 'ind') pref({ind: PREF.ind.includes(d.v) ? PREF.ind.filter(x => x !== d.v) : [...PREF.ind, d.v]}); else if (d.s === 'tipo') d.v.length > 1 ? pref({tipo: d.v}) : S.vela = d.v; else S[d.s] = d.v; pintar(!['eq', 'ia'].includes(d.s)); }
  else if (d.fav) { const f = new Set(ajustes.favoritos); f.has(d.fav) ? f.delete(d.fav) : f.add(d.fav); toque(); ajustar({favoritos: [...f]}, f.has(d.fav) ? 'Añadido a favoritos' : 'Quitado de favoritos'); }
  else if (d.comparar) { S.comp = [d.comparar, ...S.comp.filter(x => x !== d.comparar)].slice(0, 2); location.hash = '#/comparar'; }
  else if (d.comp) { if (S.comp.includes(d.comp)) { if (S.comp.length > 1) S.comp = S.comp.filter(x => x !== d.comp); } else if (S.comp.length >= 3) return tostada('Quita uno antes: caben tres'); else S.comp.push(d.comp); pintar(true); }
  else if (d.pregunta) preguntar(d.pregunta);
  else if (d.claude) abrirClaude(d.claude);
  else if (d.code) { const w = window.open('https://claude.ai/code', '_blank'), ok = await copiar(`Trabaja en el repositorio quantlab-app siguiendo su CLAUDE.md. Prepara este cambio en una rama aparte, pruébalo, enséñame el resultado y espera mi sí para publicarlo.\n\nCambio: ${d.code}`); tostada(ok ? 'Copiado. Pégalo en Claude Code.' : 'No se ha podido copiar'); if (!w) location.href = 'https://claude.ai/code'; }
  else if (d.prop) { try { await pedir('propuestas', {id: +d.prop, estado: d.v}); } catch (x) { tostada(x.message); } pintar(true); }
  else if (d.hacer) HACER[d.hacer]();
  else if (d.quitar) { if (!confirm('¿Quitar este dispositivo? Tendrá que vincularse de nuevo.')) return; try { await pedir('desvincular', {id: +d.quitar}); } catch (x) { tostada(x.message); } pintar(true); }
  else if (d.sw) {
    const on = e.getAttribute('aria-checked') !== 'true', [t, id] = [d.sw.slice(0, 2), d.sw.slice(2)]; toque(); e.setAttribute('aria-checked', String(on));
    if (d.sw === 'ocultar') return pref({ocultar: on});
    if (t === 'e:' || t === 'c:') { const k = t === 'e:' ? 'estrategias_pausadas' : 'carteras_pausadas', s = new Set(ajustes[k]); on ? s.delete(id) : s.add(id); ajustar({[k]: [...s]}, on ? 'Reactivada. Se aplica en el próximo ciclo.' : 'En pausa. Se aplica en el próximo ciclo.'); } else ajustar({[d.sw]: on});
  }
});
document.addEventListener('submit', async ev => {
  ev.preventDefault(); const f = ev.target.id;
  if (f === 'fq') { const q = $('#q').value; $('#q').value = ''; $('#q').blur(); preguntar(q); }
  else if (f === 'fp') { try { await pedir('propuestas', {texto: $('#txt').value}); tostada('Propuesta guardada'); } catch (e) { return tostada(e.message); } pintar(true); }
  else if (f === 'fv') { try { clave = (await pedir('vincular', {codigo: $('#codigo').value, nombre: $('#nom').value})).token; localStorage.setItem('ql-clave', clave); navigator.storage?.persist?.(); location.hash = '#/inicio'; } catch (e) { $('#err').textContent = e.message; } }
});
let tb; document.addEventListener('input', ev => { if (ev.target.id !== 'buscar') return; S.q = ev.target.value; clearTimeout(tb); tb = setTimeout(async () => { await pintar(true); const b = $('#buscar'); if (b) { b.focus(); b.setSelectionRange(S.q.length, S.q.length); } }, 250); });
addEventListener('hashchange', () => pintar());
const ocupado = () => /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '') || ['informe', 'entrar', 'm', 'c', 'a', 'comparar'].includes(partes()[0]) || $('#cod')?.innerHTML || $('#dir')?.innerHTML || $('#txt')?.value || (partes()[0] === 'operaciones' && ['resultados', 'activa'].includes(S.op) && scrollY > 200) || (['agente', 'ficha', 'auditor'].includes(partes()[0]) && scrollY > 200);
setInterval(() => { if (document.visibilityState === 'visible' && !ocupado()) pintar(true); }, 60000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !ocupado()) pintar(true); });
addEventListener('online', () => pintar(true)); addEventListener('offline', () => pintar(true));
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
pref({}); pintar();
