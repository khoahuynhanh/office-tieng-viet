<template>
  <div class="tools-app">
    <header class="tools-bar">
      <button class="icon-btn home-btn" title="Trang chủ" @click="$emit('home')"><span class="ms">home</span></button>
      <div class="tools-title">Hộp công cụ</div>
    </header>
    <main class="tools-main">
      <h1>Hộp công cụ hay</h1>
      <p class="sub">QR, nén ảnh, dịch thuật, tóm tắt, đếm từ, mật khẩu, đổi đơn vị — dùng ngay, miễn phí.</p>
      <div class="grid">
        <section class="card">
          <h3>▦ Tạo mã QR</h3>
          <input v-model="qrText" placeholder="Nhập link hoặc nội dung" />
          <img v-if="qrText" :src="`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(qrText)}`" alt="QR" />
          <p>Lưu ý: mã QR được tạo qua dịch vụ api.qrserver.com, nội dung bạn nhập sẽ được gửi tới dịch vụ đó. Không nhập thông tin bí mật.</p>
        </section>
        <section class="card">
          <h3>🖼 Nén ảnh</h3>
          <label class="btn">Chọn ảnh<input type="file" accept="image/*" hidden @change="compress" /></label>
          <p>{{ compressInfo }}</p>
          <a v-if="compressUrl" :href="compressUrl" download="anh-da-nen.jpg" class="btn">Tải ảnh đã nén</a>
        </section>
        <section class="card wide">
          <h3>✦ AI dịch thuật và tóm tắt</h3>
          <textarea v-model="aiText" rows="4" placeholder="Dán nội dung cần dịch hoặc tóm tắt"></textarea>
          <div class="row">
            <button class="btn" :disabled="aiBusy" @click="aiRun('translate')">Dịch sang tiếng Anh</button>
            <button class="btn" :disabled="aiBusy" @click="aiRun('summary')">Tóm tắt</button>
            <button class="btn" :disabled="aiBusy" @click="aiRun('rewrite')">Viết lại hay hơn</button>
          </div>
          <div class="result" v-if="aiResult">{{ aiResult }}</div>
        </section>
        <section class="card">
          <h3>T Đếm từ</h3>
          <textarea v-model="countText" rows="4" placeholder="Nhập văn bản"></textarea>
          <p>{{ words }} từ · {{ countText.length }} ký tự · {{ sentences }} câu</p>
        </section>
        <section class="card">
          <h3>🔐 Tạo mật khẩu mạnh</h3>
          <input v-model="password" :type="showPassword ? 'text' : 'password'" readonly autocomplete="off" />
          <button class="btn" @click="genPassword">Tạo mật khẩu mới</button> <button class="btn" @click="showPassword = !showPassword">{{ showPassword ? 'Ẩn' : 'Hiện' }}</button> <button class="btn" @click="copyPassword">Sao chép</button><p>{{ passwordInfo }}</p>
        </section>
        <section class="card">
          <h3>⇄ Đổi đơn vị</h3>
          <input v-model.number="meters" type="number" placeholder="Mét" />
          <p>{{ meters.toLocaleString('vi-VN') }} m = {{ (meters / 1000).toLocaleString('vi-VN') }} km = {{ (meters * 100).toLocaleString('vi-VN') }} cm</p>
          <input v-model.number="kg" type="number" step="any" placeholder="Kilôgam" />
          <p>{{ kg.toLocaleString('vi-VN') }} kg = {{ (kg * 1000).toLocaleString('vi-VN') }} g = {{ (kg * 2.20462).toLocaleString('vi-VN', {maximumFractionDigits:2}) }} lb</p>
        </section>
        <section class="card">
          <h3>％ Tính phần trăm</h3>
          <input v-model.number="percent" type="number" placeholder="Phần trăm" />
          <input v-model.number="total" type="number" placeholder="Của số" />
          <p>{{ percent }}% của {{ total }} = <b>{{ (percent * total / 100).toLocaleString('vi-VN') }}</b></p>
        </section>
        <section class="card">
          <h3>🎨 Bảng màu</h3>
          <div class="colors"><span v-for="c in colors" :key="c" :style="{ background: c }" @click="copyColor(c)">{{ c }}</span></div>
          <p>{{ colorInfo }}</p>
        </section>
      </div>
    </main>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { askAiText } from '@/utils/ai'
