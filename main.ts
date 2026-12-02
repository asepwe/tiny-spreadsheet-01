import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Values: number | string | boolean | null (blank) | {e: code} (error).
const E = (c) => ({ e: c });
const EV = E('#VALUE!'), ED = E('#DIV/0!'), EN = E('#NUM!'), ER = E('#REF!'), EA = E('#N/A'), EM = E('#NAME?'), EC = E('#CIRC!');
const isE = (v) => v !== null && typeof v === 'object';

// ---------------------------------------------------------------- parser
let s = '', i = 0, n = 0;
function skip() { while (i < n && s[i] <= ' ') i++; }
function parse(f) { s = f; i = 0; n = f.length; return cmp(); }
function cmp() {
  let l = cat();
  for (;;) {
    skip();
    let op = null;
    for (const o of ['<>', '<=', '>=', '=', '<', '>']) if (s.startsWith(o, i)) { op = o; break; }
    if (!op) return l;
    i += op.length;
    l = ['o', op, l, cat()];
  }
}
function cat() {
  let l = add();
  for (;;) { skip(); if (s[i] !== '&') return l; i++; l = ['o', '&', l, add()]; }
}
function add() {
  let l = mul();
  for (;;) { skip(); const c = s[i]; if (c !== '+' && c !== '-') return l; i++; l = ['o', c, l, mul()]; }
}
function mul() {
  let l = pow();
  for (;;) { skip(); const c = s[i]; if (c !== '*' && c !== '/') return l; i++; l = ['o', c, l, pow()]; }
}
function pow() {
  let l = pct();
  for (;;) { skip(); if (s[i] !== '^') return l; i++; l = ['o', '^', l, pct()]; }
}
function pct() {
  let v = sgn();
  for (;;) { skip(); if (s[i] !== '%') return v; i++; v = ['%', v]; }
}
function sgn() {
  skip();
  if (s[i] === '-') { i++; return ['-', sgn()]; }
  if (s[i] === '+') { i++; return ['+', sgn()]; }
  return prim();
}
const REF_RE = /^\$?([A-Z])\$?([1-9]\d{0,2})$/;
const WORD_RE = /^\$?[A-Za-z][A-Za-z0-9$]*/;
function prim() {
  skip();
  const ch = s[i];
  if (ch === '(') { i++; const e = cmp(); skip(); i++; return e; }
  if (ch === '"') {
    i++;
    let t = '';
    while (i < n) {
      if (s[i] === '"') { if (s[i + 1] === '"') { t += '"'; i += 2; } else { i++; break; } }
      else t += s[i++];
    }
    return ['s', t];
  }
  if (ch >= '0' && ch <= '9') {
    const m = /^\d+(\.\d+)?/.exec(s.slice(i));
    i += m[0].length;
    return ['n', Number(m[0])];
  }
  const m = WORD_RE.exec(s.slice(i));
  if (!m) { i++; return ['e']; }
  const w = m[0];
  i += w.length;
  skip();
  if (s[i] === '(') {
    i++;
    const args = [];
    skip();
    if (s[i] === ')') i++;
    else for (;;) { args.push(cmp()); skip(); if (s[i] === ',') { i++; continue; } i++; break; }
    return ['c', w.replace(/[^A-Za-z]/g, '').toUpperCase(), args];
  }
  const rm = REF_RE.exec(w);
  if (rm) {
    const c = rm[1].charCodeAt(0) - 64, r = +rm[2];
    skip();
    if (s[i] === ':') {
      i++; skip();
      const m2 = WORD_RE.exec(s.slice(i));
      if (m2) {
        i += m2[0].length;
        const rm2 = REF_RE.exec(m2[0]);
        if (rm2) {
          const c2 = rm2[1].charCodeAt(0) - 64, r2 = +rm2[2];
          return ['g', Math.min(c, c2), Math.min(r, r2), Math.max(c, c2), Math.max(r, r2)];
        }
      }
      return ['e'];
    }
    return ['r', c, r];
  }
  if (/^true$/i.test(w)) return ['b', true];
  if (/^false$/i.test(w)) return ['b', false];
  return ['e'];
}

