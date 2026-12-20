// AI shape tu hoc — Office Tieng Viet, Huynh Anh Khoa. Code tu viet.
export const LEARNED_KEY = 'office-ai-shape-learned-v1';

export function normName(s: string) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/^(hinh|con|cai|chiec)\s+/, '')
    .trim()
    .replace(/\s+/g, ' ');
}

// Tu dien hinh tu ve (path viewBox 0 0 100 100) cho vat/viec hay go ma
// thu vien AutoShape khong co. Moi hinh mot dang rieng, nhin ra duoc.
export const SHAPE_DICT: Record<string,string> = {
  'nhim': 'M6 74 L16 62 L10 52 L24 46 L20 32 L34 38 L36 22 L48 32 L56 18 L62 32 L76 26 L76 40 L92 48 L98 56 L88 62 L90 74 L78 76 L76 88 L64 88 L62 79 L34 79 L32 88 L20 88 L18 76 Z',
  'bach tuoc': 'M50 8 C72 8 84 26 84 46 L84 58 C84 66 74 66 72 58 L70 48 C68 62 60 66 56 56 L54 46 C52 62 44 66 40 56 L38 46 C36 62 28 66 26 56 L24 48 C22 58 12 58 14 46 C16 24 30 8 50 8 Z',
  'thuyen giay': 'M50 12 L50 58 L84 58 Z M50 24 L24 58 L50 58 Z M10 66 L90 66 L76 86 L26 86 Z',
  'giot nuoc': 'M50 6 C50 6 18 44 18 64 C18 82 32 94 50 94 C68 94 82 82 82 64 C82 44 50 6 50 6 Z',
  'khinh khi cau': 'M50 6 C72 6 86 22 86 40 C86 56 66 68 58 76 L42 76 C34 68 14 56 14 40 C14 22 28 6 50 6 Z M42 80 L58 80 L56 92 L44 92 Z',
  'meo': 'M24 30 L18 8 L40 20 C46 17 54 17 60 20 L82 8 L76 30 C84 38 88 48 88 58 C88 78 71 92 50 92 C29 92 12 78 12 58 C12 48 16 38 24 30 Z',
  'cho': 'M18 22 C10 30 8 48 16 58 L28 50 C34 42 42 38 50 38 C58 38 66 42 72 50 L84 58 C92 48 90 30 82 22 C74 14 62 20 58 28 C53 25 47 25 42 28 C38 20 26 14 18 22 Z M30 62 L70 62 L74 92 L26 92 Z',
  'ca': 'M6 50 C24 28 44 18 62 24 L88 8 C84 26 84 40 88 50 C84 60 84 74 88 92 L62 76 C44 82 24 72 6 50 Z',
  'chim': 'M14 66 C30 62 40 50 44 36 L38 22 L52 28 C58 18 72 12 84 16 L74 26 C80 34 80 46 74 54 L88 62 L70 64 C62 78 44 86 28 82 L34 72 Z',
  'buom': 'M48 44 C30 18 8 16 8 36 C8 50 26 54 44 52 C28 56 14 64 18 78 C22 92 40 86 48 64 L52 64 C60 86 78 92 82 78 C86 64 72 56 56 52 C74 54 92 50 92 36 C92 16 70 18 52 44 Z',
  'rua': 'M14 72 C14 44 32 28 54 28 C74 28 88 42 90 60 L98 54 L96 72 L88 76 C86 84 78 88 70 86 L68 80 L34 80 L32 88 L20 88 L18 78 Z',
  'voi': 'M22 30 C36 16 62 14 76 28 C86 38 88 52 84 64 L92 88 L80 90 L72 70 C60 78 42 78 32 70 L30 90 L18 90 L20 66 C10 54 12 40 22 30 Z',
  'cay thong': 'M50 4 L72 34 L60 34 L80 60 L66 60 L86 84 L56 84 L56 96 L44 96 L44 84 L14 84 L34 60 L20 60 L40 34 L28 34 Z',
  'nha': 'M50 8 L92 44 L82 44 L82 92 L58 92 L58 64 L42 64 L42 92 L18 92 L18 44 L8 44 Z',
  'o to': 'M14 62 L22 38 C24 32 30 28 38 28 L62 28 C70 28 76 32 78 38 L86 62 L92 62 L92 80 L80 80 C78 70 68 70 66 80 L36 80 C34 70 24 70 22 80 L8 80 L8 62 Z',
  'den long': 'M42 6 L58 6 L58 14 C74 18 84 32 84 50 C84 68 74 82 58 86 L58 94 L42 94 L42 86 C26 82 16 68 16 50 C16 32 26 18 42 14 Z',
  'ca heo': 'M6 58 C20 34 48 20 74 28 L94 14 L88 34 C94 44 94 54 88 62 L70 58 C62 72 44 80 28 74 L36 64 C24 68 12 66 6 58 Z',
  'tho': 'M34 44 C26 24 24 8 30 6 C37 4 42 22 44 38 C48 20 56 6 62 9 C68 12 62 30 56 42 C70 48 78 62 76 76 C74 90 62 96 48 96 C32 96 20 86 22 70 C23 58 27 49 34 44 Z',
  'gau': 'M22 30 C14 22 14 10 24 8 C32 6 38 12 42 18 C47 16 53 16 58 18 C62 12 68 6 76 8 C86 10 86 22 78 30 C86 40 88 54 84 68 C78 86 65 94 50 94 C35 94 22 86 16 68 C12 54 14 40 22 30 Z',
  'heo': 'M18 34 L30 24 L34 36 C44 30 58 30 68 38 L84 34 L82 50 C88 62 84 78 70 84 L68 94 L56 94 L54 86 L36 86 L34 94 L22 94 L22 80 C10 70 10 48 18 34 Z',
  'ga': 'M38 30 C34 18 40 8 48 12 L46 20 C54 12 64 14 64 24 L76 28 L64 36 C72 48 70 64 58 74 L62 90 L52 90 L46 78 L36 90 L28 86 L36 72 C22 66 16 50 24 38 L12 40 L26 28 Z',
  'vit': 'M30 36 C24 24 32 12 44 14 L58 8 L54 20 C64 26 68 38 64 50 L92 58 L66 68 C58 82 40 88 26 80 L12 88 L20 70 C10 58 16 42 30 36 Z',
  'ngua': 'M28 96 L34 62 L18 44 L30 36 L24 18 L40 26 L52 8 L62 22 L84 30 L78 44 L62 42 L66 62 L78 96 L66 96 L54 68 L44 68 L40 96 Z',
  'may bay': 'M50 4 C54 4 56 10 56 18 L56 38 L90 56 L90 66 L56 56 L56 76 L68 86 L68 94 L50 88 L32 94 L32 86 L44 76 L44 56 L10 66 L10 56 L44 38 L44 18 C44 10 46 4 50 4 Z',
};

