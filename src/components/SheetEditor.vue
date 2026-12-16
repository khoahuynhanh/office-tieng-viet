<template>
  <div class="sheet-app">
    <header class="sheet-bar">
      <button class="icon-btn home-btn" title="Trang chủ" @click="$emit('home')"><span class="ms">home</span></button>
      <div class="sheet-title">{{ activeSheet()?.name || 'Bảng tính chưa đặt tên' }}</div>
      <div class="spacer"></div>
      <button class="btn" @click="addRow">+ Hàng</button>
      <button class="btn" @click="addCol">+ Cột</button>
      <button class="btn" @click="windowPrint">Xuất PDF</button><button class="btn primary" @click="exportCsv">Tải CSV</button>
    </header>
    <div class="sheet-tabs"><span v-for="sh in sheets" :key="sh.id" class="tab" :class="{active: sh.id===activeId}" @click="switchSheet(sh.id)">{{ sh.name }} <button class="tab-x" title="Đóng bảng tính" @click.stop="closeSheet(sh.id)">×</button></span><button class="plus" title="Thêm bảng tính" @click="addSheet">+</button></div>
    <div class="formula-bar"><span>fx</span><input v-model="formula" @keydown.enter="commitFormula" placeholder="Nhập giá trị hoặc công thức, ví dụ =SUM(A1:A5)" /></div>
    <div class="sheet-main">
      <table>
        <thead><tr><th></th><th v-for="c in cols" :key="c">{{ colName(c) }}</th></tr></thead>
        <tbody>
          <tr v-for="r in rows" :key="r">
            <th>{{ r }}</th>
            <td v-for="c in cols" :key="c" :class="{ active: sel.r === r && sel.c === c, 'ai-wrote': aiWrote.includes(key(r,c)) }" @click="select(r, c)">
              <input v-if="sel.r === r && sel.c === c" v-model="cells[key(r,c)]" @keydown.enter="moveDown" />
              <span v-else>{{ display(r, c) }}</span>
            </td>
          </tr>
        </tbody>
      </table>
      <aside class="sheet-panel">
        <div class="panel-tabs"><span class="active">Thiết kế</span><span>Dữ liệu</span></div>
        <h4>BẢNG TÍNH</h4><p>Gõ số, dùng công thức =SUM, =AVERAGE, =A1+B1. Tải CSV mở bằng Excel.</p>
        <h4>AI LÀM THEO LỆNH</h4>
        <p>Ra lệnh tiếng Việt, AI đọc bảng, tự ghi công thức vào ô và cho kết quả luôn. Ví dụ: “cột C: mặt hàng”, “Tính tổng bảng lương”, “Tính thành tiền = số lượng nhân đơn giá”.</p>
        <textarea class="ai-cmd" v-model="aiCmd" rows="3" placeholder="Ví dụ: Tính tổng cột Lương" @keydown.enter.exact.prevent="aiRun"></textarea>
        <div class="ai-chips">
          <button @click="aiCmd='Tính tổng bảng lương';aiRun()">Tổng bảng lương</button>
          <button @click="aiCmd='Tính trung bình';aiRun()">Trung bình</button>
          <button @click="aiCmd='Tìm giá trị lớn nhất';aiRun()">Lớn nhất</button>
          <button @click="aiCmd='Tạo bảng lương mẫu';aiRun()">Bảng lương mẫu</button>
          <button @click="aiCmd='Tạo bảng bán hàng mẫu';aiRun()">Bán hàng mẫu</button>
          <button @click="aiCmd='Tạo bảng điểm mẫu';aiRun()">Bảng điểm mẫu</button>
          <button @click="aiCmd='Tạo bảng tồn kho mẫu';aiRun()">Tồn kho mẫu</button>
        </div>
        <button class="ai-btn" :disabled="aiBusy" @click="aiRun">{{ aiBusy ? 'AI đang làm…' : '✦ AI làm theo lệnh' }}</button>
        <button class="ai-undo" v-if="aiUndoSnap" @click="aiUndo">↩ Hoàn tác lần AI vừa ghi</button>
        <div class="ai-result" v-if="aiResult">{{ aiResult }}</div>
        <h4>AI PHÂN TÍCH BẢNG TÍNH</h4>
        <button class="ai-btn alt" :disabled="aiBusy" @click="aiAnalyze">{{ aiBusy ? 'AI đang phân tích…' : '✦ AI phân tích số liệu' }}</button>
      </aside>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref, watch } from 'vue'