// ---------------------------------------------------------------- coercion
function toNum(v) {
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (v === null) return 0;
  if (isE(v)) return v;
  const m = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)(\s*%)?$/.exec(v.trim());
  if (!m) return EV;
  const x = Number(m[1]);
  return m[2] ? x / 100 : x;
}
function toText(v) {
  if (typeof v === 'string') return v;
  if (v === null) return '';
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  return v === 0 ? '0' : String(Number(v.toPrecision(15)));
}
function toBool(v) {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  if (v === null) return false;
  if (/^true$/i.test(v)) return true;
  if (/^false$/i.test(v)) return false;
  return EV;
}
function toInt(v) {
  const x = toNum(v);
  return isE(x) ? x : Math.trunc(x);
}
function cmpVals(a, b) {
  if (a === null && b === null) return 0;
  if (a === null) a = typeof b === 'number' ? 0 : typeof b === 'string' ? '' : false;
  if (b === null) b = typeof a === 'number' ? 0 : typeof a === 'string' ? '' : false;
  const ra = typeof a === 'number' ? 0 : typeof a === 'string' ? 1 : 2;
  const rb = typeof b === 'number' ? 0 : typeof b === 'string' ? 1 : 2;
  if (ra !== rb) return ra < rb ? -1 : 1;
  if (typeof a === 'number') return a < b ? -1 : a > b ? 1 : 0;
  if (typeof a === 'string') {
    const x = a.toLowerCase(), y = b.toLowerCase();
    return x < y ? -1 : x > y ? 1 : 0;
  }
  return a === b ? 0 : a ? 1 : -1;
}

