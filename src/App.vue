<template>
  <div v-if="appError" style="padding:24px;font:14px Arial;color:#b91c1c;white-space:pre-wrap">Lỗi mở ứng dụng: {{ appError }}</div>
  <BrandIntro v-if="appMode === 'home'" @choose="appMode = $event" />
  <SlideLanding v-else-if="appMode === 'slide'" @home="appMode = 'home'" @open="appMode = 'slideapp'" />
  <SlideEditorNew v-else-if="appMode === 'slideapp'" @home="appMode = 'home'" />
  <WordLanding v-else-if="appMode === 'word'" @home="appMode = 'home'" @open="appMode = 'wordapp'" />
  <WordEditorNew v-else-if="appMode === 'wordapp'" @home="appMode = 'home'" />
  <SheetLanding v-else-if="appMode === 'sheet'" @home="appMode = 'home'" @open="appMode = 'sheetapp'" />
  <SheetEditor v-else-if="appMode === 'sheetapp'" @home="appMode = 'home'" />
  <PdfLanding v-else-if="appMode === 'pdf'" @home="appMode = 'home'" @open="appMode = 'pdfapp'" />
  <PdfEditor v-else-if="appMode === 'pdfapp'" @home="appMode = 'home'" />
  <ToolsEditor v-else-if="appMode === 'tools'" @home="appMode = 'home'" />
</template>

<script lang="ts" setup>
import { defineAsyncComponent, h, onErrorCaptured, onMounted, ref, watch } from 'vue'
import BrandIntro from '@/components/BrandIntro.vue'

// Chỉ trang chủ nạp ngay; landing/editor tải khi người dùng bấm vào
// (tách chunk riêng, giảm mạnh JS/CSS tải ban đầu).
const Loading = {
  render: () => h('div', {
    style: 'position:fixed;inset:0;display:grid;place-items:center;background:#faf8ff;color:#0037b0;font:600 16px "Segoe UI",Arial,sans-serif',
  }, 'Đang mở…'),
}
const appError = ref('')
onErrorCaptured(e => { appError.value = String((e as Error)?.stack || e); return false })
const LoadError = {
  render: () => h('div', {
    style: 'position:fixed;inset:0;display:grid;place-items:center;background:#fff;color:#b91c1c;font:600 16px "Segoe UI",Arial,sans-serif;text-align:center;padding:24px',
  }, [
    h('div', [
      h('p', 'Trang tải chưa xong. Bấm nút dưới để tải lại bản mới nhất.'),
      h('button', {
        style: 'padding:10px 18px;border:0;border-radius:8px;background:#0037b0;color:#fff;font:600 15px Arial;cursor:pointer',
        onClick: () => { const u = new URL(location.href); u.searchParams.set('v', String(Date.now())); location.replace(u.toString()) },
      }, 'Tải lại trang'),
    ]),
  ]),
}
const lazy = (loader: () => Promise<any>) =>
  defineAsyncComponent({ loader, loadingComponent: Loading, errorComponent: LoadError, delay: 0, timeout: 20000 })

const SlideLanding = lazy(() => import('@/components/SlideLanding.vue'))
const SlideEditorNew = lazy(() => import('@/components/SlideEditorNew.vue'))
const WordLanding = lazy(() => import('@/components/WordLanding.vue'))
const WordEditorNew = lazy(() => import('@/components/WordEditorNew.vue'))
const SheetLanding = lazy(() => import('@/components/SheetLanding.vue'))
const SheetEditor = lazy(() => import('@/components/SheetEditor.vue'))
const PdfLanding = lazy(() => import('@/components/PdfLanding.vue'))
const PdfEditor = lazy(() => import('@/components/PdfEditor.vue'))
const ToolsEditor = lazy(() => import('@/components/ToolsEditor.vue'))

type AppMode = 'home' | 'slide' | 'word' | 'sheet' | 'pdf' | 'tools' | 'slideapp' | 'wordapp' | 'sheetapp' | 'pdfapp'
const requestedApp = new URLSearchParams(location.search).get('app')
const appMode = ref<AppMode>(
  requestedApp && ['slide', 'word', 'sheet', 'pdf', 'tools', 'slideapp', 'wordapp', 'sheetapp', 'pdfapp'].includes(requestedApp)
    ? (requestedApp as AppMode)
    : 'home',
)
window.addEventListener('office-go-home', () => { appMode.value = 'home' })
// URL luôn phản ánh màn hình hiện tại: về trang chủ thì bỏ ?app=,
// để refresh/chia sẻ/bookmark không mở nhầm module cũ.
watch(appMode, mode => {
  const url = new URL(location.href)
  if (mode === 'home') url.searchParams.delete('app')
  else url.searchParams.set('app', mode)
  history.replaceState(null, '', url)
})

// Khi máy rảnh sau khi trang chủ hiện, nạp trước các trang con nhỏ
// để bấm vào là mở ngay; editor nặng chỉ tải khi thật sự mở.
onMounted(() => {
  const prefetch = () => {
    import('@/components/SlideLanding.vue')
    import('@/components/WordLanding.vue')
    import('@/components/SheetLanding.vue')
    import('@/components/PdfLanding.vue')
    import('@/components/ToolsEditor.vue')
  }
  if ('requestIdleCallback' in window) (window as any).requestIdleCallback(prefetch, { timeout: 4000 })
  else setTimeout(prefetch, 2500)
})
</script>

<style>
* { box-sizing: border-box; }
html, body, #app { margin: 0; min-height: 100%; font-family: 'Segoe UI', Arial, sans-serif; }
</style>
