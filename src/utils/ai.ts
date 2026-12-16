// AI dùng chung toàn Office Tiếng Việt — bản quyền Huỳnh Anh Khoa.
// Gắn key 1 lần (Slide/Word/Bảng tính/PDF/Công cụ đều mở cùng hộp này),
// lưu localStorage 'office-ai-settings' trên máy người dùng, dùng chung mọi phần.
// Không key: AI miễn phí Pollinations. Có key Gemini/Muse: gọi thật bằng key.
// Tự động dự phòng (mặc định bật): Gemini/Muse lỗi máy chủ 5xx, hết quota 429,
// mạng hoặc quá thời gian chờ thì tự chuyển AI miễn phí Pollinations làm tiếp
// trong im lặng (không băng thông báo làm phiền). Mỗi lần dùng AI đều thử nhà
// cung cấp chính trước nên có quota lại là tự dùng Gemini ngay; trạng thái chỉ
// hiện nhỏ trong hộp Cài đặt AI. Key sai/bị từ chối/mô hình không tồn tại thì báo lỗi,
// không tự chuyển để chủ biết mà sửa key.
import { reactive } from 'vue'

export type AiProvider = 'free' | 'gemini' | 'muse'
export const AI_DEFAULT_MODELS: Record<string, string> = {
  free: 'AI miễn phí (Pollinations)',
  gemini: 'gemini-3.8-flash',
  muse: 'claude-3-5-haiku-latest',
}
export interface AiSettings { provider: AiProvider; model: string; key: string; tone: string; autoFallback: boolean }

function loadSettings(): AiSettings {
  const base: AiSettings = { provider: 'free', model: AI_DEFAULT_MODELS.free, key: '', tone: 'chuyên nghiệp', autoFallback: true }
  try {
    const saved = JSON.parse(localStorage.getItem('office-ai-settings') || 'null')
    if (saved?.provider) {
      const s = { ...base, ...saved } as AiSettings
      if (s.provider === 'gemini' && s.model === 'gemini-2.0-flash') s.model = AI_DEFAULT_MODELS.gemini // tự nâng mô hình cũ
      if (!s.model || (s.model === AI_DEFAULT_MODELS.free && s.provider !== 'free')) s.model = AI_DEFAULT_MODELS[s.provider] || AI_DEFAULT_MODELS.free
      if (typeof s.autoFallback !== 'boolean') s.autoFallback = true // cài đặt cũ chưa có ô này: mặc định bật
      return s
    }
  } catch { /* bỏ qua */ }
  return base
}
// Một đối tượng dùng chung: mọi phần import cùng settings này.
export const aiSettings = reactive<AiSettings>(loadSettings())
export function saveAiSettings() {
  try {
    // Key trống không được ghi đè mất key đã lưu trên máy.
    if (aiSettings.provider !== 'free' && !aiSettings.key.trim()) {
      const old = JSON.parse(localStorage.getItem('office-ai-settings') || 'null')
      if (old?.key?.trim()) aiSettings.key = old.key
    }
    localStorage.setItem('office-ai-settings', JSON.stringify({ ...aiSettings }))
  } catch { /* bỏ qua */ }
}
export function aiLabel(): string {
  return aiSettings.provider === 'free'
    ? 'AI miễn phí (Pollinations)'
    : (aiSettings.provider === 'gemini' ? 'Gemini' : 'Muse') + ' · mô hình ' + aiSettings.model
}