import { askAiText } from '@/utils/ai'
defineEmits<{ (e: 'home'): void }>()
const rows = ref(20); const cols = ref(8)
type SheetTab = { id: number; name: string; cells: Record<string, string>; rows: number; cols: number }
const defaultCells = { A1: 'Hạng mục', B1: 'Số tiền', A2: 'Doanh thu', B2: '1500000', A3: 'Chi phí', B3: '900000', A4: 'Lợi nhuận', B4: '=B2-B3' }
const sheets = ref<SheetTab[]>([{ id: 1, name: 'Bảng tính chưa đặt tên', cells: { ...defaultCells }, rows: 20, cols: 8 }])
const activeId = ref(1)
try {
  const savedTabs = localStorage.getItem('office-sheets-v2')
  if (savedTabs) { const parsed = JSON.parse(savedTabs); if (Array.isArray(parsed.sheets) && parsed.sheets.length) { sheets.value = parsed.sheets; activeId.value = parsed.activeId || parsed.sheets[0].id } }
  else { const saved = localStorage.getItem('office-sheet'); if (saved) sheets.value[0].cells = JSON.parse(saved) }
} catch {}
const activeSheet = () => sheets.value.find(x => x.id === activeId.value) || sheets.value[0]
const cells = reactive<Record<string, string>>({ ...(activeSheet()?.cells || defaultCells) })
rows.value = activeSheet()?.rows || 20; cols.value = activeSheet()?.cols || 8
const sel = reactive({ r: 1, c: 1 }); const formula = ref('')
let sheetSaveTimer = 0
const persistSheets = () => {
  const cur = activeSheet(); if (cur) { cur.cells = { ...cells }; cur.rows = rows.value; cur.cols = cols.value }
  try { localStorage.setItem('office-sheets-v2', JSON.stringify({ sheets: sheets.value, activeId: activeId.value })); localStorage.setItem('office-sheet', JSON.stringify(cells)) } catch {}
}
watch(cells, () => { window.clearTimeout(sheetSaveTimer); sheetSaveTimer = window.setTimeout(persistSheets, 500) }, { deep: true })
const loadSheet = (sh: SheetTab) => {
  activeId.value = sh.id
  for (const k of Object.keys(cells)) delete cells[k]
  Object.assign(cells, sh.cells || {}); rows.value = sh.rows || 20; cols.value = sh.cols || 8
  sel.r = 1; sel.c = 1; formula.value = cells['A1'] || ''
}
const switchSheet = (id: number) => { if (id === activeId.value) return; persistSheets(); const sh = sheets.value.find(x => x.id === id); if (sh) { loadSheet(sh); persistSheets() } }
const addSheet = () => {
  persistSheets()
  const id = Date.now(); const n = sheets.value.length + 1
  const sh: SheetTab = { id, name: `Bảng tính ${n}`, cells: {}, rows: 20, cols: 8 }
  sheets.value.push(sh); loadSheet(sh); persistSheets()
}
const closeSheet = (id: number) => {
  const target = sheets.value.find(x => x.id === id)
  const hasData = !!target && Object.values(target.cells || {}).some(v => String(v).trim())
  if (hasData && !confirm('Đóng bảng tính “' + target.name + '”? Dữ liệu trong bảng này sẽ bị xóa khỏi trình duyệt.')) return
  persistSheets()
  const idx = sheets.value.findIndex(x => x.id === id); if (idx < 0) return
  const wasActive = id === activeId.value
  sheets.value.splice(idx, 1)
  if (!sheets.value.length) sheets.value.push({ id: Date.now(), name: 'Bảng tính chưa đặt tên', cells: {}, rows: 20, cols: 8 })
  if (wasActive) loadSheet(sheets.value[Math.min(idx, sheets.value.length - 1)])
  persistSheets()
}
const key = (r: number, c: number) => `${colName(c)}${r}`
const colName = (c: number) => String.fromCharCode(64 + c)
const select = (r: number, c: number) => { sel.r = r; sel.c = c; formula.value = cells[key(r, c)] || '' }
const commitFormula = () => { cells[key(sel.r, sel.c)] = formula.value }
const moveDown = () => select(Math.min(rows.value, sel.r + 1), sel.c)
const addRow = () => rows.value++
const addCol = () => cols.value = Math.min(20, cols.value + 1)
const visiting = new Set<string>()
const num = (refName: string): number => {
  const v = cells[refName] || ''
  if (v.startsWith('=')) {
    if (visiting.has(refName)) return 0
    visiting.add(refName)
    const r = evalValue(v.slice(1)); visiting.delete(refName)
    return typeof r === 'number' ? r : 0
  }
  const s = v.trim().replace(/\s/g, '')
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) return parseFloat(s.replace(/\./g, '').replace(',', '.')) || 0
  if (/^-?\d+,\d+$/.test(s)) return parseFloat(s.replace(',', '.')) || 0
  return parseFloat(s.replace(/[^\d.-]/g, '')) || 0
}
const splitArgs = (t: string) => { const out: string[] = []; let d = 0, cur = '', q = ''; for (const ch of t) { if (q) { cur += ch; if (ch === q) q = '' } else if (ch === '"' || ch === "'") { q = ch; cur += ch } else if (ch === '(') { d++; cur += ch } else if (ch === ')') { d--; cur += ch } else if (ch === ',' && !d) { out.push(cur); cur = '' } else cur += ch } if (cur) out.push(cur); return out }
const evalValue = (expr: string): number | string => {
  const t = expr.trim()
  if (/^".*"$/.test(t) || /^'.*'$/.test(t)) return t.slice(1, -1)
  const ifM = /^IF\((.*)\)$/i.exec(t)
  if (ifM) {
    const args = splitArgs(ifM[1]); if (args.length < 2) return 0
    const cond = args[0].trim().replace(/([A-Z]+\d+)/gi, m => String(num(m.toUpperCase())))
    let ok = false
    const cm = /^(-?[\d.]+)\s*(>=|<=|<>|>|<|=)\s*(-?[\d.]+)$/.exec(cond)
    if (cm) { const a = +cm[1], b = +cm[3]; ok = cm[2] === '>=' ? a >= b : cm[2] === '<=' ? a <= b : cm[2] === '>' ? a > b : cm[2] === '<' ? a < b : cm[2] === '<>' ? a !== b : a === b }
    return evalValue(ok ? args[1] : (args[2] || '0'))
  }
  return calc(t)
}
const calc = (expr: string): number => {
  const rangeVals = (a: string, r1: number, b: string, r2: number) => {
    const vals: number[] = []; const c1 = a.charCodeAt(0) - 64, c2 = b.charCodeAt(0) - 64
    for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) { const ref = `${colName(c)}${r}`; if ((cells[ref] || '') !== '') vals.push(num(ref)) }
    return vals
  }
  const fnM = /^(SUM|AVERAGE|MAX|MIN|COUNT)\(([A-Z])(\d+):([A-Z])(\d+)\)$/i.exec(expr.trim())
  if (fnM) { const vals = rangeVals(fnM[2].toUpperCase(), +fnM[3], fnM[4].toUpperCase(), +fnM[5]); if (!vals.length) return 0; const fn = fnM[1].toUpperCase(); return fn === 'SUM' ? vals.reduce((a, b) => a + b, 0) : fn === 'AVERAGE' ? vals.reduce((a, b) => a + b, 0) / vals.length : fn === 'MAX' ? Math.max(...vals) : fn === 'MIN' ? Math.min(...vals) : vals.length }
  const safe = expr.replace(/([A-Z]+\d+)/gi, m => String(num(m.toUpperCase())))
  const pct = safe.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)')
  if (/^[0-9+\-*/(). ]+$/.test(pct)) { try { const r = Function(`return (${pct})`)(); return Number.isFinite(r) ? r : NaN } catch { return 0 } }
  return 0
}
const display = (r: number, c: number) => {
  const v = cells[key(r, c)] || ''
  if (v.startsWith('=')) { visiting.clear(); visiting.add(key(r, c)); const r2 = evalValue(v.slice(1)); visiting.clear(); return Number.isNaN(r2 as number) ? '#DIV/0!' : String(r2) === '0' && v.toUpperCase().includes(key(r, c)) ? '#REF! Vòng lặp' : (/^-?\d+(\.\d+)?$/.test(String(r2)) ? Number(r2).toLocaleString('vi-VN') : String(r2)) }
  const out = v
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(out.trim())) return out.trim()
  return /^-?\d+(\.\d+)?$/.test(out) ? Number(out).toLocaleString('vi-VN') : out
}
const windowPrint = () => window.print()
const aiBusy = ref(false); const aiResult = ref('')
const aiAnalyze = async () => {
  aiBusy.value = true
  const data: string[] = []
  for (let r = 1; r <= rows.value; r++) { const row: string[] = []; for (let c = 1; c <= cols.value; c++) row.push(display(r, c)); if (row.some(Boolean)) data.push(row.join(' | ')) }
  try { aiResult.value = await askAiText('Phân tích bảng số liệu sau bằng tiếng Việt, nêu nhận xét và đề xuất, không markdown:\n' + data.join('\n')) }
  catch { aiResult.value = 'AI đang bận, bạn thử lại sau ít phút ạ.' }
  aiBusy.value = false
}
// ===== AI Excel làm theo lệnh tiếng Việt =====
// Lớp 1 (tại máy, tức thì): hiểu các lệnh tính toán phổ biến, tự ghi công thức thật vào ô.
// Lớp 2: lệnh khó hơn thì gọi AI chung (Gemini/key hoặc AI miễn phí) đọc bảng và trả về
// danh sách ô + giá trị/công thức dạng JSON, app kiểm tra rồi mới ghi vào bảng.
const aiCmd = ref(''); const aiWrote = ref<string[]>([]); const aiUndoSnap = ref<Record<string, string> | null>(null)
const stripAcc = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
const isNumCell = (refName: string) => { const v = (cells[refName] || '').trim(); return v !== '' && (v.startsWith('=') || /^-?[\d.,\s]+$/.test(v)) }
// Cột số liệu: các cột có ô số, kèm hàng đầu/cuối của vùng số liên tục dưới tiêu đề
const numericCols = () => {
  const out: { c: number; header: string; first: number; last: number }[] = []
  const isTotalRow = (r: number) => /^(tong|trung binh|lon nhat|nho nhat|so dong)\b/.test(stripAcc(cells[key(r, 1)] || ''))
  for (let c = 1; c <= cols.value; c++) {
    let bestFirst = 0, bestLast = 0, curFirst = 0
    for (let r = 1; r <= rows.value + 1; r++) {
      const ok = r <= rows.value && isNumCell(key(r, c)) && !isTotalRow(r)
      if (ok && !curFirst) curFirst = r
      if (!ok && curFirst) { if (r - curFirst > bestLast - bestFirst + (bestFirst ? 1 : 0)) { bestFirst = curFirst; bestLast = r - 1 } curFirst = 0 }
    }
    if (bestFirst) out.push({ c, header: (cells[key(1, c)] || '').trim(), first: bestFirst, last: bestLast })
  }
  return out
}
const findCol = (cmdNorm: string) => {
  const list = numericCols(); if (!list.length) return null
  // 1) khớp tên tiêu đề cột xuất hiện trong lệnh (vd "lương", "số tiền")
  let best: typeof list[0] | null = null, bestLen = 0
  for (const col of list) {
    const h = stripAcc(col.header); if (!h || isNumCell(key(1, col.c))) continue
    const words = h.split(/\s+/).filter(w => w.length >= 3)
    for (const w of [h, ...words]) if (cmdNorm.includes(w) && w.length > bestLen) { best = col; bestLen = w.length }
  }
  if (best) return best
  // 2) lệnh nhắc cột chữ cái, vd "cột B"
  const m = /\bcot\s+([a-t])\b/.exec(cmdNorm)
  if (m) { const c = m[1].toUpperCase().charCodeAt(0) - 64; const hit = list.find(x => x.c === c); if (hit) return hit }
  // 3) mặc định cột số dài nhất (nhiều dòng dữ liệu nhất)
  return list.sort((a, b) => (b.last - b.first) - (a.last - a.first))[0]
}
const applyAiWrites = (writes: { cell: string; value: string }[], message: string) => {
  aiUndoSnap.value = { ...cells }
  const done: string[] = []
  for (const w of writes) {
    const m = /^([A-T])(\d+)$/.exec(w.cell.toUpperCase()); if (!m) continue
    const r = +m[2]; if (r > rows.value) rows.value = r
    const c = m[1].charCodeAt(0) - 64; if (c > cols.value) cols.value = c
    cells[w.cell.toUpperCase()] = w.value; done.push(w.cell.toUpperCase())
  }
  aiWrote.value = done
  const results = done.filter(c => (cells[c] || '').startsWith('=')).map(c => `${c} ${cells[c]} = ${display(+c.slice(1), c.charCodeAt(0) - 64)}`)
  aiResult.value = message + (results.length ? '\n' + results.join('\n') : '')
  if (done.length) { const last = done[done.length - 1]; select(+last.slice(1), last.charCodeAt(0) - 64) }
}
const aiUndo = () => {
  if (!aiUndoSnap.value) return
  for (const k of Object.keys(cells)) delete cells[k]
  Object.assign(cells, aiUndoSnap.value); aiUndoSnap.value = null; aiWrote.value = []
  aiResult.value = 'Đã hoàn tác lần AI vừa ghi.'
}

