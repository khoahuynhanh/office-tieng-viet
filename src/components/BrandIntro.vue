<template>
  <div class="home">
    <iframe
      class="home-frame"
      :src="homeSrc"
      title="Office Tiếng Việt"
    />
  </div>
</template>

<script lang="ts" setup>
import { onBeforeUnmount, onMounted } from 'vue'

type AppKey = 'slide' | 'word' | 'sheet' | 'pdf' | 'tools'
const emit = defineEmits<{ (e: 'choose', app: AppKey): void }>()
// Phiên bản theo thời điểm mở trang: iframe luôn tải home-stitch.html mới nhất,
// không bị cache giữ bản cũ (nút/chữ cũ) và không bắt người dùng Ctrl+F5.
const homeSrc = `${import.meta.env.BASE_URL}home-stitch.html?v=${Date.now()}`

const onMessage = (event: MessageEvent) => {
  const data = event.data as { type?: string; app?: AppKey } | null
  if (!data || data.type !== 'office-choose') return
  if (data.app && ['slide', 'word', 'sheet', 'pdf', 'tools'].includes(data.app)) {
    emit('choose', data.app)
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
.home-frame {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
  background: #091540;
}
</style>