function aiErrorMessage(provider: string, status: number, detail: string): string {
  const name = provider === 'gemini' ? 'Gemini' : provider === 'muse' ? 'Muse' : 'AI miễn phí'
  if (provider === 'free' && (status === 400 || status === 402 || status === 429)) return '✗ AI miễn phí hết lượt tạm thời (giới hạn 1 lượt/45 giây mỗi mạng, không phải lỗi key). Bạn chờ khoảng 1 phút rồi thử lại.'
  if (status === 400 && /api key|api_key|invalid/i.test(detail)) return '✗ Key ' + name + ' không đúng hoặc đã bị thu hồi. Bạn mở Cài đặt AI kiểm tra lại key rồi bấm Kiểm tra key.'
  if (status === 401 || status === 403) return '✗ Key ' + name + ' bị từ chối (sai key hoặc chưa bật quyền). Bạn mở Cài đặt AI kiểm tra lại key.'
  if (status === 404) return '✗ Mô hình "' + aiSettings.model + '" không tồn tại với key này. Bạn mở Cài đặt AI đổi mô hình khác rồi kiểm tra lại.'
  if (status === 429) return '✗ ' + name + ' báo hết hạn mức (quota) hoặc gọi quá nhanh. Bạn chờ ít phút hoặc kiểm tra gói của key.'
  if (status >= 500) return '✗ Máy chủ ' + name + ' đang lỗi (HTTP ' + status + '), thử lại sau ít phút.'
  return '✗ ' + name + ' báo lỗi HTTP ' + status + (detail ? ': ' + detail.slice(0, 160) : '')
}

// Lỗi gọi AI kèm mã HTTP để phân biệt key sai (không dự phòng)
// với lỗi máy chủ/quota/mạng (được tự chuyển AI miễn phí).
class AiCallError extends Error {
  status: number
  constructor(message: string, status = 0) { super(message); this.status = status }
}
function isFallbackEligible(e: any): boolean {
  if (e instanceof AiCallError) return e.status === 429 || e.status >= 500
  return e?.name === 'AbortError' || e instanceof TypeError // quá thời gian chờ / mạng
}
function fallbackReason(e: any): string {
  if (e instanceof AiCallError && e.status === 429) return 'hết hạn mức (quota)'
  if (e instanceof AiCallError && e.status >= 500) return 'máy chủ đang lỗi (HTTP ' + e.status + ')'
  if (e?.name === 'AbortError') return 'quá thời gian chờ'
  return 'không gọi được qua mạng'
}
// Trạng thái AI hiện tại (chỉ hiện nhỏ trong hộp Cài đặt AI, không băng thông báo):
// 'primary' = đang dùng Gemini/Muse, 'fallback' = đang dự phòng AI miễn phí.
export const aiStatus = reactive<{ state: 'primary' | 'fallback'; provider: string; reason: string; at: number }>(
  (() => {
    try {
      const saved = JSON.parse(localStorage.getItem('office-ai-status') || 'null')
      if (saved?.state) return saved
    } catch { /* bỏ qua */ }
    return { state: 'primary', provider: aiSettings.provider, reason: '', at: 0 }
  })(),
)
function recordAiStatus(state: 'primary' | 'fallback', provider: string, reason = '') {
  aiStatus.state = state; aiStatus.provider = provider; aiStatus.reason = reason; aiStatus.at = Date.now()
  try { localStorage.setItem('office-ai-status', JSON.stringify({ ...aiStatus })) } catch { /* bỏ qua */ }
}
export function aiStatusText(): string {
  if (aiSettings.provider === 'free') return 'Đang dùng AI miễn phí Pollinations'
  const name = aiSettings.provider === 'gemini' ? 'Gemini' : 'Muse'
  if (aiStatus.state === 'fallback' && aiStatus.provider === aiSettings.provider)
    return 'Đang dự phòng AI miễn phí (' + name + ' ' + (aiStatus.reason || 'đang lỗi') + ', sẽ tự thử lại ' + name + ' ở lần dùng sau)'
  return 'Đang dùng ' + name
}