function hashSeed(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// Hinh rieng theo ten khi AI khong ve duoc: cung ten -> cung hinh,
// khac ten -> khac hinh. Day la hinh tam da hoc, khong phai dang vat that,
// nen toast/UI phai noi that la hinh tam (xem README).
export function fallbackPath(name: string) {
  let seed = hashSeed(normName(name));
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const pts = [];
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const r = 26 + rnd() * 20;
    pts.push([50 + r * Math.cos(a), 50 + r * Math.sin(a)]);
  }
  return pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') + ' Z';
}

export function loadLearned(storage: Storage): Record<string,any> {
  try { return JSON.parse(storage.getItem(LEARNED_KEY) || '{}'); } catch { return {}; }
}

export function saveLearnedShape(storage: Storage, name: string, path: string, source: string) {
  const all = loadLearned(storage);
  all[normName(name)] = { name: String(name).trim(), path, source, at: Date.now() };
  storage.setItem(LEARNED_KEY, JSON.stringify(all));
  return all[normName(name)];
}

// Tra {path, kind: 'dict'|'learned'|'new-fallback', label}
export function resolveAiShape(storage: Storage, name: string): {path:string,kind:string,label:string}|null {
  const q = normName(name);
  // Khoa dai nhat thang; khoa ngan (ca, cho...) chi khop nguyen ten,
  // tranh "den long ca chep" bi nhan nham thanh hinh ca.
  const hit = Object.entries(SHAPE_DICT)
    .filter(([k]) => q === k || (k.length > 3 && ` ${q} `.includes(` ${k} `)))
    .sort((a, b) => b[0].length - a[0].length)[0];
  if (hit) return { path: hit[1], kind: 'dict', label: hit[0] };
  const learned = loadLearned(storage)[q];
  if (learned) return { path: learned.path, kind: 'learned', label: learned.name };
  return null;
}

