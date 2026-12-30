'use strict';
// Asistente de consulta. NO es un modelo de lenguaje: reconoce preguntas y responde con los datos del sistema. No puede cambiar ni operar nada.
const Asistente = (() => {
  const lim = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const E = n => nf(2).format(n) + ' $';
  const ALIAS = {bitcoin: 'BTC-USD', btc: 'BTC-USD', ethereum: 'ETH-USD', ether: 'ETH-USD', solana: 'SOL-USD', oro: 'GC=F', plata: 'SI=F', petroleo: 'CL=F', ibex: '^IBEX', 'sp500': '^GSPC', 's&p': '^GSPC', nasdaq: '^IXIC', dolar: 'EURUSD=X', euro: 'EURUSD=X', google: 'GOOGL', facebook: 'META', vix: '^VIX', gas: 'NG=F', cobre: 'HG=F'};
  async function activoDe(q) {
    const m = await pedir('mercados'), w = lim(q), pal = new Set(w.split(/[^a-z0-9&^=.-]+/)), hay = s => m.activos.find(a => a.simbolo === s);
    for (const [k, s] of Object.entries(ALIAS)) if (pal.has(k) && hay(s)) return hay(s);
    return m.activos.find(a => w.includes(lim(a.nombre)) || pal.has(lim(a.simbolo)));
  }
  const R = {
    async estado() { const {salud: s} = await pedir('inicio'), mal = s.comprobaciones.filter(c => c.nivel !== 'OK'); return `${{OK: 'Todo funciona.', AVISO: 'Funciona, con avisos.', PROBLEMA: 'Hay un problema.'}[s.nivel]} El último ciclo fue ${hace(s.ultimo_ciclo)}.\n${mal.map(c => '• ' + c.texto).join('\n')}`; },
    async hoy() {
      const [e, o] = await Promise.all([pedir('equipo'), pedir('operaciones')]), d0 = new Date(); d0.setHours(0, 0, 0, 0);
      const h = o.historial.filter(x => x.ts >= +d0 && x.mercado === 'cripto'), c = h.filter(x => x.pnl != null), t = c.reduce((s, x) => s + x.pnl, 0), g = e.inicio ? e.agentes.filter(a => Math.abs(a.hoy) >= .005).sort((a, b) => b.hoy - a.hoy) : [], u = e.calendario?.at(-1), k = u && u.d === new Date().toLocaleDateString('sv') ? u.g + u.p : 0;
      return (e.inicio ? `Tus diez agentes: ${usdS(e.hoy)} hoy, con ${k} ${k === 1 ? 'operación cerrada' : 'operaciones cerradas'}${k ? ` (${u.g} ganadas)` : ''}. Valen ${E(e.valor)} de 100.000.\n${g.map(a => `• ${a.nombre}: ${usdS(a.hoy)}`).join('\n')}\n\n` : 'El equipo de agentes aún no ha empezado.\n\n') + (c.length ? `Aparte, meme coins: ${usdS(t)} en ${c.length} ${c.length === 1 ? 'venta' : 'ventas'}.\n` : 'Aparte, ninguna venta de meme coins.\n') + 'Todo es dinero ficticio.';
    },
    async mejor() {
      const [q, o] = await Promise.all([R.equipo(), pedir('operaciones')]), e = [...o.estrategias].sort((a, b) => b.patrimonio.adverso - a.patrimonio.adverso), k = e.find(x => x.control);
      return `${q}\n\nAparte, las estrategias de meme coins, desde 25 $ y con los costes del peor caso:\n${e.map((x, i) => `${i + 1}. ${x.nombre}: ${E(x.patrimonio.adverso)}, ${x.operaciones} operaciones${x.estado !== 'activa' ? ` (${x.estado})` : ''}`).join('\n')}${k ? `\n\nLa compra al azar va por ${E(k.patrimonio.adverso)}. Superarla es el mínimo para que una regla sirva de algo.` : ''}`;
    },
    async equipo() {
      const d = await pedir('equipo'); if (!d.inicio) return 'El equipo de agentes aún no ha empezado a trabajar.';
      return `El equipo vale ${E(d.valor)} de 100.000 ficticios (${pct(d.rent)}); hoy, ${usdS(d.hoy)}.\n\nClasificación${d.provisional ? ' provisional' : ''}:\n${d.agentes.map(a => `${a.puesto ? a.puesto + '.' : '•'} ${a.nombre}: ${a.puesto ? `${pct(a.rent)}, ${a.abiertas} abiertas` : 'aún no ha operado'}${a.estado === 'trabajando' ? '' : ` (${a.estado})`}`).join('\n')}\n\nAuditor: ${d.auditor.revisadas} operaciones revisadas y ${d.auditor.incidencias} incidencias en siete días.${d.provisional ? `\n\nEs pronto para fiarse: faltan ${d.falta.dias} días de datos.` : ''}`;
    },
    async riesgo() {
      const [q, o] = await Promise.all([pedir('equipo'), pedir('operaciones')]), c = o.abiertas.filter(x => x.mercado === 'cripto'), par = o.estrategias.filter(e => e.estado === 'detenida'), ab = q.inicio ? q.abiertas : [], r = ab.reduce((s, x) => s + riesgoDe(x), 0);
      return `Dinero real en riesgo: 0 $. Es una simulación.\n\nEn dinero ficticio, si todo cayera hasta su límite de pérdida:\n• Tus diez agentes: ${E(r)} en ${ab.length} operaciones abiertas${q.inicio ? `, un ${nf(1).format(r / q.valor * 100)} % de lo que valen` : ''}\n• Meme coins: ${E(c.reduce((t, x) => t + (x.riesgo || 0), 0))} en ${c.length} posiciones${par.length ? `\n\nDetenidas por su límite de pérdidas: ${par.map(e => e.nombre).join(', ')}.` : ''}\n\nUna caída brusca puede saltarse el límite y perder más.`;
    },
    async controles() {
      const d = await pedir('controles'), mal = d.lista.filter(c => c.nivel !== 'OK'), rep = d.historia.filter(x => x.tipo === 'reparado').slice(0, 3); if (!d.t) return 'Los controles automáticos aún no han hecho su primera pasada.';
      return `${d.lista.length - mal.length} de ${d.lista.length} controles bien. Última pasada, ${hace(d.t)}.${mal.length ? `\n\nPor mirar:\n${mal.map(c => '• ' + c.texto).join('\n')}` : ''}${rep.length ? `\n\nArreglado solo:\n${rep.map(x => `• ${x.texto} (${hace(x.t)})`).join('\n')}` : ''}`;
    },
    async mercados() {
      const d = await pedir('inicio'); return `${d.abiertos} de ${d.vigilados} mercados abiertos.\n\nReferencias:\n${d.clave.map(a => `• ${a.nombre}: ${num(a.precio)} (${pct(a.cambio)})`).join('\n')}\n\nLo que más se sale de lo normal:\n${d.movimientos.slice(0, 5).map(a => `• ${a.nombre}: ${pct(a.cambio)}${a.z != null ? `, ${num(Math.abs(a.z))} veces su día normal` : ''}`).join('\n')}`;
    },
    async informe() {
      const x = (await pedir('informes')).find(y => y.id.startsWith('semanal')); if (!x) return 'Todavía no hay ningún informe semanal. Sale los viernes a las 20:30.';
      const { datos } = await pedir('informe/' + x.id); return `Informe semanal del ${dia(x.fecha)}:\n${datos.resumen.map(y => `• ${y}`).join('\n')}\n\nEl completo está en Inicio, apartado Informes.`;
    },
    async horarios() {
      const d = await pedir('horarios'), x = d.dias.map(y => ({...y, mercados: y.mercados.filter(m => m.opera || m.id === 'madrid')})).filter(y => y.mercados.length).slice(0, 5);
      return `${d.mercados.filter(m => m.estado && (m.opera || m.id === 'madrid')).map(m => `• ${m.nombre}: ${m.estado.abierto ? 'abierto' : 'cerrado'}${m.estado.motivo && !m.estado.abierto && m.estado.motivo !== 'Fuera de horario' ? ` (${m.estado.motivo})` : ''}, ${cuando(m.estado)}`).join('\n')}\n• Criptos: abiertas siempre\n\nPróximos festivos:\n${x.map(y => `• ${semana(diaFestivo(y.fecha))}: ${y.mercados.map(m => m.nombre.replace('Bolsa de ', '') + (m.cierra ? ` cierra a las ${soloH(m.cierra)}` : ' no abre')).join(', ')}`).join('\n')}`;
    },
    async alertas() { const d = await pedir('avisos'), e = d.eventos.filter(x => ['critica', 'alta', 'media'].includes(x.prioridad)).slice(0, 6); return e.length ? `Lo último detectado:\n${e.map(x => `• ${x.titulo} (${hace(x.ts)})`).join('\n')}\n\nQue algo sea raro no significa que sea una oportunidad.` : 'No hay nada fuera de lo normal.'; },
    async barata() { const a = await pedir('analisis'), v = a.valoraciones.filter(x => x.estado === 'posible infravalorada'); return `${v.length ? `Según sus cuentas oficiales, por debajo del valor calculado:\n${v.map(x => `• ${x.nombre}: ${pct(x.margen, 0)} frente al escenario neutral`).join('\n')}` : 'Ninguna empresa sale barata con el cálculo actual.'}\n\nEs una estimación muy sensible al crecimiento que se suponga. No es una recomendación.`; },
    async lab() { const a = await pedir('analisis'); return a.laboratorio.map(l => `${l.nombre}: ${l.veredicto}. Rentabilidad/riesgo ${nf(2).format(l.sharpe_fuera)}, frente a ${nf(2).format(l.sharpe_comprar_mantener)} de comprar y no tocar.`).join('\n\n') + '\n\nMedido sobre 10 años de datos que la regla no había visto.'; },
    async activo(a) {
      const d = await pedir('mercado/' + encodeURIComponent(a.simbolo)), c = d.precio / d.anterior - 1, l = [];
      if (d.media200) l.push(`Está ${d.precio > d.media200 ? 'por encima' : 'por debajo'} de su media de 200 días (${num(d.media200)}): a largo plazo ${d.precio > d.media200 ? 'sube' : 'baja'}.`);
      if (d.rsi != null) l.push(`RSI ${num(d.rsi)}: ${d.rsi > 70 ? 'ha subido mucho en poco tiempo' : d.rsi < 30 ? 'ha caído mucho en poco tiempo' : 'zona normal'}.`);
      if (d.volatilidad) l.push(`Volatilidad anual del ${nf(0).format(d.volatilidad * 100)} %.`);
      const n = Ind.niveles(d.barras, d.precio); if (n.soporte) l.push(`Soporte cercano: ${num(n.soporte.p)}.`); if (n.resistencia) l.push(`Resistencia cercana: ${num(n.resistencia.p)}.`);
      if (d.senales) { const s = Object.values(d.senales).filter(Boolean).length; l.push(`${s} de las 3 estrategias estarían dentro.`); }
      if (d.valoracion) l.push(`Valoración: ${d.valoracion.estado}; ${d.valoracion.motivo}.`);
      return `${d.nombre}: ${num(d.precio)} (${pct(c)} hoy).\n${l.map(x => '• ' + x).join('\n')}\n\nLa causa del movimiento no la investigo yo: pregúntasela a Claude.`;
    }
  };
  const REGLAS = [[/\bcontrol|segurid|reparad/, 'controles'], [/equipo|agente|auditor|clasifica|ranking/, 'equipo'], [/informe|resumen (semanal|de la semana)/, 'informe'], [/festiv|horari|abiert|cerrad|a que hora|cuando (abre|cierra)|calendario|navidad/, 'horarios'], [/riesgo|perder|expos|peligro/, 'riesgo'], [/(gan|perd|hecho|opera|compr|vend).*\bhoy|\bhoy.*(gan|perd|hecho|opera)/, 'hoy'], [/mejor|peor|estrateg|cartera|rentab|ganando|resultado|meme/, 'mejor'], [/funciona|estado|salud|sistema|parado|error|fallo/, 'estado'],
    [/barat|infraval|cara|valorac|empresa/, 'barata'], [/laborat|prueba|10 anos|backtest|valid/, 'lab'], [/alert|aviso|raro|anomal|noticia/, 'alertas'], [/mercado|bolsa|mueve|sube|baja|pasa/, 'mercados'], [/hoy/, 'hoy']];
  return {
    SUGERENCIAS: ['¿Funciona todo?', '¿Cómo va el equipo?', '¿He ganado algo hoy?', '¿Quién va mejor?', '¿Qué riesgo tengo?', '¿Han fallado los controles?', '¿Qué pasa en los mercados?', '¿Cuándo abre la bolsa?', '¿Hay algo raro?', '¿Qué empresas salen baratas?', 'Explícame Bitcoin'],
    async responder(q) {
      const hor = /informe|resumen (semanal|de la semana)|festiv|horari|a que hora|cuando (abre|cierra)/.test(lim(q)), a = !hor && await activoDe(q); if (a) return R.activo(a);
      const r = REGLAS.find(([x]) => x.test(lim(q))); if (r) return R[r[1]]();
      return 'Esa pregunta no la sé responder con reglas. Prueba con una de las sugerencias, con el nombre de un activo, o pregúntasela a Claude con el botón de abajo: le paso los datos.';
    },
    /** Texto con los datos del sistema para abrir Claude. Solo sale del móvil si el usuario lo pulsa. */
    async contexto(q) {
      const [e, m, r, s] = await Promise.all([R.estado(), R.mejor(), R.riesgo(), R.mercados()]); const a = q && await activoDe(q);
      return `Eres mi analista. Uso Thor, un simulador con dinero ficticio. No opera con dinero real. Datos de ahora mismo:\n\n${e}\n\n${m}\n\n${r}\n\n${s}${a ? '\n\n' + await R.activo(a) : ''}\n\nBusca en internet si hace falta, cita las fuentes y separa hechos de opiniones. Explícalo en español sencillo.\n\nMi pregunta: ${q || 'Hazme un resumen y dime en qué debería fijarme.'}`;
    }
  };
})();