async function callAiProvider(provider: AiProvider, prompt: string, opts: { system?: string; timeoutMs?: number; onWait?: (msg: string) => void }): Promise<string> {
  const { model, key } = aiSettings
  const full = opts.system ? opts.system + '\n\n' + prompt : prompt
  // Mỗi lượt gọi một đồng hồ riêng, không dùng chung tín hiệu hủy.
  const fetchT = async (url: string, init: RequestInit, ms: number) => {
    const c = new AbortController(); const tm = setTimeout(() => c.abort(), ms)
    try { return await fetch(url, { ...init, signal: c.signal }) } finally { clearTimeout(tm) }
  }
  try {
    if (provider === 'gemini') {
      if (!key.trim()) throw new AiCallError('Chưa nhập key Gemini. Bạn mở Cài đặt AI ở trang chủ, dán key rồi bấm Kiểm tra key.', 401)
      const m0 = (model || AI_DEFAULT_MODELS.gemini).trim()
      // Mô hình chính lỗi máy chủ 503/hết quota thì thử mô hình Gemini còn lại trước khi dự phòng.
      const models = [m0, ...['gemini-3.7-flash', 'gemini-3.8-flash'].filter(x => x !== m0)]
      let lastErr: any = null
      for (const m of models) {
        const res = await fetchT('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key.trim() },
          body: JSON.stringify({ contents: [{ parts: [{ text: full }] }], generationConfig: { temperature: 0.7 } }),
        }, opts.timeoutMs || 60000)
        const data = await res.json().catch(() => ({}))
        if (res.ok) {
          const text = (data?.candidates?.[0]?.content?.parts || []).map((x: any) => x?.text || '').join('').trim()
          if (!text) throw new AiCallError('✗ Gemini trả về trống (có thể bị chặn nội dung). Bạn thử lại hoặc đổi mô hình.')
          return text
        }
        lastErr = new AiCallError(aiErrorMessage('gemini', res.status, String(data?.error?.message || '')), res.status)
        if (res.status !== 503 && res.status !== 429 && res.status < 500) throw lastErr
      }
      throw lastErr
    }
    if (provider === 'muse') {
      if (!key.trim()) throw new AiCallError('Chưa nhập key Muse. Bạn mở Cài đặt AI ở trang chủ, dán key rồi bấm Kiểm tra key.', 401)
      const m = (model || AI_DEFAULT_MODELS.muse).trim()
      const res = await fetchT('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': key.trim(), 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify({ model: m, max_tokens: 4096, ...(opts.system ? { system: opts.system } : {}), messages: [{ role: 'user', content: prompt }] }),
      }, opts.timeoutMs || 90000)
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new AiCallError(aiErrorMessage('muse', res.status, String(data?.error?.message || '')), res.status)
      const text = (data?.content || []).map((x: any) => x?.text || '').join('').trim()
      if (!text) throw new AiCallError('✗ Muse trả về trống. Bạn thử lại hoặc đổi mô hình.')
      return text
    }
    const messages = opts.system
      ? [{ role: 'system', content: opts.system }, { role: 'user', content: prompt }]
      : [{ role: 'user', content: prompt }]
    // AI miễn phí giới hạn 1 lượt/45 giây mỗi mạng (402/429): tự chờ đúng
    // số giây máy chủ báo rồi gọi lại, tối đa 2 lần, thay vì báo lỗi ngay.
    for (let attempt = 0; ; attempt++) {
      const res = await fetchT('https://text.pollinations.ai/openai', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'openai', messages, temperature: 0.7 }),
      }, 60000)
      const data = await res.json().catch(() => ({}))
      if (res.ok) {
        const text = String(data?.choices?.[0]?.message?.content || '').trim()
        if (!text) throw new AiCallError('✗ AI miễn phí trả về trống, bạn thử lại sau ít phút.')
        return text
      }
      const detail = String(data?.error?.message || data?.error || '')
      if ((res.status === 400 || res.status === 402 || res.status === 429) && attempt < 2) {
        const m = detail.match(/retry after\s*(\d+)\s*s/i)
        const wait = Math.min(50, Math.max(5, m ? Number(m[1]) + 2 : 20))
        opts.onWait?.('AI miễn phí đang chờ lượt (giới hạn 1 lượt/45 giây), tự gọi lại sau ' + wait + ' giây…')
        await new Promise(r => setTimeout(r, wait * 1000))
        continue
      }
      if (res.status === 400 || res.status === 402 || res.status === 429)
        throw new AiCallError('✗ AI miễn phí hết lượt tạm thời (giới hạn 1 lượt/45 giây mỗi mạng). Bạn chờ khoảng 1 phút rồi thử lại, hoặc gắn key Gemini trong Cài đặt AI để không bị giới hạn.', res.status)
      throw new AiCallError(aiErrorMessage('free', res.status, detail), res.status)
    }
  } catch (e) { throw e }
}

