// DOM CACHING + NAVIGATION
// ================================================
const DOM = {stdResult: null, stdExpr: null, sciResult: null, sciExpr: null};
function cacheDOM() {
  DOM.stdResult = document.getElementById('std-result'); DOM.stdExpr = document.getElementById('std-expr');
  DOM.sciResult = document.getElementById('sci-result'); DOM.sciExpr = document.getElementById('sci-expr');}
function show(id) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById(id).classList.add('active'); document.getElementById('nav-' + id).classList.add('active');
  if (id === 'graph') setTimeout(plotGraph, 100); if (id === 'currency') loadCurrencyRates();}

// STANDARD CALCULATOR
// ================================================
const S = { cur: '0', prev: null, op: null, wait: false, expr: '' };
const OPMAP = { '/': '÷', '*': '×', '-': '−', '+': '+' };
function stdA(type, val) {
  switch (type) {
    case 'num': S.cur = S.wait ? val : (S.cur === '0' ? val : S.cur + val); S.wait = false; break;
    case 'dot': if (S.wait) S.cur = '0.'; else if (!S.cur.includes('.')) S.cur += '.'; S.wait = false; break;
    case 'op':
      if (S.op && !S.wait) S.prev = String(doOp(+S.prev, +S.cur, S.op));
      else S.prev = S.cur;
      S.op = val; S.expr = S.cur + ' ' + OPMAP[val]; S.wait = true; break;
    case 'equal':
      if (S.op && S.prev !== null) {
        S.expr = S.prev + ' ' + OPMAP[S.op] + ' ' + S.cur + ' =';
        S.cur = String(rf(doOp(+S.prev, +S.cur, S.op)));
        S.prev = null; S.op = null; S.wait = true;}
      break;
    case 'clear': Object.assign(S, { cur: '0', prev: null, op: null, wait: false, expr: '' }); break;
    case 'del': if (!S.wait) S.cur = S.cur.length > 1 ? S.cur.slice(0, -1) : '0'; break;
    case 'sign': S.cur = String(-parseFloat(S.cur)); break;
    case 'percent': S.cur = String(parseFloat(S.cur) / 100); break;}
  DOM.stdResult.textContent = S.cur; DOM.stdExpr.textContent = S.expr;}
function doOp(a, b, op) {
  return op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : (b === 0 ? NaN : a / b);}
function rf(n) { return Math.round(n * 1e10) / 1e10; }

// SCIENTIFIC CALCULATOR
// ================================================
const SC = { cur: '0', prev: null, op: null, wait: false, expr: '', deg: false };
function sciUpdate() {
  DOM.sciResult.textContent = SC.cur; DOM.sciExpr.textContent = SC.expr;}
function sciMode(m) {
  SC.deg = m === 'deg'; document.getElementById('sci-deg').classList.toggle('active', SC.deg);
  document.getElementById('sci-rad').classList.toggle('active', !SC.deg);}
function toR(x){ return SC.deg ? x * Math.PI / 180 : x;} function fmR(x){ return SC.deg ? x * 180 / Math.PI : x;}
function fact(n) {
  n = Math.floor(n); if (n < 0) return NaN; if (n === 0) return 1;
   let r = 1; for (let i = 2; i <= n; i++) r *= i; return r;}