defineEmits<{ (e: 'home'): void }>()
const qrText = ref('https://khoahuynhanh.github.io/office-tieng-viet/')
const compressInfo = ref('Chọn ảnh để nén nhẹ hơn.'); const compressUrl = ref('')
const compress = (e: Event) => {
  const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return
  const img = new Image(); img.onload = () => {
    const canvas = document.createElement('canvas'); const scale = Math.min(1, 1600 / img.width)
    canvas.width = img.width * scale; canvas.height = img.height * scale
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
    canvas.toBlob(b => { if (b) { compressUrl.value = URL.createObjectURL(b); compressInfo.value = `Gốc ${(f.size / 1024).toFixed(0)} KB → nén ${(b.size / 1024).toFixed(0)} KB` } }, 'image/jpeg', 0.78)
  }
  img.src = URL.createObjectURL(f)
}
const aiText = ref(''); const aiResult = ref(''); const aiBusy = ref(false)
const aiRun = async (mode: string) => {
  if (!aiText.value.trim()) return
  aiBusy.value = true
  const prompts: Record<string, string> = {
    translate: 'Dịch nội dung sau sang tiếng Anh tự nhiên, chỉ trả bản dịch, không markdown:',
    summary: 'Tóm tắt nội dung sau bằng tiếng Việt, ngắn gọn, gạch đầu dòng, không markdown:',
    rewrite: 'Viết lại nội dung sau bằng tiếng Việt hay hơn, chuyên nghiệp hơn, không markdown:',
  }
  try { aiResult.value = await askAiText(`${prompts[mode]}
${aiText.value.slice(0, 6000)}`) }
  catch (e: any) { aiResult.value = e?.message || 'AI chưa trả lời được ạ.' }
  aiBusy.value = false
}
const countText = ref('')
const words = computed(() => countText.value.trim() ? countText.value.trim().split(/\s+/).length : 0)
const sentences = computed(() => countText.value.split(/[.!?]+/).filter(s => s.trim()).length)
const password = ref('')
const showPassword = ref(false)
const genPassword = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*'
  const rand = new Uint32Array(16)
  crypto.getRandomValues(rand)
  password.value = Array.from(rand, n => chars[n % chars.length]).join('')
}
genPassword()
const passwordInfo = ref('')
const copyPassword = async () => { await navigator.clipboard.writeText(password.value); passwordInfo.value = 'Đã sao chép mật khẩu.' }
const meters = ref(1000); const kg = ref(1); const percent = ref(10); const total = ref(1000000)
const colors = ['#2563eb', '#16a34a', '#dc2626', '#f59e0b', '#7c3aed', '#06b6d4', '#ec4899', '#0f172a']
const colorInfo = ref('Bấm màu để sao chép mã.')
const copyColor = async (c: string) => { await navigator.clipboard.writeText(c); colorInfo.value = `Đã sao chép ${c}` }
</script>

<style lang="scss" scoped>
.tools-app{position:fixed;inset:0;z-index:9000;overflow:auto;background:linear-gradient(180deg,#f8fafc,#eef2ff)}
.tools-bar{display:flex;align-items:center;gap:14px;height:40px;padding:0 12px;background:#fff;border-bottom:1px solid #e2e8f0;position:sticky;top:0}
.icon-btn{border:0;background:transparent;font-size:18px;color:#64748b;cursor:pointer}
.tools-title{font-size:14px;font-weight:600;color:#334155}
.tools-main{max-width:1100px;margin:0 auto;padding:36px 20px 60px}
h1{font-size:42px;margin:0;color:#0f172a}.sub{color:#64748b;font-size:16px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px;margin-top:26px}
.card{background:#fff;border:1px solid #e2e8f0;border-radius:18px;padding:20px;box-shadow:0 10px 30px rgba(15,23,42,.06)}
.card.wide{grid-column:span 2}
.card h3{margin:0 0 14px;color:#0f172a}
.card input,.card textarea{width:100%;border:1px solid #cbd5e1;border-radius:9px;padding:10px;font:inherit;font-size:14px;box-sizing:border-box;margin-bottom:10px;resize:vertical}
.card img{display:block;margin:8px auto;border-radius:10px}
.card p{color:#64748b;font-size:14px;line-height:1.6}
.btn{display:inline-flex;border:0;background:#2563eb;color:#fff;font-weight:700;padding:10px 16px;border-radius:9px;cursor:pointer;font-size:14px;text-decoration:none}
.row{display:flex;gap:9px;flex-wrap:wrap}
.result{margin-top:12px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:12px;white-space:pre-wrap;line-height:1.65;font-size:14px;color:#1e3a8a}
.colors{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.colors span{height:52px;border-radius:10px;color:#fff;font-size:11px;display:flex;align-items:flex-end;padding:6px;cursor:pointer}

/* Icon Trang chủ đồng nhất toàn Office: nút xanh nổi bật, cùng icon nhà/cỡ/màu/vị trí đầu thanh trên */
.home-btn.icon-btn{width:31px;height:31px;flex:none;display:grid;place-items:center;padding:0;border:1px solid #1559b8;border-radius:9px;background:#1559b8;color:#fff;cursor:pointer;box-shadow:none}
.home-btn.icon-btn:hover{background:#0f47a0;border-color:#0f47a0;color:#fff}
.home-btn.icon-btn .ms{font-family:'Material Symbols Outlined';font-weight:400;font-style:normal;font-size:22px;line-height:1;letter-spacing:normal;text-transform:none;display:inline-block;white-space:nowrap;direction:ltr;-webkit-font-smoothing:antialiased;font-variation-settings:'FILL' 1,'wght' 500,'GRAD' 0,'opsz' 24}
/* Header đồng bộ chiều cao 48px như trang PPT/Slide */
.tools-bar{height:48px;min-height:48px;box-sizing:border-box;align-items:center}

/* Tên file cạnh icon home đồng bộ font/màu/size như trang PPT: Segoe UI 14px, đậm 600, màu #333 */
.tools-title{font-family:'Segoe UI',Arial,sans-serif;font-size:14px;font-weight:600;color:#333}
</style>