export async function askAiText(
  prompt: string,
  opts: { system?: string; timeoutMs?: number; noFallback?: boolean; onFallback?: (msg: string) => void; onWait?: (msg: string) => void } = {},
): Promise<string> {
  const provider = aiSettings.provider
  try {
    // Luôn thử nhà cung cấp chính trước: có quota lại là tự dùng Gemini ngay.
    const text = await callAiProvider(provider, prompt, opts)
    if (provider !== 'free' && !opts.noFallback) recordAiStatus('primary', provider)
    return text
  } catch (e: any) {
    const canFallback = provider !== 'free' && aiSettings.autoFallback !== false && !opts.noFallback && isFallbackEligible(e)
    if (canFallback) {
      const name = provider === 'gemini' ? 'Gemini' : 'Muse'
      try {
        const text = await callAiProvider('free', prompt, opts)
        recordAiStatus('fallback', provider, fallbackReason(e)) // im lặng, không băng thông báo
        opts.onFallback?.(aiStatusText())
        return text
      } catch (e2: any) {
        throw new Error('✗ ' + name + ' ' + fallbackReason(e) + ', AI miễn phí dự phòng cũng không trả lời được'
          + (e2?.message ? ' (' + String(e2.message).replace(/^✗\s*/, '') + ')' : '') + ' Bạn thử lại sau ít phút.')
      }
    }
    if (e?.name === 'AbortError') throw new Error('✗ Gọi AI quá lâu (hết thời gian chờ), chủ kiểm tra mạng rồi thử lại.')
    if (e instanceof TypeError) throw new Error('✗ Không gọi được AI (mạng hoặc trình duyệt chặn). Bạn kiểm tra mạng rồi thử lại.')
    throw e
  }
}

// Kiểm tra key bằng gọi nhẹ nhất: ít token ra, thinking tối thiểu, timeout 30 giây,
// 503 tự thử lại 1 lần; gemini-3.8-flash vẫn 503 thì tự thử gemini-3.7-flash.
async function testGeminiModel(model: string, key: string): Promise<{ ok: boolean; status: number; detail: string }> {
  const thinking = /^gemini-3/.test(model) ? { thinkingConfig: { thinkingLevel: 'low' } }
    : /^gemini-2\.5/.test(model) ? { thinkingConfig: { thinkingBudget: 0 } } : {}
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 30000)
    try {
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
        method: 'POST', signal: controller.signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          contents: [{ parts: [{ text: 'OK' }] }],
          generationConfig: { temperature: 0, maxOutputTokens: 16, ...thinking },
        }),
      })
      const data = await res.json().catch(() => ({}))
      const detail = String(data?.error?.message || '')
      if (res.ok) return { ok: true, status: res.status, detail }
      if (res.status === 503 && attempt === 0) { await new Promise(r => setTimeout(r, 800)); continue }
      return { ok: false, status: res.status, detail }
    } catch (e: any) {
      if (e?.name === 'AbortError') return { ok: false, status: 0, detail: 'timeout' }
      throw e
    } finally { clearTimeout(timer) }
  }
  return { ok: false, status: 503, detail: '' }
}