function sciA(type, val) {
  const c = parseFloat(SC.cur);
  switch (type) {
    case 'num': SC.cur = SC.wait ? val : (SC.cur === '0' ? val : SC.cur + val); SC.wait = false; break;
    case 'dot': if (SC.wait) SC.cur = '0.'; else if (!SC.cur.includes('.')) SC.cur += '.'; SC.wait = false; break;
    case 'paren': SC.cur = SC.cur === '0' ? val : SC.cur + val; break;
    case 'op':
      if (SC.op && !SC.wait) {
        const r = SC.op === 'pow' ? Math.pow(+SC.prev, c) : doOp(+SC.prev, c, SC.op);
        SC.prev = String(r); SC.cur = SC.prev;} else SC.prev = SC.cur;
      SC.op = val; SC.expr = SC.cur + ' ' + OPMAP[val]; SC.wait = true; break;
    case 'pow': SC.prev = SC.cur; SC.op = 'pow'; SC.expr = SC.cur + ' ^'; SC.wait = true; break;
    case 'equal':
      if (SC.op && SC.prev !== null) {
        const r2 = SC.op === 'pow' ? Math.pow(+SC.prev, c) : doOp(+SC.prev, c, SC.op);
        SC.expr = SC.prev + ' = ';
        SC.cur = String(rf(r2)); SC.prev = null; SC.op = null; SC.wait = true;}
      break;
    case 'clear': Object.assign(SC, { cur: '0', prev: null, op: null, wait: false, expr: '' }); break;
    case 'del': if (!SC.wait) SC.cur = SC.cur.length > 1 ? SC.cur.slice(0, -1) : '0'; break;
    case 'sign': SC.cur = String(-c); break;
    case 'percent': SC.cur = String(c / 100); break;
    case 'sin': SC.cur = String(rf(Math.sin(toR(c)))); SC.expr = `sin(${c})`; SC.wait = true; break;
    case 'cos': SC.cur = String(rf(Math.cos(toR(c)))); SC.expr = `cos(${c})`; SC.wait = true; break;
    case 'tan': SC.cur = String(rf(Math.tan(toR(c)))); SC.expr = `tan(${c})`; SC.wait = true; break;
    case 'asin': SC.cur = String(rf(fmR(Math.asin(c)))); SC.expr = `sin⁻¹(${c})`; SC.wait = true; break;
    case 'acos': SC.cur = String(rf(fmR(Math.acos(c)))); SC.expr = `cos⁻¹(${c})`; SC.wait = true; break;
    case 'atan': SC.cur = String(rf(fmR(Math.atan(c)))); SC.expr = `tan⁻¹(${c})`; SC.wait = true; break;
    case 'log': SC.cur = String(rf(Math.log10(c))); SC.expr = `log(${c})`; SC.wait = true; break;
    case 'ln': SC.cur = String(rf(Math.log(c))); SC.expr = `ln(${c})`; SC.wait = true; break;
    case 'exp': SC.cur = String(rf(Math.exp(c))); SC.expr = `e^(${c})`; SC.wait = true; break;
    case 'sqrt': SC.cur = String(rf(Math.sqrt(c))); SC.expr = `√(${c})`; SC.wait = true; break;
    case 'cbrt': SC.cur = String(rf(Math.cbrt(c))); SC.expr = `∛(${c})`; SC.wait = true; break;
    case 'sq': SC.cur = String(rf(Math.pow(c, 2))); SC.expr = `${c}²`; SC.wait = true; break;
    case 'inv': SC.cur = String(rf(1 / c)); SC.expr = `1/${c}`; SC.wait = true; break;
    case 'abs': SC.cur = String(rf(Math.abs(c))); SC.expr = `|${c}|`; SC.wait = true; break;
    case 'fact': SC.cur = String(fact(c)); SC.expr = `${c}!`; SC.wait = true; break;
    case 'pi': SC.cur = String(Math.PI); SC.wait = false; break;
    case 'e': SC.cur = String(Math.E); SC.wait = false; break;}
  sciUpdate();}

