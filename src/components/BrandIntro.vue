<template>
  <div class="home">
    <div v-if="loading" class="home-loading" role="status">Đang mở Office Tiếng Việt…</div>
    <iframe
      class="home-frame"
      :src="homeSrc"
      title="Office Tiếng Việt"
      @load="loading = false"
    />
  </div>
</template>

<script lang="ts" setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

type AppKey = 'slide' | 'word' | 'sheet' | 'pdf' | 'tools'
type EditorKey = 'slideapp' | 'wordapp' | 'sheetapp' | 'pdfapp' | 'tools'
// Trang chính bấm module là vào thẳng editor, bỏ qua trang giới thiệu (landing).
const EDITOR: Record<AppKey, EditorKey> = { slide: 'slideapp', word: 'wordapp', sheet: 'sheetapp', pdf: 'pdfapp', tools: 'tools' }
const emit = defineEmits<{ (e: 'choose', app: EditorKey): void }>()
const loading = ref(true)
// Phiên bản theo thời điểm mở trang: iframe luôn tải home-stitch.html mới nhất,
// không bị cache giữ bản cũ (nút/chữ cũ) và không bắt người dùng Ctrl+F5.
const homeSrc = `${import.meta.env.BASE_URL}home-stitch.html?v=${Date.now()}`

const onMessage = (event: MessageEvent) => {
  if (event.origin !== location.origin) return
  const data = event.data as { type?: string; app?: AppKey } | null
  if (!data || data.type !== 'office-choose') return
  if (data.app && ['slide', 'word', 'sheet', 'pdf', 'tools'].includes(data.app)) {
    emit('choose', EDITOR[data.app])
  }
}

onMounted(() => window.addEventListener('message', onMessage))
onBeforeUnmount(() => window.removeEventListener('message', onMessage))
</script>

<style scoped>
.home {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: #091540;
}
.home-loading {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: #dbeafe;
  font: 600 16px "Segoe UI", Arial, sans-serif;
}
.home-frame {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
  background: #091540;
}
</style>