export async function testAiKey(): Promise<string> {
  if (aiSettings.provider === 'gemini') {
    const key = aiSettings.key.trim()
    if (!key) throw new Error('Chưa nhập key Gemini. Bạn mở Cài đặt AI, dán key rồi bấm Kiểm tra key.')
    const wanted = (aiSettings.model || AI_DEFAULT_MODELS.gemini).trim()
    let r = await testGeminiModel(wanted, key)
    if (!r.ok && r.status === 503 && wanted === 'gemini-3.8-flash') {
      r = await testGeminiModel('gemini-3.7-flash', key)
      if (r.ok) {
        aiSettings.model = 'gemini-3.7-flash'
        return '✓ Key dùng được — gemini-3.8-flash đang lỗi 503 nên đã tự chuyển sang mô hình gemini-3.7-flash (đã trả lời). Bạn bấm Lưu cài đặt để dùng cho toàn Office.'
      }
      throw new Error('✗ Cả gemini-3.8-flash và gemini-3.7-flash đều lỗi 503 (máy chủ Gemini bận), key chưa chắc sai. Bạn thử lại sau ít phút.')
    }
    if (!r.ok) {
      if (r.detail === 'timeout') throw new Error('✗ Kiểm tra quá 30 giây chưa xong (mạng hoặc Gemini chậm). Bạn thử lại.')
      throw new Error(aiErrorMessage('gemini', r.status, r.detail))
    }
    recordAiStatus('primary', 'gemini'); return '✓ Key dùng được — Gemini · mô hình ' + wanted + ' đã trả lời. Bạn bấm Lưu cài đặt để dùng cho toàn Office.'
  }
  try {
    await askAiText('Trả lời đúng một từ: OK', { timeoutMs: 30000, noFallback: true })
  } catch (e: any) {
    if (aiSettings.provider === 'free')
      throw new Error('✗ AI miễn phí Pollinations đang bận hoặc không trả lời được. Đây không phải lỗi key (bạn đang dùng bản không cần key); thử lại sau ít phút hoặc gắn key Gemini/Muse để ổn định hơn.')
    throw e
  }
  if (aiSettings.provider !== 'free') recordAiStatus('primary', aiSettings.provider)
  return aiSettings.provider === 'free'
    ? '✓ AI miễn phí Pollinations đã trả lời. Bạn bấm Lưu cài đặt để dùng cho toàn Office.'
    : '✓ Key dùng được — ' + aiLabel() + ' đã trả lời. Bạn bấm Lưu cài đặt để dùng cho toàn Office.'
}