// GRAPHING CALCULATOR
// ================================================
let gRange = { xMin: -10, xMax: 10 };
function plotGraph() {
  const canvas = document.getElementById('graphCanvas'); const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height; const fnStr = document.getElementById('graph-fn').value;
  const { xMin, xMax } = gRange; const xSpan = xMax - xMin; const ySpan = xSpan * H / W;
  const yMin = -ySpan / 2, yMax = ySpan / 2; const toX = x => ((x - xMin) / xSpan) * W;
  const toY = y => H - ((y - yMin) / ySpan) * H;
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#09090d'; ctx.fillRect(0, 0, W, H);
  const gstep = Math.pow(10, Math.floor(Math.log10(xSpan / 5)));
  ctx.strokeStyle = '#1e1e30'; ctx.lineWidth = 1;
  for (let x = Math.ceil(xMin / gstep) * gstep; x <= xMax; x += gstep) {
    ctx.beginPath(); ctx.moveTo(toX(x), 0); ctx.lineTo(toX(x), H); ctx.stroke();}
  const ystep = Math.pow(10, Math.floor(Math.log10(ySpan / 5)));
  for (let y = Math.ceil(yMin / ystep) * ystep; y <= yMax; y += ystep) {
    ctx.beginPath(); ctx.moveTo(0, toY(y)); ctx.lineTo(W, toY(y)); ctx.stroke();}
  ctx.strokeStyle = '#3a3a56'; ctx.lineWidth = 1.5;
  const ax = toX(0), ay = toY(0);
  if (ax >= 0 && ax <= W) { ctx.beginPath(); ctx.moveTo(ax, 0); ctx.lineTo(ax, H); ctx.stroke(); }
  if (ay >= 0 && ay <= H) { ctx.beginPath(); ctx.moveTo(0, ay); ctx.lineTo(W, ay); ctx.stroke(); }
  ctx.fillStyle = '#4a4a6a'; ctx.font = '10px JetBrains Mono,monospace'; ctx.textAlign = 'center';
  for (let x = Math.ceil(xMin / gstep) * gstep; x <= xMax; x += gstep) {
    if (Math.abs(x) < gstep * 0.4) continue;
    ctx.fillText(x % 1 === 0 ? x : x.toFixed(1), toX(x), Math.min(Math.max(ay + 13, 12), H - 3));}
  ctx.textAlign = 'right';
  for (let y = Math.ceil(yMin / ystep) * ystep; y <= yMax; y += ystep) {
    if (Math.abs(y) < ystep * 0.4) continue;
    ctx.fillText(y % 1 === 0 ? y : y.toFixed(1), Math.min(Math.max(ax - 4, 30), W - 4), toY(y) + 4);}
  try {
    const fn = new Function('x', 'Math', `"use strict"; return (${fnStr});`);
    ctx.strokeStyle = '#5b9eff'; ctx.lineWidth = 2.5; ctx.beginPath();
    let started = false;
    for (let px = 0; px < W; px++) {
      const x = xMin + (px / W) * xSpan;
      let y; try { y = fn(x, Math); } catch (e) { started = false; continue; }
      if (!isFinite(y)) { started = false; continue; }
      const cy = toY(y);
      if (!started) { ctx.moveTo(px, cy); started = true; } else ctx.lineTo(px, cy);}
    ctx.stroke();} catch (e) {
    ctx.fillStyle = '#ff5555'; ctx.font = '13px Manrope,sans-serif';
    ctx.textAlign = 'center'; ctx.fillText('Error: ' + e.message, W / 2, H / 2);}
  document.getElementById('graph-range').textContent = `${xMin} to ${xMax}`;}
function graphZoom(f) {
  const cx = (gRange.xMin + gRange.xMax) / 2; const h = (gRange.xMax - gRange.xMin) / 2 * f;
  gRange = { xMin: cx - h, xMax: cx + h };
  plotGraph();}
function graphReset() { gRange = { xMin: -10, xMax: 10 }; plotGraph(); }

// PROGRAMMER CALCULATOR
// ================================================
let PV = 0n, PBase = 'DEC', POp = null, PPrev = null, PWait = false;
function progBase(b) {
  ['HEX', 'DEC', 'OCT', 'BIN'].forEach(x => document.getElementById('bt-' + x.toLowerCase())
  .classList.toggle('active', x === b)); PBase = b; buildProgKeypad(); progUpdate();}