// Lệnh đơn giản xử lý ngay tại máy, không gọi AI: ghi ô, tiêu đề cột/hàng, tạo cột/hàng.
const cleanAiValue = (v: string) => v.trim().replace(/^["'“”]+|["'“”]+$/g, '').replace(/[.\s]+$/, '').trim()
const isCalcPhrase = (v: string) => /^(tinh|tong|trung binh|lon nhat|nho nhat|dem)\b/.test(stripAcc(v)) || /\b(nhan|chia)\b/.test(stripAcc(v))
const writeSimple = (cell: string, value: string) => {
  const v = cleanAiValue(value); if (!v) return false
  applyAiWrites([{ cell, value: v }], `Đã ghi “${v}” vào ô ${cell}.`)
  return true
}
const firstEmptyHeaderCol = () => {
  for (let c = 1; c <= cols.value; c++) if (!(cells[key(1, c)] || '').trim()) return c
  return Math.min(20, cols.value + 1)
}
const firstEmptyRow = () => {
  for (let r = 1; r <= rows.value; r++) {
    let empty = true
    for (let c = 1; c <= cols.value; c++) if ((cells[key(r, c)] || '').trim()) { empty = false; break }
    if (empty) return r
  }
  return rows.value + 1
}
const simpleLocalCommand = (rawInput: string): boolean => {
  const raw = rawInput.trim().replace(/\s+/g, ' ')
  let m: RegExpExecArray | null
  // Tạo nhiều tiêu đề cột: "tạo các cột: mặt hàng, số lượng, đơn giá"
  m = /^(?:tạo|tao|thêm|them)\s+(?:các\s+|cac\s+)?cột\s*[:：]\s*(.+)$/i.exec(raw)
  if (m && m[1].includes(',')) {
    const titles = m[1].split(',').map(cleanAiValue).filter(Boolean)
    if (titles.length) {
      const start = firstEmptyHeaderCol()
      const writes = titles.slice(0, 21 - start).map((value, i) => ({ cell: `${colName(start + i)}1`, value }))
      applyAiWrites(writes, `Đã tạo ${writes.length} cột: ${titles.join(', ')}.`)
      return true
    }
  }
  // Ghi vào ô cụ thể: "ô C3: mặt hàng", "ghi mặt hàng vào ô C3", "C3: mặt hàng", "C3 =SUM(A1:A5)"
  m = /^(?:ghi|nhập|nhap|điền|dien|đặt|dat|viết|viet)\s+(.+?)\s+vào\s+(?:ô\s*)?([A-T])\s*(\d+)$/i.exec(raw)
  if (m) return writeSimple(`${m[2].toUpperCase()}${m[3]}`, m[1])
  m = /^(?:ô\s*)?([A-T])\s*(\d+)\s*([:：]|là|la|=)\s*(.+)$/i.exec(raw)
  if (m && !isCalcPhrase(m[4])) {
    const v = m[4].trim()
    const formulaLike = /^(SUM|AVERAGE|MAX|MIN|COUNT)\(/i.test(v) || /^[A-T]\d+(\s*[+\-*/]\s*.+)?$/i.test(v)
    return writeSimple(`${m[1].toUpperCase()}${m[2]}`, m[3] === '=' && formulaLike && !v.startsWith('=') ? '=' + v : v)
  }
  // Tiêu đề cột theo chữ cái: "cột C : mặt hàng", "tiêu đề cột C là mặt hàng", "cột C mặt hàng"
  m = /^(?:(?:tạo|tao|thêm|them)\s+)?(?:tiêu đề\s+|tieu de\s+)?cột\s+([A-T])(?:\s*(?:[:：]|là|la|=)\s*|\s+)(.+)$/i.exec(raw)
  if (m && !isCalcPhrase(m[2])) return writeSimple(`${m[1].toUpperCase()}1`, m[2])
  // Ghi vào cột theo chữ cái: tiêu đề trống thì ghi tiêu đề, không thì ghi ô trống đầu tiên của cột
  m = /^(?:ghi|nhập|nhap|điền|dien|đặt|dat|viết|viet)\s+(.+?)\s+vào\s+cột\s+([A-T])$/i.exec(raw)
  if (m && !isCalcPhrase(m[1])) {
    const c = m[2].toUpperCase().charCodeAt(0) - 64
    let r = 1
    if ((cells[key(1, c)] || '').trim()) { r = 2; while (r <= rows.value && (cells[key(r, c)] || '').trim()) r++ }
    return writeSimple(`${m[2].toUpperCase()}${r}`, m[1])
  }
  // Tạo/thêm cột theo tên: "tạo cột mặt hàng", "thêm cột mới: mặt hàng"
  m = /^(?:tạo|tao|thêm|them)\s+cột(?:\s+mới|\s+moi)?\s*(?:[:：]|là|la)?\s*(.+)$/i.exec(raw)
  if (m && !isCalcPhrase(m[1]) && !m[1].includes('=')) return writeSimple(`${colName(firstEmptyHeaderCol())}1`, m[1])
  // Tiêu đề/ghi hàng: "hàng 2: mặt hàng", "tiêu đề dòng 2 là mặt hàng", "ghi mặt hàng vào hàng 2"
  m = /^(?:ghi|nhập|nhap|điền|dien|đặt|dat|viết|viet)\s+(.+?)\s+vào\s+(?:hàng|hang|dòng|dong)\s+(\d+)$/i.exec(raw)
  if (m) return writeSimple(`A${m[2]}`, m[1])
  m = /^(?:tiêu đề\s+|tieu de\s+)?(?:hàng|hang|dòng|dong)\s+(\d+)(?:\s*(?:[:：]|là|la|=)\s*|\s+)(.+)$/i.exec(raw)
  if (m && !isCalcPhrase(m[2])) return writeSimple(`A${m[1]}`, m[2])
  // Tạo hàng mới: "thêm hàng mặt hàng", "tạo dòng mới: mặt hàng"
  m = /^(?:tạo|tao|thêm|them)\s+(?:hàng|hang|dòng|dong)(?:\s+mới|\s+moi)?\s*(?:[:：]|là|la)?\s*(.+)$/i.exec(raw)
  if (m && !isCalcPhrase(m[1])) return writeSimple(`A${firstEmptyRow()}`, m[1])
  return false
}

// Ví dụ huấn luyện tại máy: tạo bảng mẫu có sẵn công thức để người dùng/AI học theo
const exampleTable = (raw: string): boolean => {
  const cmd = stripAcc(raw)
  if (!/(tao|lap|dung).*(bang|vi du|mau)/.test(cmd) && !/bang (luong|ban hang|diem|ton kho) mau/.test(cmd)) return false
  const W = (rowsData: string[][]) => rowsData.flatMap((row, i) => row.map((value, j) => ({ cell: `${colName(j + 1)}${i + 1}`, value })))
  if (/luong/.test(cmd)) { applyAiWrites(W([
    ['Nhân viên','Lương cơ bản','Phụ cấp','Thuế','Lương thực nhận'],
    ['Nguyễn Văn A','10000000','1000000','500000','=B2+C2-D2'],
    ['Trần Thị B','12000000','1500000','700000','=B3+C3-D3'],
    ['Lê Văn C','9000000','800000','400000','=B4+C4-D4'],
    ['Tổng lương','','','','=SUM(E2:E4)']]), 'Đã tạo bảng lương mẫu: Lương thực nhận = Lương cơ bản + Phụ cấp − Thuế, kèm tổng lương.'); return true }
  if (/ban hang|doanh thu|hoa don/.test(cmd)) { applyAiWrites(W([
    ['Mặt hàng','Số lượng','Đơn giá','Thành tiền','Giảm giá 10%','Phải trả'],
    ['Áo thun','10','150000','=B2*C2','=D2*10%','=D2-E2'],
    ['Quần jean','5','350000','=B3*C3','=D3*10%','=D3-E3'],
    ['Giày','3','800000','=B4*C4','=D4*10%','=D4-E4'],
    ['Tổng doanh thu','','','','','=SUM(F2:F4)']]), 'Đã tạo bảng bán hàng mẫu: Thành tiền = Số lượng × Đơn giá, giảm giá 10%, phải trả và tổng doanh thu.'); return true }
  if (/ton kho|nhap xuat|kho/.test(cmd)) { applyAiWrites(W([
    ['Mặt hàng','Nhập','Xuất','Tồn kho'],
    ['Áo thun','100','35','=B2-C2'],['Quần jean','60','20','=B3-C3'],['Giày','40','12','=B4-C4'],
    ['Tổng tồn kho','','','=SUM(D2:D4)']]), 'Đã tạo bảng tồn kho mẫu: Tồn kho = Nhập − Xuất, kèm tổng tồn kho.'); return true }
  if (/diem|hoc sinh|xep loai/.test(cmd)) { applyAiWrites(W([
    ['Học sinh','Toán','Văn','Anh','Điểm trung bình','Xếp loại'],
    ['Nguyễn Văn A','8','7','9','=AVERAGE(B2:D2)','=IF(E2>=8,"Giỏi",IF(E2>=6.5,"Khá",IF(E2>=5,"Trung bình","Yếu")))'],
    ['Trần Thị B','9','8','8','=AVERAGE(B3:D3)','=IF(E3>=8,"Giỏi",IF(E3>=6.5,"Khá",IF(E3>=5,"Trung bình","Yếu")))'],
    ['Lê Văn C','5','6','4','=AVERAGE(B4:D4)','=IF(E4>=8,"Giỏi",IF(E4>=6.5,"Khá",IF(E4>=5,"Trung bình","Yếu")))']]),
    'Đã tạo bảng điểm mẫu: Điểm trung bình = AVERAGE(Toán:Văn:Anh), Xếp loại bằng IF Giỏi/Khá/Trung bình/Yếu.'); return true }
  return false
}

// Lớp 1: lệnh tính toán phổ biến
const localAiCommand = (raw: string): boolean => {
  if (exampleTable(raw)) return true
  if (simpleLocalCommand(raw)) return true
  const cmd = stripAcc(raw)
  const col = findCol(cmd); if (!col) return false
  const L = colName(col.c), range = `${L}${col.first}:${L}${col.last}`
  const labelCol = col.c > 1 ? colName(col.c - 1) : 'A'
  const outRow = col.last + 1
  const agg: [RegExp, string, string][] = [
    [/\b(tong|cong tat ca|sum)\b/, 'SUM', 'Tổng'],
    [/\b(trung binh|average|avg)\b/, 'AVERAGE', 'Trung bình'],
    [/\b(lon nhat|cao nhat|max)\b/, 'MAX', 'Lớn nhất'],
    [/\b(nho nhat|thap nhat|min)\b/, 'MIN', 'Nhỏ nhất'],
    [/\b(dem|so luong dong|count)\b/, 'COUNT', 'Số dòng'],
  ]
  const mentioned = numericCols().filter(x => x.header && stripAcc(x.header).split(/\s+/).some(w => w.length >= 3 && cmd.includes(w)))
    .sort((a, b) => cmd.indexOf(stripAcc(a.header).split(/\s+/)[0]) - cmd.indexOf(stripAcc(b.header).split(/\s+/)[0]))
  // Xếp loại theo điểm: "xếp loại theo điểm trung bình"
  if (/xep loai/.test(cmd)) {
    const score = mentioned.find(x => /diem/.test(stripAcc(x.header))) || col
    const newC = Math.min(20, Math.max(...numericCols().map(x => x.c)) + 1); if (newC > cols.value) cols.value = newC
    const L2 = colName(score.c)
    const writes = [{ cell: `${colName(newC)}1`, value: 'Xếp loại' }]
    for (let r = score.first; r <= score.last; r++) writes.push({ cell: `${colName(newC)}${r}`, value: `=IF(${L2}${r}>=8,"Giỏi",IF(${L2}${r}>=6.5,"Khá",IF(${L2}${r}>=5,"Trung bình","Yếu")))` })
    applyAiWrites(writes, `AI đã xếp loại theo cột ${score.header || L2} vào cột ${colName(newC)}.`)
    return true
  }
  // Trung bình theo hàng, vd "điểm trung bình các môn toán văn anh"
  if (/trung binh/.test(cmd) && (mentioned.length >= 2 || /cac mon|theo hang|tung hoc sinh/.test(cmd))) {
    const list = mentioned.length >= 2 ? mentioned : numericCols().filter(x => x.c > 1)
    if (list.length >= 2) {
      const newC = Math.min(20, Math.max(...numericCols().map(x => x.c)) + 1); if (newC > cols.value) cols.value = newC
      const first = Math.max(...list.map(x => x.first)), last = Math.min(...list.map(x => x.last))
      const writes = [{ cell: `${colName(newC)}1`, value: 'Điểm trung bình' }]
      for (let r = first; r <= last; r++) writes.push({ cell: `${colName(newC)}${r}`, value: `=AVERAGE(${list.map(x => `${colName(x.c)}${r}`).join(':')})`.replace(/:([A-Z]\d+:)/g, ':$1') })
      // AVERAGE chỉ nhận 1 vùng: nếu các cột liền nhau dùng vùng, không thì cộng chia
      for (let i = 1; i < writes.length; i++) { const r = first + i - 1; const contiguous = list.every((x, j) => j === 0 || x.c === list[j - 1].c + 1); writes[i].value = contiguous ? `=AVERAGE(${colName(list[0].c)}${r}:${colName(list[list.length - 1].c)}${r})` : `=(${list.map(x => `${colName(x.c)}${r}`).join('+')})/${list.length}` }
      applyAiWrites(writes, `AI đã tính trung bình theo hàng vào cột ${colName(newC)}.`)
      return true
    }
  }
  // Nhân/trừ/chia/cộng hai cột theo từng hàng, vd "thành tiền = số lượng nhân đơn giá"
  const opM = /(nhan|tru|chia|cong)/.exec(cmd)
  const headers = mentioned
  if (opM && headers.length >= 2 && !/\btong\b/.test(cmd)) {
    const [a, b] = headers; const op = { nhan: '*', tru: '-', chia: '/', cong: '+' }[opM[1]] as string
    const newC = Math.min(20, Math.max(...numericCols().map(x => x.c)) + 1); if (newC > cols.value) cols.value = newC
    const first = Math.max(a.first, b.first), last = Math.min(a.last, b.last)
    const titleM = /tính\s+(.+?)(?:\s*=|\s+bằng\b|$)/i.exec(raw) || /tinh\s+(.+?)(?:\s*=|\s+bang\b|$)/.exec(cmd)
    const writes = [{ cell: `${colName(newC)}1`, value: titleM ? titleM[1].trim().replace(/\b\w/g, ch => ch.toUpperCase()) : 'Kết quả' }]
    for (let r = first; r <= last; r++) writes.push({ cell: `${colName(newC)}${r}`, value: `=${colName(a.c)}${r}${op}${colName(b.c)}${r}` })
    applyAiWrites(writes, `AI đã ghi công thức cột ${colName(newC)}: ${colName(a.c)}${op}${colName(b.c)} cho ${last - first + 1} hàng.`)
    return true
  }
  // Phần trăm của một cột, vd "tính thuế 10% cột lương"
  const pctM = /(\d+(?:[.,]\d+)?)\s*%/.exec(raw)
  if (pctM && /(tinh|thue|giam|phan tram|%)/.test(cmd) && !agg.some(([re]) => re.test(cmd))) {
    const newC = Math.min(20, Math.max(...numericCols().map(x => x.c)) + 1); if (newC > cols.value) cols.value = newC
    const writes = [{ cell: `${colName(newC)}1`, value: /giam/.test(cmd) ? `Sau giảm ${pctM[1]}%` : /sau thue/.test(cmd) ? `Sau thuế ${pctM[1]}%` : `${pctM[1]}% ${col.header || L}` }]
    for (let r = col.first; r <= col.last; r++) writes.push({ cell: `${colName(newC)}${r}`, value: /giam/.test(cmd) ? `=${L}${r}*(1-${pctM[1].replace(',', '.')}%)` : /sau thue/.test(cmd) ? `=${L}${r}*(1+${pctM[1].replace(',', '.')}%)` : `=${L}${r}*${pctM[1].replace(',', '.')}%` })
    applyAiWrites(writes, `AI đã ghi công thức ${pctM[1]}% cột ${col.header || L} vào cột ${colName(newC)}.`)
    return true
  }
  for (const [re, fn, label] of agg) {
    if (!re.test(cmd)) continue
    const writes = [{ cell: `${labelCol}${outRow}`, value: `${label}${col.header ? ' ' + col.header : ''}` }, { cell: `${L}${outRow}`, value: `=${fn}(${range})` }]
    applyAiWrites(writes, `AI đã ghi công thức vào ô ${L}${outRow}:`)
    return true
  }
  return false
}
// Lớp 2: gọi AI chung, nhận JSON ô/công thức rồi ghi vào bảng
const aiRun = async () => {
  const raw = aiCmd.value.trim(); if (!raw || aiBusy.value) return
  const wantsSample = /tạo bảng .*mẫu|tao bang .*mau/i.test(raw)
  const hasData = Object.values(cells).some(v => String(v).trim())
  if (wantsSample && hasData && !confirm('Tạo bảng mẫu có thể ghi đè dữ liệu hiện tại. Bạn vẫn có nút Hoàn tác lần AI vừa ghi sau khi tạo. Tiếp tục?')) return
  if (localAiCommand(raw)) return
  aiBusy.value = true; aiResult.value = 'AI đang đọc bảng và tính…'
  const data: string[] = []
  for (let r = 1; r <= rows.value; r++) { const row: string[] = []; for (let c = 1; c <= cols.value; c++) { const v = cells[key(r, c)]; if (v) row.push(`${key(r, c)}=${v}`) } if (row.length) data.push(row.join(' | ')) }
  try {
    const reply = await askAiText(
      'Bạn là AI bảng tính. Bảng hiện tại (ô=giá trị, công thức bắt đầu bằng =):\n' + data.join('\n') +
      `\nVí dụ huấn luyện (học cách ghi công thức, không chép nguyên ô nếu bảng khác):\n- Bảng lương: Lương thực nhận = Lương cơ bản + Phụ cấp − Thuế, vd E2 =B2+C2-D2; Tổng lương =SUM(E2:E4).\n- Bán hàng: Thành tiền = Số lượng × Đơn giá, vd D2 =B2*C2; Giảm giá 10% =D2*10%; Phải trả =D2-E2; Tổng doanh thu =SUM(F2:F4).\n- Thuế: Thuế 10% =B2*10%; Giá sau thuế =B2*(1+10%). Giảm giá: Sau giảm =B2*(1-10%).\n- Tồn kho: Tồn kho = Nhập − Xuất, vd D2 =B2-C2.\n- Điểm: Điểm trung bình =AVERAGE(B2:D2); Xếp loại =IF(E2>=8,"Giỏi",IF(E2>=6.5,"Khá",IF(E2>=5,"Trung bình","Yếu"))).\nLệnh của người dùng: "${raw}"\nHãy thực hiện lệnh bằng cách ghi giá trị/công thức vào ô. Ưu tiên ghi công thức Excel (=SUM, =AVERAGE, =MAX, =MIN, =COUNT, =A1*B1...) để bảng tự tính, đặt kết quả ở hàng trống ngay dưới dữ liệu hoặc cột trống bên phải, kèm ô nhãn tiếng Việt.\nChỉ trả về JSON đúng dạng {"message":"giải thích ngắn tiếng Việt","writes":[{"cell":"B6","value":"=SUM(B2:B5)"}]} không markdown, không chữ nào khác.`)
    const jsonM = /\{[\s\S]*\}/.exec(reply)
    const parsed = jsonM ? JSON.parse(jsonM[0]) : null
    const writes = Array.isArray(parsed?.writes) ? parsed.writes.filter((w: any) => /^[A-T]\d+$/i.test(w?.cell || '') && typeof w?.value === 'string') : []
    if (!writes.length) { aiResult.value = reply || 'AI chưa làm được lệnh này, bạn thử nói rõ hơn ạ.' }
    else applyAiWrites(writes, parsed.message || 'AI đã ghi vào bảng:')
  } catch { aiResult.value = 'AI đang bận, bạn thử lại sau ít phút ạ.' }
  aiBusy.value = false
}
const exportCsv = () => {
  const lines: string[] = []
  for (let r = 1; r <= rows.value; r++) {
    const row: string[] = []
    for (let c = 1; c <= cols.value; c++) row.push(`"${display(r, c).replace(/"/g, '""')}"`)
    lines.push(row.join(','))
  }
  const url = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv' }))
  const a = document.createElement('a'); a.href = url; a.download = 'bang-tinh.csv'; a.click(); URL.revokeObjectURL(url)
}
</script>

<style lang="scss" scoped>
.sheet-app{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;background:#f3f5f9}
.sheet-bar{display:flex;align-items:center;gap:14px;height:40px;padding:0 12px;background:#fff;border-bottom:1px solid #e2e8f0;box-sizing:border-box}
.icon-btn{border:0;background:transparent;font-size:18px;color:#64748b;cursor:pointer;height:30px;padding:0 10px;border-radius:6px}
.sheet-title{font-size:14px;font-weight:500;color:#334155}.spacer{flex:1}
.btn{border:1px solid #cbd5e1;background:#fff;color:#334155;font-weight:600;height:30px;padding:0 14px;border-radius:6px;cursor:pointer;font-size:13px}
.btn.primary{background:#16a34a;color:#fff;border-color:#16a34a}
.sheet-tabs{display:flex;gap:8px;background:#f8fafc;border-bottom:1px solid #e2e8f0;padding:0 14px;font-size:13px}
.sheet-tabs .tab{padding:8px 14px;background:#fff;border-top:2px solid #16a34a;font-weight:600}
.sheet-tabs{align-items:center}.sheet-tabs .tab{cursor:pointer;display:flex;align-items:center;gap:8px;border-top:2px solid transparent;color:#64748b}.sheet-tabs .tab.active{border-top-color:#16a34a;color:#111827}.tab-x{border:0;background:transparent;color:#64748b;cursor:pointer;font-size:15px;line-height:1;padding:2px 4px;border-radius:4px}.tab-x:hover{background:#fee2e2;color:#dc2626}.sheet-tabs .plus{border:0;background:transparent;padding:8px;color:#64748b;cursor:pointer;font-size:16px}.sheet-tabs .plus:hover{color:#16a34a}
.formula-bar{display:flex;gap:10px;align-items:center;background:#fff;border-bottom:1px solid #e2e8f0;padding:6px 14px}
.formula-bar span{font-style:italic;color:#64748b}
.formula-bar input{flex:1;height:30px;border:1px solid #cbd5e1;border-radius:6px;padding:0 10px}
.sheet-main{flex:1;display:flex;min-height:0;overflow:auto}
table{border-collapse:collapse;background:#fff;height:fit-content}
th,td{border:1px solid #e2e8f0;min-width:110px;height:30px;padding:0 8px;font-size:13px;text-align:left}
thead th,tbody th{background:#f8fafc;color:#64748b;text-align:center;min-width:44px}
td.active{outline:2px solid #16a34a;outline-offset:-2px}
td input{width:100%;border:0;outline:0;font:inherit}
.sheet-panel{width:270px;background:#fff;border-left:1px solid #e2e8f0;padding:16px;margin-left:auto}
.panel-tabs{display:flex;gap:18px;border-bottom:1px solid #e2e8f0;padding-bottom:10px;font-size:14px}
.panel-tabs .active{color:#16a34a;font-weight:700;border-bottom:2px solid #16a34a;padding-bottom:8px}
.sheet-panel h4{font-size:12px;letter-spacing:.08em;margin:20px 0 8px}
.sheet-panel p{font-size:13px;color:#64748b;line-height:1.55}
.ai-btn{width:100%;border:0;background:linear-gradient(90deg,#16a34a,#06b6d4);color:#fff;font-weight:700;padding:11px;border-radius:8px;cursor:pointer}
.ai-result{margin-top:9px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:10px;font-size:13px;line-height:1.6;white-space:pre-wrap;color:#14532d}

.ai-cmd{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:8px;padding:9px;font:inherit;font-size:13px;resize:vertical;margin-bottom:8px}
.ai-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.ai-chips button{border:1px solid #bbf7d0;background:#f0fdf4;color:#166534;border-radius:999px;padding:4px 10px;font-size:12px;cursor:pointer}
.ai-btn.alt{background:#fff;color:#16a34a;border:1px solid #16a34a}
.ai-undo{width:100%;margin-top:7px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-weight:600;padding:8px;border-radius:8px;cursor:pointer;font-size:13px}
td.ai-wrote{background:#dcfce7;box-shadow:inset 0 0 0 2px #16a34a}

/* Icon Trang chủ đồng nhất toàn Office: nút xanh nổi bật, cùng icon nhà/cỡ/màu/vị trí đầu thanh trên */
.home-btn.icon-btn{width:31px;height:31px;flex:none;display:grid;place-items:center;padding:0;border:1px solid #1559b8;border-radius:9px;background:#1559b8;color:#fff;cursor:pointer;box-shadow:none}
.home-btn.icon-btn:hover{background:#0f47a0;border-color:#0f47a0;color:#fff}
.home-btn.icon-btn .ms{font-family:'Material Symbols Outlined';font-weight:400;font-style:normal;font-size:22px;line-height:1;letter-spacing:normal;text-transform:none;display:inline-block;white-space:nowrap;direction:ltr;-webkit-font-smoothing:antialiased;font-variation-settings:'FILL' 1,'wght' 500,'GRAD' 0,'opsz' 24}
/* Header đồng bộ chiều cao 48px như trang PPT/Slide */
.sheet-bar{height:48px;min-height:48px;box-sizing:border-box;align-items:center}

/* Tên file cạnh icon home đồng bộ font/màu/size như trang PPT: Segoe UI 14px, đậm 600, màu #333 */
.sheet-title{font-family:'Segoe UI',Arial,sans-serif;font-size:14px;font-weight:600;color:#333}
</style>