// Hộp Cài đặt AI dùng chung: phần nào bấm cũng mở đúng hộp này.
export function openAiSettings(onSaved?: (msg: string) => void) {
  document.getElementById('office-ai-settings-box')?.remove()
  const wrap = document.createElement('div')
  wrap.id = 'office-ai-settings-box'
  wrap.style.cssText = 'position:fixed;inset:0;z-index:20000;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;padding:16px'
  wrap.innerHTML = `
  <div style="background:#fff;border-radius:14px;max-width:420px;width:100%;padding:22px;box-shadow:0 20px 60px rgba(0,0,0,.3);font-family:system-ui,sans-serif;color:#0f172a">
    <div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0;font-size:18px">Cài đặt AI — dùng chung toàn Office</h3><button data-x style="border:0;background:none;font-size:22px;cursor:pointer;color:#64748b">×</button></div>
    <p style="font-size:13px;color:#475569;margin:8px 0 14px">Gắn key 1 lần ở đây, Slide · Word · Bảng tính · PDF · Công cụ dùng chung. Key chỉ lưu trên máy này.</p>
    <label style="display:block;font-size:13px;font-weight:600;margin-bottom:12px">Nhà cung cấp
      <select data-provider style="display:block;width:100%;margin-top:5px;padding:9px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px">
        <option value="free">AI miễn phí Pollinations (không cần key)</option>
        <option value="gemini">Gemini (key riêng)</option>
        <option value="muse">Muse (key riêng)</option>
      </select></label>
    <label style="display:block;font-size:13px;font-weight:600;margin-bottom:12px">Mô hình
      <input data-model list="office-ai-models" placeholder="Tên mô hình" style="display:block;width:100%;margin-top:5px;padding:9px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;box-sizing:border-box" />
      <datalist id="office-ai-models"></datalist></label>
    <label data-keywrap style="display:block;font-size:13px;font-weight:600;margin-bottom:12px">API key
      <input data-key type="password" placeholder="Chỉ lưu trên máy này" autocomplete="off" style="display:block;width:100%;margin-top:5px;padding:9px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;box-sizing:border-box" /></label>
    <label style="display:block;font-size:13px;font-weight:600;margin-bottom:12px">Tông giọng
      <select data-tone style="display:block;width:100%;margin-top:5px;padding:9px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px">
        <option>chuyên nghiệp</option><option>thân thiện</option><option>bán hàng</option><option>giáo dục</option>
      </select></label>
    <label style="display:flex;gap:8px;align-items:flex-start;font-size:13px;font-weight:600;margin-bottom:12px;cursor:pointer">
      <input data-fallback type="checkbox" checked style="margin-top:2px" />
      <span>Tự động dự phòng <span style="font-weight:400;color:#475569">— Gemini/Muse lỗi máy chủ, hết quota hoặc mạng thì tự chuyển AI miễn phí Pollinations làm tiếp trong im lặng, có quota lại tự dùng Gemini. Key sai vẫn báo lỗi, không tự chuyển.</span></span></label>
    <p data-status style="font-size:12px;color:#64748b;margin:0 0 12px"></p>
    <p data-msg style="font-size:13px;margin:0 0 12px;display:none"></p>
    <div style="display:flex;gap:10px;justify-content:flex-end">
      <button data-test style="border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:9px 16px;font-weight:600;cursor:pointer">Kiểm tra key</button>
      <button data-save style="border:0;background:#1d4ed8;color:#fff;border-radius:8px;padding:9px 16px;font-weight:600;cursor:pointer">Lưu cài đặt</button>
    </div>
  </div>`
  document.body.appendChild(wrap)
  const $ = (s: string) => wrap.querySelector(s) as HTMLElement
  const provider = $('[data-provider]') as HTMLSelectElement
  const model = $('[data-model]') as HTMLInputElement
  const key = $('[data-key]') as HTMLInputElement
  const tone = $('[data-tone]') as HTMLSelectElement
  const fallback = $('[data-fallback]') as HTMLInputElement
  const msg = $('[data-msg]') as HTMLParagraphElement
  const models = $('datalist') as HTMLDataListElement
  const syncFromSettings = () => {
    provider.value = aiSettings.provider; model.value = aiSettings.model
    key.value = aiSettings.key; tone.value = aiSettings.tone; fallback.checked = aiSettings.autoFallback !== false; refresh()
  }
  const refresh = () => {
    const p = provider.value as AiProvider
    model.disabled = p === 'free'
    ;($('[data-keywrap]') as HTMLElement).style.display = p === 'free' ? 'none' : 'block'
    models.innerHTML = (p === 'gemini'
      ? ['gemini-3.8-flash', 'gemini-3.7-flash', 'gemini-2.0-flash']
      : p === 'muse' ? ['claude-3-5-haiku-latest', 'claude-3-5-sonnet-latest'] : [])
      .map(m => `<option value="${m}"></option>`).join('')
  }
  const applyToSettings = () => {
    aiSettings.provider = provider.value as AiProvider
    aiSettings.model = model.value.trim() || AI_DEFAULT_MODELS[provider.value]
    aiSettings.key = key.value; aiSettings.tone = tone.value; aiSettings.autoFallback = fallback.checked
  }
  provider.onchange = () => { model.value = AI_DEFAULT_MODELS[provider.value]; msg.style.display = 'none'; refresh() }
  const close = () => wrap.remove()
  ;($('[data-x]') as HTMLButtonElement).onclick = close
  wrap.addEventListener('click', e => { if (e.target === wrap) close() })
  ;($('[data-test]') as HTMLButtonElement).onclick = async ev => {
    const btn = ev.currentTarget as HTMLButtonElement
    applyToSettings()
    btn.disabled = true; btn.textContent = 'Đang kiểm tra…'
    msg.style.display = 'block'; msg.style.color = '#475569'; msg.textContent = 'Đang kiểm tra…'
    try { msg.textContent = await testAiKey(); model.value = aiSettings.model; msg.style.color = '#15803d' }
    catch (e: any) { msg.textContent = e?.message || '✗ Kiểm tra thất bại, bạn thử lại.'; msg.style.color = '#dc2626' }
    finally { btn.disabled = false; btn.textContent = 'Kiểm tra key' }
  }
  ;($('[data-save]') as HTMLButtonElement).onclick = () => {
    applyToSettings(); saveAiSettings(); close()
    onSaved?.('Đã lưu cài đặt AI dùng chung toàn Office (' + aiLabel() + ') trên máy này.')
  }
  syncFromSettings()
  ;($('[data-status]') as HTMLElement).textContent = '● ' + aiStatusText()
}