function buildProgKeypad() {
  const kp = document.getElementById('prog-keypad'); kp.innerHTML = '';
  const rows = [
    [{ l: 'A', t: 'hex' }, { l: 'B', t: 'hex' }, { l: 'C', t: 'hex' }, { l: 'C', t: 'clr' }],
    [{ l: 'D', t: 'hex' }, { l: 'E', t: 'hex' }, { l: 'F', t: 'hex' }, { l: 'DEL', t: 'del' }],
    [{ l: 'AND', t: 'bit' }, { l: 'OR', t: 'bit' }, { l: 'XOR', t: 'bit' }, { l: 'NOT', t: 'not' }],
    [{ l: '<<', t: 'bit' }, { l: '>>', t: 'bit' }, { l: 'MOD', t: 'bit' }, { l: '÷', t: 'op' }],
    [{ l: '7', t: 'num' }, { l: '8', t: 'num' }, { l: '9', t: 'num' }, { l: '×', t: 'op' }],
    [{ l: '4', t: 'num' }, { l: '5', t: 'num' }, { l: '6', t: 'num' }, { l: '−', t: 'op' }],
    [{ l: '1', t: 'num' }, { l: '2', t: 'num' }, { l: '3', t: 'num' }, { l: '+', t: 'op' }],
    [{ l: '±', t: 'sign' }, { l: '0', t: 'num' }, { l: '.', t: 'dot' }, { l: '=', t: 'eq' }],];
  rows.flat().forEach(b => {
    const el = document.createElement('button');
    el.className = `btn${b.t === 'op' ? ' op' : ''}${b.t === 'eq' ? ' eq' : ''}${b.t === 'clr' ? ' clr' : ''}
    ${b.t === 'bit' || b.t === 'not' ? ' bit' : ''}${b.t === 'del' ? ' fn' : ''}`;
    el.textContent = b.l; el.style.fontSize = b.t === 'bit' ? '0.68rem' : '';
    const hexLetters = ['A', 'B', 'C', 'D', 'E', 'F'];
    const disabled = (hexLetters.includes(b.l) && PBase !== 'HEX') ||
      (['8', '9'].includes(b.l) && ['OCT', 'BIN'].includes(PBase)) ||
      (['2', '3', '4', '5', '6', '7'].includes(b.l) && PBase === 'BIN') || (b.t === 'dot');
    el.disabled = disabled; el.onclick = () => progAction(b.l, b.t); kp.appendChild(el);});}
const POPmap = { '÷': '/', '×': '*', '−': '-', '+': '+' };
function progAction(lbl, type) {
  if (type === 'clr') { PV = 0n; POp = null; PPrev = null; PWait = false; }
  else if (type === 'del') {
    const s = pStr(PV, PBase);
    PV=s.length<=1?0n:BigInt(parseInt((s[0] === '-' && s.length === 2 ? '-0' :s.slice(0, -1)),bRad(PBase)));}
  else if (type === 'not') { PV = ~PV & 0xFFFFFFFFn; } else if (type === 'sign') { PV = -PV; }
  else if (type === 'num' || type === 'hex') {
    if (PWait) { PV = 0n; PWait = false; }
    const s = (PV < 0n ? '-' : '') + (PV < 0n ? (-PV) : PV).toString(bRad(PBase)).toUpperCase() + lbl;
    try { PV = BigInt(parseInt(s, bRad(PBase))); } catch (e) { }}
  else if (type === 'op') {
    const op = POPmap[lbl] || lbl;
    if (POp && !PWait) PV = pOp(PPrev, PV, POp);
    PPrev = PV; POp = op; PWait = true;}
  else if (type === 'bit') {
    if (POp && !PWait) PV = pOp(PPrev, PV, POp);
    PPrev = PV; POp = lbl; PWait = true;}
  else if (type === 'eq') {
    if (POp && PPrev !== null) { PV = pOp(PPrev, PV, POp); PPrev = null; POp = null; PWait = true; }}
  progUpdate();}
function pOp(a, b, op) {
  try {
    if (op === '+') return a + b; if (op === '-') return a - b; if (op === '*') return a * b;
    if (op === '/') return b === 0n ? 0n : a / b; if (op === 'AND') return a & b; if(op === 'OR')return a | b;
    if (op === 'XOR') return a ^ b; if (op === 'MOD') return b === 0n ? 0n : a % b;
    if (op === '<<') return a << (b & 63n); if (op === '>>') return a >> (b & 63n);
  } catch (e) { } return 0n;}
function bRad(b) { return { HEX: 16, DEC: 10, OCT: 8, BIN: 2 }[b]; }
function pStr(v, b) {
  try { const n = v < 0n ? -v : v; return (v < 0n ? '-' : '') + n.toString(bRad(b)).toUpperCase(); }
  catch (e) { return '0'; }}