// ---------------------------------------------------------------- dates
function daysFromCivil(y, m, d) {
  y -= m <= 2 ? 1 : 0;
  const era = Math.floor(y / 400), yoe = y - era * 400;
  const mp = m > 2 ? m - 3 : m + 9;
  const doy = Math.floor((153 * mp + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}
function civilFromSerial(serial) {
  const z = serial - 25569 + 719468;
  const era = Math.floor(z / 146097), doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  let y = yoe + era * 400;
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp + (mp < 10 ? 3 : -9);
  y += m <= 2 ? 1 : 0;
  return [y, m, d];
}

// ---------------------------------------------------------------- evaluation
let cells, memo, cyc;
function getVal(c, r) {
  const key = r * 32 + c;
  const cell = cells.get(key);
  if (!cell) return null;
  if (!cell.ast) return cell.val;
  if (cyc.has(key)) return EC;
  if (memo.has(key)) return memo.get(key);
  const v = ev(cell.ast);
  memo.set(key, v);
  return v;
}
function refRect(nd) {
  if (nd[0] === 'r') return [nd[1], nd[2], nd[1], nd[2]];
  if (nd[0] === 'g') return [nd[1], nd[2], nd[3], nd[4]];
  return null;
}
function ev(nd) {
  switch (nd[0]) {
    case 'n': case 's': case 'b': return nd[1];
    case 'e': return EM;
    case 'r': return getVal(nd[1], nd[2]);
    case 'g': return EV;
    case '+': return ev(nd[1]);
    case '-': {
      const v = ev(nd[1]);
      if (isE(v)) return v;
      const x = toNum(v);
      return isE(x) ? x : x ? -x : 0;
    }
    case '%': {
      const v = ev(nd[1]);
      if (isE(v)) return v;
      const x = toNum(v);
      return isE(x) ? x : x / 100;
    }
    case 'o': return bin(nd[1], nd[2], nd[3]);
    case 'c': return call(nd[1], nd[2]);
  }
}
function bin(op, l, r) {
  if (op === '&') {
    const a = ev(l);
    if (isE(a)) return a;
    const b = ev(r);
    if (isE(b)) return b;
    return toText(a) + toText(b);
  }
  if (op === '=' || op === '<>' || op === '<' || op === '>' || op === '<=' || op === '>=') {
    const a = ev(l);
    if (isE(a)) return a;
    const b = ev(r);
    if (isE(b)) return b;
    const c = cmpVals(a, b);
    return op === '=' ? c === 0 : op === '<>' ? c !== 0 : op === '<' ? c < 0 : op === '>' ? c > 0 : op === '<=' ? c <= 0 : c >= 0;
  }
  const a = ev(l);
  if (isE(a)) return a;
  const x = toNum(a);
  if (isE(x)) return x;
  const b = ev(r);
  if (isE(b)) return b;
  const y = toNum(b);
  if (isE(y)) return y;
  let res;
  if (op === '+') res = x + y;
  else if (op === '-') res = x - y;
  else if (op === '*') res = x * y;
  else if (op === '/') { if (y === 0) return ED; res = x / y; }
  else {
    if (x === 0 && y === 0) return EN;
    if (x === 0 && y < 0) return ED;
    res = Math.pow(x, y);
  }
  return Number.isFinite(res) ? res : EN;
}
function lookup(vals, v, t) {
  let cand = -1;
  for (let k = 0; k < vals.length; k++) {
    const cell = vals[k];
    if (cell === null || isE(cell) || typeof cell !== typeof v) continue;
    const c = cmpVals(cell, v);
    if (t === 0) { if (c === 0) return k; }
    else if (t === 1) { if (c > 0) break; cand = k; }
    else { if (c < 0) break; cand = k; }
  }
  return cand;
}
function agg(name, args) {
  const nums = [];
  for (const a of args) {
    const rc = refRect(a);
    if (rc) {
      for (let r = rc[1]; r <= rc[3]; r++) for (let c = rc[0]; c <= rc[2]; c++) {
        const v = getVal(c, r);
        if (isE(v)) return v;
        if (typeof v === 'number') nums.push(v);
      }
    } else {
      const v = ev(a);
      if (isE(v)) return v;
      const x = toNum(v);
      if (isE(x)) return x;
      nums.push(x);
    }
  }
  if (name === 'SUM' || name === 'AVERAGE') {
    let sum = 0;
    for (const x of nums) sum += x;
    if (!Number.isFinite(sum)) return EN;
    return name === 'SUM' ? sum : nums.length ? sum / nums.length : ED;
  }
  if (!nums.length) return 0;
  let m = nums[0];
  for (const x of nums) m = name === 'MIN' ? Math.min(m, x) : Math.max(m, x);
  return m;
}
function call(name, args) {
  switch (name) {
    case 'SUM': case 'AVERAGE': case 'MIN': case 'MAX': return agg(name, args);
    case 'COUNT': {
      let cnt = 0;
      for (const a of args) {
        const rc = refRect(a);
        if (rc) {
          for (let r = rc[1]; r <= rc[3]; r++) for (let c = rc[0]; c <= rc[2]; c++)
            if (typeof getVal(c, r) === 'number') cnt++;
        } else {
          const v = ev(a);
          if (isE(v)) continue;
          if (typeof v === 'number' || typeof v === 'boolean') cnt++;
          else if (typeof v === 'string' && !isE(toNum(v))) cnt++;
        }
      }
      return cnt;
    }
    case 'CONCAT': {
      let out = '';
      for (const a of args) {
        const rc = refRect(a);
        if (rc) {
          for (let r = rc[1]; r <= rc[3]; r++) for (let c = rc[0]; c <= rc[2]; c++) {
            const v = getVal(c, r);
            if (isE(v)) return v;
            out += toText(v);
          }
        } else {
          const v = ev(a);
          if (isE(v)) return v;
          out += toText(v);
        }
      }
      return out;
    }
    case 'IF': {
      if (args.length < 2 || args.length > 3) return EV;
      const cv = ev(args[0]);
      if (isE(cv)) return cv;
      const b = toBool(cv);
      if (isE(b)) return b;
      return b ? ev(args[1]) : args.length === 3 ? ev(args[2]) : false;
    }
    case 'LEFT': case 'RIGHT': {
      if (args.length < 1 || args.length > 2) return EV;
      const tv = ev(args[0]);
      if (isE(tv)) return tv;
      const str = toText(tv);
      let cnt = 1;
      if (args.length === 2) {
        const nv = ev(args[1]);
        if (isE(nv)) return nv;
        cnt = toInt(nv);
        if (isE(cnt)) return cnt;
      }
      if (cnt < 0) return EV;
      return name === 'LEFT' ? str.slice(0, cnt) : cnt >= str.length ? str : str.slice(str.length - cnt);
    }
    case 'LEN': {
      if (args.length !== 1) return EV;
      const v = ev(args[0]);
      return isE(v) ? v : toText(v).length;
    }
    case 'DATE': {
      if (args.length !== 3) return EV;
      const parts = [];
      for (const a of args) {
        const v = ev(a);
        if (isE(v)) return v;
        const t = toInt(v);
        if (isE(t)) return t;
        parts.push(t);
      }
      const [y, m, d] = parts;
      if (y < 1900 || y > 9999) return EN;
      const total = y * 12 + (m - 1);
      const yy = Math.floor(total / 12), mm = total - yy * 12 + 1;
      const serial = daysFromCivil(yy, mm, 1) + (d - 1) + 25569;
      return serial >= 61 && serial <= 2958465 ? serial : EN;
    }
    case 'YEAR': case 'MONTH': case 'DAY': {
      if (args.length !== 1) return EV;
      const v = ev(args[0]);
      if (isE(v)) return v;
      const x = toNum(v);
      if (isE(x)) return x;
      const serial = Math.floor(x);
      if (!(serial >= 61 && serial <= 2958465)) return EN;
      const parts = civilFromSerial(serial);
      return name === 'YEAR' ? parts[0] : name === 'MONTH' ? parts[1] : parts[2];
    }
    case 'VLOOKUP': {
      if (args.length < 3 || args.length > 4) return EV;
      const vv = ev(args[0]);
      if (isE(vv)) return vv;
      if (vv === null) return EA;
      const rc = refRect(args[1]);
      if (!rc) return EV;
      const cv = ev(args[2]);
      if (isE(cv)) return cv;
      const col = toInt(cv);
      if (isE(col)) return col;
      let ap = true;
      if (args.length === 4) {
        const av = ev(args[3]);
        if (isE(av)) return av;
        ap = toBool(av);
        if (isE(ap)) return ap;
      }
      if (col < 1) return EV;
      if (col > rc[2] - rc[0] + 1) return ER;
      const vals = [];
      for (let r = rc[1]; r <= rc[3]; r++) vals.push(getVal(rc[0], r));
      const idx = lookup(vals, vv, ap ? 1 : 0);
      return idx < 0 ? EA : getVal(rc[0] + col - 1, rc[1] + idx);
    }
    case 'INDEX': {
      if (args.length < 2 || args.length > 3) return EV;
      const rc = refRect(args[0]);
      if (!rc) return EV;
      const h = rc[3] - rc[1] + 1, w = rc[2] - rc[0] + 1;
      const v1 = ev(args[1]);
      if (isE(v1)) return v1;
      const t1 = toInt(v1);
      if (isE(t1)) return t1;
      let row, col;
      if (args.length === 2) {
        if (h === 1 && w > 1) { row = 1; col = t1; } else { row = t1; col = 1; }
      } else {
        row = t1;
        const v2 = ev(args[2]);
        if (isE(v2)) return v2;
        col = toInt(v2);
        if (isE(col)) return col;
      }
      if (row < 1 || col < 1) return EV;
      if (row > h || col > w) return ER;
      return getVal(rc[0] + col - 1, rc[1] + row - 1);
    }
    case 'MATCH': {
      if (args.length < 2 || args.length > 3) return EV;
      const vv = ev(args[0]);
      if (isE(vv)) return vv;
      if (vv === null) return EA;
      const rc = refRect(args[1]);
      if (!rc) return EV;
      let t = 1;
      if (args.length === 3) {
        const tv = ev(args[2]);
        if (isE(tv)) return tv;
        const ti = toInt(tv);
        if (isE(ti)) return ti;
        t = Math.sign(ti);
      }
      if (rc[3] - rc[1] > 0 && rc[2] - rc[0] > 0) return EA;
      const vals = [];
      for (let r = rc[1]; r <= rc[3]; r++) for (let c = rc[0]; c <= rc[2]; c++) vals.push(getVal(c, r));
      const idx = lookup(vals, vv, t);
      return idx < 0 ? EA : idx + 1;
    }
    default: return EM;
  }
}

// ---------------------------------------------------------------- workbook
function contentValue(content) {
  if (content[0] === "'") return content.slice(1);
  if (content === 'TRUE') return true;
  if (content === 'FALSE') return false;
  if (/^-?\d+(\.\d+)?$/.test(content)) return Number(content);
  return content;
}
function refsOf(nd, out) {
  if (nd[0] === 'r') out.push(nd[2] * 32 + nd[1]);
  else if (nd[0] === 'g') {
    for (let r = nd[2]; r <= nd[4]; r++) for (let c = nd[1]; c <= nd[3]; c++) out.push(r * 32 + c);
  } else if (nd[0] === 'c') nd[2].forEach((a) => refsOf(a, out));
  else if (nd[0] === 'o') { refsOf(nd[2], out); refsOf(nd[3], out); }
  else if (nd[0] === '-' || nd[0] === '+' || nd[0] === '%') refsOf(nd[1], out);
}
function findCycles(formulaKeys, edges) {
  const index = new Map(), low = new Map(), onStack = new Set(), stack = [];
  let counter = 0;
  function visit(v) {
    index.set(v, counter); low.set(v, counter); counter++;
    stack.push(v); onStack.add(v);
    for (const w of edges.get(v) || []) {
      if (!index.has(w)) { visit(w); low.set(v, Math.min(low.get(v), low.get(w))); }
      else if (onStack.has(w)) low.set(v, Math.min(low.get(v), index.get(w)));
    }
    if (low.get(v) === index.get(v)) {
      const scc = [];
      let w;
      do { w = stack.pop(); onStack.delete(w); scc.push(w); } while (w !== v);
      if (scc.length > 1 || (edges.get(v) || []).includes(v)) for (const k of scc) cyc.add(k);
    }
  }
  for (const k of formulaKeys) if (!index.has(k)) visit(k);
}
function fmt(v) {
  if (isE(v)) return v.e;
  if (v === null) return '0';
  if (typeof v === 'number') return String(v);
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  return JSON.stringify(v);
}
function evaluate(text) {
  cells = new Map();
  memo = new Map();
  cyc = new Set();
  const order = [];
  for (const line of text.split('\n')) {
    if (!line) continue;
    const tab = line.indexOf('\t');
    const ref = line.slice(0, tab), content = line.slice(tab + 1);
    const key = +ref.slice(1) * 32 + (ref.charCodeAt(0) - 64);
    if (content[0] === '=') { cells.set(key, { ast: parse(content.slice(1)) }); order.push([ref, key]); }
    else cells.set(key, { val: contentValue(content) });
  }
  const edges = new Map();
  for (const [ref, key] of order) {
    const out = [];
    refsOf(cells.get(key).ast, out);
    edges.set(key, out.filter((k) => cells.has(k) && cells.get(k).ast));
  }
  findCycles(order.map((o) => o[1]), edges);
  let out = '';
  for (const [ref, key] of order) out += ref + '\t' + fmt(getVal(key % 32, Math.floor(key / 32))) + '\n';
  return out;
}
for (const id of readdirSync(I).sort()) {
  const text = readFileSync(join(I, id, 'workbook.txt'), 'utf8');
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'values.txt'), evaluate(text));
}