// Khi co AI (key cua nguoi dung / AI mien phi cua app): xin AI ve dung dang,
// kiem tra chat roi moi luu thanh hinh da hoc. AI tra rac -> bo, dung fallback.
export function buildSvgPrompt(name: string) {
  return `Ve hinh "${name}" bang MOT duong SVG path duy nhat, viewBox 0 0 100 100, ` +
    `chi dung lenh M L C Q Z va so, hinh kin, nhin ra dung vat. ` +
    `Chi tra ve path, khong giai thich, khong markdown.`;
}

export function sanitizeSvgPath(raw: string): string|null {
  const m = String(raw || '').match(/[MLCQZmlcqz][0-9\s.,MLCQZmlcqz-]*/);
  if (!m) return null;
  const d = m[0].trim().replace(/\s+/g, ' ');
  if (!/^[MLCQZ0-9\s.,-]+$/i.test(d) || d.length < 20 || d.length > 4000) return null;
  const nums = d.match(/-?\d+(\.\d+)?/g) || [];
  if (nums.length < 6 || nums.some((v) => Math.abs(Number(v)) > 120)) return null;
  return /Z$/i.test(d) ? d : d + ' Z';
}

// Chuyen SVG path (M/L/C/Q/Z, viewBox 0 0 100 100) thanh pts[] cua Slide:
// {x,y,cx1,cy1,cx2,cy2} — cx1/cy1 la tay cam vao node, cx2/cy2 tay cam ra.
// Nho vay hinh AI dung chung co che keo node / xuat PNG / luu bai cua app,
// khong can them nhanh render rieng.
export function pathToPts(d: string): any[] {
  const tok = String(d).match(/[MLCQZ]|-?\d+(\.\d+)?/gi) || [];
  const pts: any[] = []; let i = 0, cmd = '', cur: any = null, start: any = null;
  const num = () => Number(tok[i++]);
  while (i < tok.length) {
    if (/[MLCQZ]/i.test(tok[i])) cmd = tok[i++].toUpperCase();
    if (cmd === 'Z') { cur = start; cmd = ''; continue; }
    if (cmd === 'M') { cur = { x: num(), y: num() }; start = cur; pts.push({ ...cur }); cmd = 'L'; }
    else if (cmd === 'L') { cur = { x: num(), y: num() }; pts.push({ ...cur }); }
    else if (cmd === 'C') {
      const c1 = { x: num(), y: num() }, c2 = { x: num(), y: num() }, p = { x: num(), y: num() };
      const prev = pts[pts.length - 1]; if (prev) { prev.cx2 = c1.x; prev.cy2 = c1.y; }
      pts.push({ ...p, cx1: c2.x, cy1: c2.y }); cur = p;
    } else if (cmd === 'Q') {
      const q = { x: num(), y: num() }, p = { x: num(), y: num() }, from = cur || p;
      const prev = pts[pts.length - 1];
      if (prev) { prev.cx2 = from.x + 2/3*(q.x-from.x); prev.cy2 = from.y + 2/3*(q.y-from.y); }
      pts.push({ ...p, cx1: p.x + 2/3*(q.x-p.x), cy1: p.y + 2/3*(q.y-p.y) }); cur = p;
    } else break;
  }
  // Bo node cuoi trung node dau (Z da dong hinh), giu tay cam vao cua no cho node dau.
  if (pts.length > 2) {
    const a = pts[0], b = pts[pts.length - 1];
    if (Math.abs(a.x-b.x) < 0.01 && Math.abs(a.y-b.y) < 0.01) {
      if (b.cx1 != null) { a.cx1 = b.cx1; a.cy1 = b.cy1; }
      pts.pop();
    }
  }
  return pts;
}

// Hinh nhieu manh (thuyen giay, khinh khi cau, cho): tach theo M thanh
// tung manh pts rieng de gan vao e.parts cua shape 'merged', tranh duong
// noi cheo lam hong fill khi gop mot polygon.
export function pathToParts(d: string): any[][] {
  return String(d).split(/(?=M)/).map(s => s.trim()).filter(Boolean).map(pathToPts);
}