function progUpdate() {
  document.getElementById('prog-hex').textContent = pStr(PV, 'HEX') || '0';
  document.getElementById('prog-dec').textContent = pStr(PV, 'DEC') || '0';
  document.getElementById('prog-oct').textContent = pStr(PV, 'OCT') || '0';
  const bs = pStr(PV, 'BIN').replace('-', '');
  const pad = bs.padStart(Math.max(4, Math.ceil(bs.length / 4) * 4), '0');
  document.getElementById('prog-bin').textContent = (PV < 0n ? '-' : '') + pad.replace(/(.{4})/g, '$1 ')
  .trim() || '0';
  document.getElementById('prog-expr').textContent = POp ? pStr(PPrev, PBase) + ' ' + POp : '';}

// DATE CALCULATION
// ================================================
function dateTab(t) {
  document.getElementById('dt-diff').style.display = t === 'diff' ? '' : 'none';
  document.getElementById('dt-add').style.display = t === 'add' ? '' : 'none';
  ['diff', 'add'].forEach(x => document.getElementById('dt-tab-' + x).classList.toggle('active', x === t));
  document.getElementById('date-result').style.display = 'none';}
function calcDiff() {
  const d1 = new Date(document.getElementById('dt-s1').value);
  const d2 = new Date(document.getElementById('dt-e1').value);
  if (isNaN(d1) || isNaN(d2)) return;
  const ms = d2 - d1, sign = ms < 0 ? -1 : 1, abs = Math.abs(ms); const days = Math.floor(abs / 86400000);
  const weeks = Math.floor(days / 7); const months = Math.round(days / 30.44);
  let y = d2.getFullYear() - d1.getFullYear(), mo = d2.getMonth() - d1.getMonth(), day = d2.getDate() - d1.getDate();
  if (day < 0) { mo--; day += new Date(d2.getFullYear(), d2.getMonth(), 0).getDate(); }
  if (mo < 0) { y--; mo += 12; }
  const r = document.getElementById('date-result'); r.style.display = '';
  r.innerHTML = `<div class="big">${Math.abs(sign * days)}</div><div class="sub">
  ${sign < 0 ? 'days before' : 'days after'}</div><div class="breakdown"><span>${Math.abs(y)}y ${Math.abs(mo)}m 
  ${Math.abs(day)}d</span><span>${weeks} weeks</span><span>${months} months</span></div>`;}
function calcAdd() {
  const s = new Date(document.getElementById('dt-s2').value);
  if (isNaN(s)) return;
  const op = parseInt(document.getElementById('dt-op').value);
  const y = parseInt(document.getElementById('dt-y').value) || 0;
  const m = parseInt(document.getElementById('dt-m').value) || 0;
  const d = parseInt(document.getElementById('dt-d').value) || 0;
  const res = new Date(s);
  res.setFullYear(res.getFullYear() + op * y); res.setMonth(res.getMonth() + op * m);
  res.setDate(res.getDate() + op * d);
  const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const r = document.getElementById('date-result');
  r.style.display = '';
  r.innerHTML = `<div class="big" style="font-size:1.3rem;">${res.toLocaleDateString('en-US', opts)}
  </div><div class="sub" style="margin-top:8px;">${op > 0 ? '+' : '-'}${y}y ${m}m ${d}d from 
  ${s.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>`;}

// CONVERTERS
// ================================================
const CONVDEFS = {
  volume: { units: { 'Liter (L)': 1, 'Milliliter (mL)': 0.001, 'Cubic meter (m³)': 1000, 'Cubic centimeter (cm³)': 0.001,
    'US Gallon': 3.78541, 'UK Gallon': 4.54609, 'US Quart': 0.946353, 'US Pint': 0.473176, 'US Cup': 0.236588,
    'US Fluid oz': 0.0295735, 'Tablespoon': 0.0147868, 'Teaspoon': 0.00492892, 'Cubic inch': 0.0163871,
    'Cubic foot': 28.3168, 'Cubic yard': 764.555 }, fn: (v, f, t, u) => v * u[t] / u[f] },
  length: { units: { 'Meter (m)': 1, 'Kilometer (km)': 1000, 'Centimeter (cm)': 0.01, 'Millimeter (mm)': 0.001,
    'Micrometer (μm)': 1e-6, 'Nanometer (nm)': 1e-9, 'Mile (mi)': 1609.344, 'Yard (yd)': 0.9144, 'Foot (ft)': 0.3048,
    'Inch (in)': 0.0254, 'Light year': 9.461e15, 'Astronomical unit': 1.496e11, 'Parsec': 3.086e16, 'Nautical mile': 1852,
    'Fathom': 1.8288 }, fn: (v, f, t, u) => v * u[t] / u[f] },
  weight: { units: { 'Kilogram (kg)': 1, 'Gram (g)': 0.001, 'Milligram (mg)': 1e-6, 'Metric ton (t)': 1000,
    'Pound (lb)': 0.453592, 'Ounce (oz)': 0.0283495, 'Stone (st)': 6.35029, 'US ton': 907.185, 'UK ton': 1016.05,
    'Microgram (μg)': 1e-9, 'Carat (ct)': 0.0002, 'Troy ounce': 0.0311035, 'Grain': 6.48e-5 },
    fn: (v, f, t, u) => v * u[t] / u[f] },
  temp: { units: ['Celsius (°C)', 'Fahrenheit (°F)', 'Kelvin (K)', 'Rankine (°R)', 'Delisle (°De)', 'Newton (°N)',
    'Réaumur (°Ré)', 'Rømer (°Rø)'], fn: convertTemp },
  energy: { units: { 'Joule (J)': 1, 'Kilojoule (kJ)': 1000, 'Megajoule (MJ)': 1e6, 'Calorie (cal)': 4.184,
    'Kilocalorie (kcal)': 4184, 'Watt-hour (Wh)': 3600, 'Kilowatt-hour (kWh)': 3.6e6, 'Electron volt (eV)': 1.60218e-19,
    'BTU': 1055.06, 'Foot-pound (ft·lb)': 1.35582, 'Erg': 1e-7, 'Therm': 1.05506e8 },
    fn: (v, f, t, u) => v * u[t] / u[f] },
  area: { units: { 'Square meter (m²)': 1, 'Square kilometer (km²)': 1e6, 'Square centimeter (cm²)': 1e-4,
    'Square millimeter (mm²)': 1e-6, 'Hectare (ha)': 10000, 'Acre (ac)': 4046.86, 'Square mile (mi²)': 2.589988e6,
    'Square yard (yd²)': 0.836127, 'Square foot (ft²)': 0.0929, 'Square inch (in²)': 6.4516e-4, 'Square rod': 25.2929,
    'Square furlong': 40468.6 }, fn: (v, f, t, u) => v * u[t] / u[f] },
  speed: { units: { 'Meter/second (m/s)': 1, 'Kilometer/hour (km/h)': 1 / 3.6, 'Mile/hour (mph)': 0.44704,
    'Foot/second (ft/s)': 0.3048, 'Knot (kn)': 0.514444, 'Mach (at sea level)': 340.3, 'Speed of light (c)': 2.998e8,
    'Kilometer/second': 1000, 'Mile/second': 1609.344 }, fn: (v, f, t, u) => v * u[t] / u[f] },
  time: { units: { 'Second (s)': 1, 'Millisecond (ms)': 0.001, 'Microsecond (μs)': 1e-6, 'Nanosecond (ns)': 1e-9,
    'Minute (min)': 60, 'Hour (h)': 3600, 'Day (d)': 86400, 'Week (wk)': 604800, 'Month (avg)': 2629800,
    'Year (yr)': 31557600, 'Decade': 3.15576e8, 'Century': 3.15576e9, 'Millennium': 3.15576e12 },
    fn: (v, f, t, u) => v * u[t] / u[f] },
  power: { units: { 'Watt (W)': 1, 'Kilowatt (kW)': 1000, 'Megawatt (MW)': 1e6, 'Gigawatt (GW)': 1e9,
    'Horsepower (hp)': 745.7, 'Metric horsepower': 735.499, 'BTU/hour': 0.293071, 'Foot-pound/second': 1.35582,
    'Calorie/second': 4.184, 'Erg/second': 1e-7 }, fn: (v, f, t, u) => v * u[t] / u[f] },
  data: { units: { 'Bit (b)': 1, 'Byte (B)': 8, 'Kilobit (Kb)': 1e3, 'Kilobyte (KB)': 8e3, 'Megabit (Mb)': 1e6,
    'Megabyte (MB)': 8e6, 'Gigabit (Gb)': 1e9, 'Gigabyte (GB)': 8e9, 'Terabit (Tb)': 1e12, 'Terabyte (TB)': 8e12,
    'Petabyte (PB)': 8e15, 'Kibibyte (KiB)': 8192, 'Mebibyte (MiB)': 8388608, 'Gibibyte (GiB)': 8589934592,
    'Tebibyte (TiB)': 8796093022208 }, fn: (v, f, t, u) => v * u[t] / u[f] },
  pressure: { units: { 'Pascal (Pa)': 1, 'Kilopascal (kPa)': 1000, 'Megapascal (MPa)': 1e6, 'Bar': 100000,
    'Millibar (mbar)': 100, 'PSI (lb/in²)': 6894.757, 'Atmosphere (atm)': 101325, 'Torr (mmHg)': 133.322,
    'Inch Hg (inHg)': 3386.389, 'Inch H₂O': 249.089, 'Foot H₂O': 2989.07, 'Dyne/cm²': 0.1 },
    fn: (v, f, t, u) => v * u[t] / u[f] },
  angle: { units: { 'Degree (°)': 1, 'Radian (rad)': 180 / Math.PI, 'Gradian (grad)': 0.9, 'Arcminute (′)': 1 / 60,
    'Arcsecond (″)': 1 / 3600, 'Turn / Revolution': 360, 'Milliradian (mrad)': 180 / Math.PI / 1000,
    'Binary degree': 360 / 256 }, fn: (v, f, t, u) => v * u[t] / u[f] }};
function convertTemp(v, from, to) {
  let c;
  if (from === 'Celsius (°C)') c = v; else if (from === 'Fahrenheit (°F)') c = (v - 32) * 5 / 9;
  else if (from === 'Kelvin (K)') c = v - 273.15; else if (from === 'Rankine (°R)') c = (v - 491.67) * 5 / 9;
  else if (from === 'Delisle (°De)') c = 100 - v * 2 / 3; else if (from === 'Newton (°N)') c = v * 100 / 33;
  else if (from === "Réaumur (°Ré)") c = v * 5 / 4; else if (from === "Rømer (°Rø)") c = (v - 7.5) * 40 / 21;

  if (to === 'Celsius (°C)') return c; if (to === 'Fahrenheit (°F)') return c * 9 / 5 + 32;
  if (to === 'Kelvin (K)') return c + 273.15; if (to === 'Rankine (°R)') return (c + 273.15) * 9 / 5;
  if (to === 'Delisle (°De)') return (100 - c) * 3 / 2; if (to === 'Newton (°N)') return c * 33 / 100;
  if (to === "Réaumur (°Ré)") return c * 4 / 5; if (to === "Rømer (°Rø)") return c * 21 / 40 + 7.5;}
function fmtNum(n) {
  if (!isFinite(n)) return 'Error'; if (Math.abs(n) >= 1e13 || (Math.abs(n) < 1e-7 && n !== 0))
  return n.toExponential(6); return parseFloat(n.toPrecision(10)).toString();}
function buildConverter(id) {
  const def = CONVDEFS[id]; const container = document.getElementById('cv-' + id);
  const keys = Array.isArray(def.units) ? def.units : Object.keys(def.units);
  const opts = keys.map(k => `<option value="${k}">${k}</option>`).join('');
  container.innerHTML = `
    <div class="conv-card">
      <div class="conv-row">
        <div class="cfield"><label>From</label><select id="${id}-from" onchange="doConv('${id}')">${opts}</select></div>
        <button class="swap-btn" onclick="swapConv('${id}')" title="Swap">⇄</button>
        <div class="cfield"><label>To</label><select id="${id}-to" onchange="doConv('${id}')">${opts}</select></div>
      </div>
      <div class="cfield" style="margin-top:4px;"><label>Value</label><input type="number" id="${id}-val" value="1"
        oninput="doConv('${id}')"></div>
      <div class="conv-result"><div class="rval" id="${id}-rv">—</div><div class="rlabel" id="${id}-rl"></div></div>
    </div>`;
  const toEl = document.getElementById(id + '-to'); if (toEl && toEl.options.length > 1) toEl.selectedIndex = 1;
  doConv(id);}
function doConv(id) {
  const def = CONVDEFS[id]; const from = document.getElementById(id + '-from').value;
  const to = document.getElementById(id + '-to').value; const val = parseFloat(document
    .getElementById(id + '-val').value);
  if (isNaN(val)) { document.getElementById(id + '-rv').textContent = '—'; return; }
  const units = Array.isArray(def.units) ? null : def.units; const result = def.fn(val, from, to, units);
  document.getElementById(id + '-rv').textContent = fmtNum(result);
  document.getElementById(id + '-rl').textContent = `${val} ${from.split(' ')[0]} = ${fmtNum(result)}
  ${to.split(' ')[0]}`;}
function swapConv(id) {
  const f = document.getElementById(id + '-from'), t = document.getElementById(id + '-to');
  [f.value, t.value] = [t.value, f.value]; doConv(id);}

// REAL CURRENCY CONVERTER (Free API - No Key)
// ================================================
let currencyRates = {};
async function loadCurrencyRates() {
  const container = document.getElementById('cv-currency');
  container.innerHTML = `<p style="text-align:center; color:var(--muted);">Loading real-time rates...</p>`;
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD'); if (!res.ok) throw new Error();
    const data = await res.json(); currencyRates = data.rates; buildRealCurrencyConverter();
  } catch (e) {
    container.innerHTML = `<div class="conv-card" style="text-align:center;color:#ff5555;">
    Failed to load live rates.<br>Check internet connection.</div>`;}}
function buildRealCurrencyConverter() {
  const container = document.getElementById('cv-currency'); const currencies = Object.keys(currencyRates).sort();
  const opts = currencies.map(c => `<option value="${c}">${c}</option>`).join('');
  container.innerHTML = `
    <div class="conv-card">
      <div class="conv-row">
        <div class="cfield"><label>From</label><select id="currency-from" onchange="doRealConv()">${opts}</select></div>
        <button class="swap-btn" onclick="swapRealConv()" title="Swap">⇄</button>
        <div class="cfield"><label>To</label><select id="currency-to" onchange="doRealConv()">${opts}</select></div>
      </div>
      <div class="cfield" style="margin-top:4px;"><label>Value</label><input type="number" id="currency-val" value="1"
      oninput="doRealConv()"></div>
      <div class="conv-result"><div class="rval" id="currency-rv">—</div><div class="rlabel" id="currency-rl">
      </div></div></div>`;
  document.getElementById('currency-from').value = 'USD'; document.getElementById('currency-to').value = 'PKR';
  doRealConv();}
function doRealConv() {
  const from = document.getElementById('currency-from').value; const to = document.getElementById('currency-to').value;
  const val = parseFloat(document.getElementById('currency-val').value) || 0;
  if (!currencyRates[from] || !currencyRates[to]) return;
  const result = val * (currencyRates[to] / currencyRates[from]);
  document.getElementById('currency-rv').textContent = result.toFixed(4);
  document.getElementById('currency-rl').textContent = `${val} ${from} = ${result.toFixed(4)} ${to}`;}
function swapRealConv() {
  const f = document.getElementById('currency-from'); const t = document.getElementById('currency-to');
  [f.value, t.value] = [t.value, f.value]; doRealConv();}

// INITIALIZATION
// ================================================
document.addEventListener('DOMContentLoaded', () => {
  cacheDOM();
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  document.getElementById('dt-s1').value = yesterday; document.getElementById('dt-e1').value = today;
  document.getElementById('dt-s2').value = today;
  buildProgKeypad(); Object.keys(CONVDEFS).forEach(buildConverter); loadCurrencyRates();

  // Keyboard Support
  document.addEventListener('keydown', e => {
    const active = document.querySelector('.section.active')?.id;
    if (active === 'std') {
      if ('0123456789'.includes(e.key)) return stdA('num', e.key);
      if (e.key === '.') return stdA('dot'); if (e.key === '+') return stdA('op', '+');
      if (e.key === '-') return stdA('op', '-'); if (e.key === '*') return stdA('op', '*');
      if (e.key === '/') { e.preventDefault(); return stdA('op', '/'); }
      if (e.key === 'Enter' || e.key === '=') return stdA('equal');
      if (e.key === 'Backspace') return stdA('del'); if (e.key === 'Escape') return stdA('clear');
    }
    if (active === 'graph' && e.key === 'Enter') plotGraph();
  });
});