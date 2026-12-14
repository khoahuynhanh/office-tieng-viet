<template>
  <div class="app">
    <!-- Thanh trên gọn kiểu PowerPoint: nhà + thương hiệu + tên bài + hành động chính -->
    <header class="topbar">
      <button class="home-btn" @click="$emit('home')" title="Về trang chủ">
        <span class="ms">home</span><span class="home-label">Trang chủ</span>
      </button>
      <div class="brand"><span class="brand-mark">P</span><span class="brand-text">Office Tiếng Việt <small>Slide</small></span></div>
      <span class="top-sep"></span>
      <input class="deck-title" v-model="deckTitle" aria-label="Tên bài thuyết trình" />
      <span class="saved">{{ savedAt ? 'Đã lưu ' + savedAt : 'Tự lưu' }}</span>
      <span class="spacer"></span>
      <button class="icon-btn" :disabled="!undoStack.length" @click="undo" title="Hoàn tác (Ctrl+Z)"><span class="ms">undo</span></button>
      <button class="icon-btn" :disabled="!redoStack.length" @click="redo" title="Làm lại (Ctrl+Y)"><span class="ms">redo</span></button>
      <button class="btn ai" @click="showAi = !showAi"><span class="ms">auto_awesome</span><span>AI tạo slide</span></button>
      <button class="btn top-save" @click="save(true)"><span class="ms">save</span><span>Lưu</span></button>
      <button class="btn primary" @click="startPresent"><span class="ms">play_arrow</span><span>Trình chiếu</span></button>
    </header>

    <div v-if="showAi" class="ai-bar">
      <span class="ms ai-spark">auto_awesome</span>
      <input v-model="aiPrompt" placeholder="Nhập chủ đề, ví dụ: Báo cáo tăng trưởng doanh thu quý IV cho ban giám đốc" @keydown.enter="aiCreate" />
      <select v-model.number="aiCount"><option :value="5">5 slide</option><option :value="8">8 slide</option><option :value="10">10 slide</option></select>
      <button class="btn primary" :disabled="aiBusy || !aiPrompt.trim()" @click="aiCreate">{{ aiBusy ? 'Đang tạo…' : 'Tạo bài mới' }}</button>
      <small>AI miễn phí, không cần key. Nếu dịch vụ bận, app tự dựng dàn ý mẫu để chủ sửa tiếp.</small>
    </div>
    <p v-if="notice" class="notice">{{ notice }}</p>

    <!-- Ribbon: tab + nhóm công cụ có nhãn như PowerPoint -->
    <nav class="ribbon-tabs" aria-label="Ribbon">
      <button v-for="t in [{k:'file',l:'Tệp'},{k:'home',l:'Trang chủ'},{k:'insert',l:'Chèn'},{k:'design',l:'Thiết kế'},{k:'show',l:'Trình chiếu'}]"
        :key="t.k" :class="{ on: ribbonTab === t.k }" @click="ribbonTab = t.k">{{ t.l }}</button>
    </nav>
    <div class="ribbon">
      <template v-if="ribbonTab === 'file'">
        <div class="group"><div class="group-btns">
          <button class="rbtn" @click="save(true)"><span class="ms">save</span><span>Lưu</span></button>
          <button class="rbtn" @click="exportJson"><span class="ms">download</span><span>Xuất JSON</span></button>
          <label class="rbtn file-btn"><span class="ms">upload</span><span>Nhập JSON</span><input type="file" accept=".json,application/json" hidden @change="importJson" /></label>
          <button class="rbtn" @click="printPdf"><span class="ms">print</span><span>In / PDF</span></button>
          <button class="rbtn" :disabled="pptxBusy" @click="exportPptx"><span class="ms">slideshow</span><span>{{ pptxBusy ? 'Đang xuất…' : 'Xuất PPTX' }}</span></button>
        </div><span class="group-label">Tệp</span></div>
      </template>

      <template v-else-if="ribbonTab === 'design'">
        <div class="group"><div class="group-btns themes-row">
          <button v-for="t in themes" :key="t.name" class="theme-chip" :style="{ background: t.bg, color: t.text }" @click="applyTheme(t)">{{ t.name }}</button>
        </div><span class="group-label">Tông màu toàn bài</span></div>
        <div class="group"><div class="group-btns">
          <select class="sel" v-model="slide.transition" aria-label="Hiệu ứng chuyển slide">
            <option v-for="t in transitions" :key="t.value" :value="t.value">{{ t.label }}</option>
          </select>
          <button class="rbtn" @click="applyTransitionAll"><span class="ms">transition_fade</span><span>Áp toàn bài</span></button>
        </div><span class="group-label">Hiệu ứng chuyển slide</span></div>
        <div class="group"><div class="group-btns">
          <select class="sel" aria-label="Bố cục nhanh" @change="applyLayout(($event.target as HTMLSelectElement).value)">
            <option value="">Chọn bố cục…</option><option value="title">Trang bìa</option><option value="bullets">Tiêu đề + ý chính</option>
            <option value="two">Hai cột</option><option value="quote">Câu trích dẫn lớn</option><option value="blank">Trống</option>
          </select>
        </div><span class="group-label">Bố cục slide</span></div>
      </template>

      <template v-else-if="ribbonTab === 'show'">
        <div class="group"><div class="group-btns">
          <button class="rbtn" @click="startPresent"><span class="ms">play_arrow</span><span>Trình chiếu</span></button>
          <button class="rbtn" @click="showAi = !showAi"><span class="ms">auto_awesome</span><span>AI tạo slide</span></button>
          <button class="rbtn" @click="printPdf"><span class="ms">print</span><span>In / PDF</span></button>
        </div><span class="group-label">Trình chiếu</span></div>
        <p class="ribbon-hint">Khi trình chiếu: bấm chuột, Space hoặc mũi tên để chuyển slide · Esc để thoát.</p>
      </template>

      <template v-else>
        <div class="group"><div class="group-btns">
          <button class="rbtn" @click="addSlide()"><span class="ms">add_box</span><span>Slide mới</span></button>
          <button class="rbtn" @click="duplicateSlide"><span class="ms">content_copy</span><span>Nhân bản</span></button>
          <button class="rbtn danger" @click="deleteSlide"><span class="ms">delete</span><span>Xóa slide</span></button>
        </div><span class="group-label">Slide</span></div>
        <div class="group"><div class="group-btns">
          <button class="rbtn" @click="addText(false)"><span class="ms">text_fields</span><span>Hộp chữ</span></button>
          <button class="rbtn" @click="addText(true)"><span class="ms">title</span><span>Tiêu đề</span></button>
        </div><span class="group-label">Chữ</span></div>
        <div class="group"><div class="group-btns">
          <select v-model="shapeKind" class="sel" aria-label="Loại hình"><option value="rect">▭ Chữ nhật</option><option value="round">▢ Bo góc</option><option value="circle">● Tròn</option><option value="triangle">▲ Tam giác</option><option value="line">─ Đường kẻ</option><option value="arrow">➜ Mũi tên</option></select>
          <button class="rbtn" @click="addShape"><span class="ms">category</span><span>Thêm hình</span></button>
        </div><span class="group-label">Hình khối</span></div>
        <div class="group"><div class="group-btns">
          <label class="rbtn file-btn"><span class="ms">image</span><span>Ảnh</span><input type="file" accept="image/*" hidden @change="addImageFile" /></label>
          <button class="rbtn" @click="addImageUrl"><span class="ms">link</span><span>Ảnh từ link</span></button>
          <button class="rbtn" @click="addTable"><span class="ms">table_chart</span><span>Bảng</span></button>
          <button class="rbtn" @click="addChart"><span class="ms">bar_chart</span><span>Biểu đồ</span></button>
        </div><span class="group-label">Chèn</span></div>
        <p class="ribbon-hint">Kéo để di chuyển · kéo góc dưới-phải để đổi cỡ · bấm đúp chữ để sửa</p>
      </template>
    </div>

    <main>
      <!-- Cột trái: thumbnail thật, thu nhỏ đúng nội dung từng slide -->
      <aside class="slides">
        <div v-for="(s, i) in slides" :key="s.id" class="thumb-row" :class="{ on: i === cur }">
          <span class="thumb-num">{{ i + 1 }}</span>
          <div class="thumb" @click="selectSlide(i)" :title="s.title">
            <div class="thumb-canvas" :style="{ background: s.bg }">
              <div v-for="e in s.els" :key="e.id" class="mini-el" :style="elStyle(e)">
                <div v-if="e.type === 'text'" class="text-el" :style="textStyle(e)">{{ e.text }}</div>
                <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="{ background: e.fill, borderRadius: e.shape === 'round' ? '18px' : e.shape === 'circle' ? '50%' : '2px' }"></div>
                <img v-else-if="e.type === 'image'" class="img-el" :src="e.src" alt="" draggable="false" />
                <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }">
                  <tbody><tr v-for="(row, r) in e.rows" :key="r"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0 }" :style="r === 0 ? { background: e.fill, color: '#fff' } : {}">{{ cell }}</td></tr></tbody>
                </table>
                <div v-else-if="e.type === 'chart'" class="chart-el">
                  <div class="chart-title" :style="{ fontSize: fs(18), color: e.color }">{{ e.text }}</div>
                  <div class="bars"><div v-for="d in e.data" :key="d.label" class="bar-wrap">
                    <span class="bar-val" :style="{ fontSize: fs(14), color: e.color }">{{ d.value }}</span>
                    <div class="bar" :style="{ height: barH(e, d.value) + '%', background: e.fill }"></div>
                    <span class="bar-lab" :style="{ fontSize: fs(14), color: e.color }">{{ d.label }}</span>
                  </div></div>
                </div>
              </div>
            </div>
            <div class="thumb-title">{{ s.title }}</div>
          </div>
          <div class="thumb-actions">
            <button title="Đưa lên" @click.stop="moveSlide(i, -1)">↑</button>
            <button title="Đưa xuống" @click.stop="moveSlide(i, 1)">↓</button>
            <button title="Nhân bản" @click.stop="duplicateSlideAt(i)">⧉</button>
            <button title="Xóa" @click.stop="deleteSlideAt(i)">✕</button>
          </div>
        </div>
        <button class="btn wide add-slide-btn" @click="addSlide()"><span class="ms">add</span> Thêm slide</button>
      </aside>

      <!-- Canvas giữa lớn -->
      <section class="stage" @pointerdown.self="selId = ''">
        <div class="canvas-wrap">
          <div ref="canvasRef" class="canvas" :style="{ background: slide.bg }" @pointerdown.self="selId = ''">
            <div v-for="e in slide.els" :key="e.id" class="el" :class="{ selected: e.id === selId }"
              :style="elStyle(e)" @pointerdown.stop="startDrag($event, e)" @dblclick.stop="editElement(e)">
              <div v-if="e.type === 'text'" class="text-el" :style="textStyle(e)">{{ e.text }}</div>
              <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="{ background: e.fill, borderRadius: e.shape === 'round' ? '18px' : e.shape === 'circle' ? '50%' : '2px' }"></div>
              <img v-else-if="e.type === 'image'" class="img-el" :src="e.src" alt="Ảnh trong slide" draggable="false" />
              <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }">
                <tbody><tr v-for="(row, r) in e.rows" :key="r"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0 }" :style="r === 0 ? { background: e.fill, color: '#fff' } : {}">{{ cell }}</td></tr></tbody>
              </table>
              <div v-else-if="e.type === 'chart'" class="chart-el">
                <div class="chart-title" :style="{ fontSize: fs(18), color: e.color }">{{ e.text }}</div>
                <div class="bars">
                  <div v-for="d in e.data" :key="d.label" class="bar-wrap">
                    <span class="bar-val" :style="{ fontSize: fs(14), color: e.color }">{{ d.value }}</span>
                    <div class="bar" :style="{ height: barH(e, d.value) + '%', background: e.fill }"></div>
                    <span class="bar-lab" :style="{ fontSize: fs(14), color: e.color }">{{ d.label }}</span>
                  </div>
                </div>
              </div>
              <span v-if="e.id === selId" class="resize" @pointerdown.stop="startResize($event, e)"></span>
            </div>
            <p v-if="!slide.els.length" class="empty">Slide trống — thêm chữ, hình, ảnh, bảng hoặc biểu đồ ở ribbon phía trên.</p>
          </div>
        </div>
        <div class="statusbar">
          <span>Slide {{ cur + 1 }} / {{ slides.length }}</span>
          <span class="status-sep">·</span><span>16:9</span>
          <span class="status-sep">·</span>
          <span class="status-sel">{{ selected ? 'Đang chọn: ' + typeName(selected.type) : 'Chưa chọn phần tử' }}</span>
          <span class="spacer"></span>
          <span class="status-hint">Kéo để di chuyển · bấm đúp chữ để sửa</span>
          <button class="btn panel-toggle" @click="showPanel = !showPanel"><span class="ms">tune</span> Định dạng</button>
        </div>
      </section>

      <!-- Panel phải định dạng -->
      <aside class="panel" :class="{ open: showPanel }">
        <div class="panel-head"><nav class="panel-tabs">
          <button :class="{on:panelTab==='design'}" @click="panelTab='design'">Thiết kế</button>
          <button :class="{on:panelTab==='text'}" @click="panelTab='text'">Văn bản</button>
          <button :class="{on:panelTab==='image'}" @click="panelTab='image'">Hình</button>
        </nav><button class="icon-btn panel-close" @click="showPanel = false" title="Đóng panel"><span class="ms">close</span></button></div>
        <div v-show="panelTab==='design'"><h3>Slide</h3>
        <label>Tên slide<input v-model="slide.title" /></label>
        <label class="color-row">Màu nền <input type="color" v-model="slide.bg" /></label>
        <div class="swatches"><button v-for="c in palette" :key="c" :style="{ background: c }" @click="slide.bg = c"></button></div>
        <label>Hiệu ứng chuyển slide
          <select v-model="slide.transition">
            <option v-for="t in transitions" :key="t.value" :value="t.value">{{ t.label }}</option>
          </select>
        </label>
        <button class="btn wide" @click="applyTransitionAll">Áp hiệu ứng cho toàn bài</button>
        <label>Bố cục nhanh
          <select @change="applyLayout(($event.target as HTMLSelectElement).value)">
            <option value="">Chọn bố cục…</option><option value="title">Trang bìa</option><option value="bullets">Tiêu đề + ý chính</option>
            <option value="two">Hai cột</option><option value="quote">Câu trích dẫn lớn</option><option value="blank">Trống</option>
          </select>
        </label>
        <h3>Tông màu toàn bài</h3>
        <div class="themes"><button v-for="t in themes" :key="t.name" :style="{ background: t.bg, color: t.text }" @click="applyTheme(t)">{{ t.name }}</button></div>
        <label>Ghi chú thuyết trình<textarea v-model="slide.notes" rows="3" placeholder="Ghi chú cho người trình bày…"></textarea></label>
        </div>
        <div v-show="panelTab==='text'" class="panel-tab-actions">
          <button class="btn wide" @click="addText(false)">+ Hộp chữ</button>
          <button class="btn wide" @click="addText(true)">+ Tiêu đề</button>
          <button class="btn wide" @click="addTable">+ Bảng</button>
          <button class="btn wide" @click="addChart">+ Biểu đồ</button>
        </div>
        <div v-show="panelTab==='image'" class="panel-tab-actions">
          <label class="btn wide file-btn">+ Ảnh từ máy<input type="file" accept="image/*" hidden @change="addImageFile" /></label>
          <button class="btn wide" @click="addImageUrl">+ Ảnh từ link</button>
          <button class="btn wide" @click="addShape">+ Hình khối</button>
        </div>
        <template v-if="selected && panelTab!=='design'">
          <h3>Phần tử đang chọn</h3>
          <label v-if="selected.type === 'text' || selected.type === 'chart'">Nội dung<textarea v-model="selected.text" rows="3"></textarea></label>
          <label v-if="selected.type === 'table'">Dữ liệu bảng (mỗi dòng một hàng, cách nhau dấu |)<textarea :value="tableText" rows="5" @change="setTableText(($event.target as HTMLTextAreaElement).value)"></textarea></label>
          <label v-if="selected.type === 'chart'">Dữ liệu biểu đồ (Nhãn: số, mỗi dòng một cột)<textarea :value="chartText" rows="5" @change="setChartText(($event.target as HTMLTextAreaElement).value)"></textarea></label>
          <label>Font chữ
            <select v-model="selected.fontFamily"><option v-for="f in fonts" :key="f" :value="f">{{ f }}</option></select>
          </label>
          <label>Cỡ chữ {{ selected.fontSize }}px<input type="range" min="12" max="96" v-model.number="selected.fontSize" /></label>
          <div class="row">
            <button class="btn" :class="{ on: selected.bold }" @click="selected.bold = !selected.bold"><b>B</b></button>
            <button class="btn" :class="{ on: selected.italic }" @click="selected.italic = !selected.italic"><i>I</i></button>
            <button class="btn" :class="{ on: selected.underline }" @click="selected.underline = !selected.underline"><u>U</u></button>
            <button class="btn" @click="selected.align = 'left'">⇤</button>
            <button class="btn" @click="selected.align = 'center'">↔</button>
            <button class="btn" @click="selected.align = 'right'">⇥</button>
          </div>
          <label class="color-row">Màu chữ <input type="color" v-model="selected.color" /></label>
          <label class="color-row">Màu tô / nhấn <input type="color" v-model="selected.fill" /></label>
          <div class="swatches"><button v-for="c in palette" :key="c" :style="{ background: c }" @click="selected.fill = c"></button></div>
          <label>Độ mờ {{ Math.round(selected.opacity * 100) }}%<input type="range" min="10" max="100" :value="selected.opacity * 100" @input="selected.opacity = Number(($event.target as HTMLInputElement).value) / 100" /></label>
          <label>Xoay {{ selected.rotate }}°<input type="range" min="-180" max="180" v-model.number="selected.rotate" /></label>
          <div class="grid2">
            <label>Rộng<input type="number" v-model.number="selected.w" /></label>
            <label>Cao<input type="number" v-model.number="selected.h" /></label>
            <label>X<input type="number" v-model.number="selected.x" /></label>
            <label>Y<input type="number" v-model.number="selected.y" /></label>
          </div>
          <div class="row wrap">
            <button class="btn" @click="duplicateElement">⧉ Nhân bản</button>
            <button class="btn" @click="layer(1)">Đưa lên lớp</button>
            <button class="btn" @click="layer(-1)">Đưa xuống lớp</button>
            <button class="btn danger" @click="deleteElement">🗑 Xóa phần tử</button>
          </div>
        </template>
        <p v-else-if="panelTab!=='design'" class="hint">Bấm vào một phần tử trên slide để đổi màu, cỡ, font, vị trí…</p>
      </aside>
    </main>

    <div v-if="present" class="present" @click="presentNext">
      <div :key="cur + slide.transition" class="canvas present-canvas" :class="'trans-' + slide.transition" :style="{ background: slide.bg }">
        <div v-for="e in slide.els" :key="e.id" class="el" :style="elStyle(e)">
          <div v-if="e.type === 'text'" class="text-el" :style="textStyle(e)">{{ e.text }}</div>
          <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="{ background: e.fill, borderRadius: e.shape === 'round' ? '18px' : e.shape === 'circle' ? '50%' : '2px' }"></div>
          <img v-else-if="e.type === 'image'" class="img-el" :src="e.src" alt="" />
          <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }"><tbody><tr v-for="(row, r) in e.rows" :key="r"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0 }" :style="r === 0 ? { background: e.fill, color: '#fff' } : {}">{{ cell }}</td></tr></tbody></table>
          <div v-else-if="e.type === 'chart'" class="chart-el"><div class="chart-title" :style="{ fontSize: fs(18), color: e.color }">{{ e.text }}</div><div class="bars"><div v-for="d in e.data" :key="d.label" class="bar-wrap"><span class="bar-val" :style="{ fontSize: fs(14), color: e.color }">{{ d.value }}</span><div class="bar" :style="{ height: barH(e, d.value) + '%', background: e.fill }"></div><span class="bar-lab" :style="{ fontSize: fs(14), color: e.color }">{{ d.label }}</span></div></div></div>
        </div>
      </div>
      <div class="present-bar" @click.stop>
        <button @click="presentPrev">‹ Trước</button><span>{{ cur + 1 }} / {{ slides.length }}</span>
        <button @click="presentNext">Tiếp ›</button><button @click="present = false">✕ Thoát (Esc)</button>
      </div>
      <p v-if="slide.notes" class="present-notes">{{ slide.notes }}</p>
    </div>

    <div class="print-area">
      <div v-for="s in slides" :key="s.id" class="print-slide canvas" :style="{ background: s.bg }">
        <div v-for="e in s.els" :key="e.id" class="el" :style="elStyle(e)">
          <div v-if="e.type === 'text'" class="text-el" :style="textStyle(e)">{{ e.text }}</div>
          <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="{ background: e.fill, borderRadius: e.shape === 'round' ? '18px' : e.shape === 'circle' ? '50%' : '2px' }"></div>
          <img v-else-if="e.type === 'image'" class="img-el" :src="e.src" alt="" />
          <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }"><tbody><tr v-for="(row, r) in e.rows" :key="r"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0 }" :style="r === 0 ? { background: e.fill, color: '#fff' } : {}">{{ cell }}</td></tr></tbody></table>
          <div v-else-if="e.type === 'chart'" class="chart-el"><div class="chart-title" :style="{ fontSize: fs(18), color: e.color }">{{ e.text }}</div><div class="bars"><div v-for="d in e.data" :key="d.label" class="bar-wrap"><span class="bar-val" :style="{ fontSize: fs(14), color: e.color }">{{ d.value }}</span><div class="bar" :style="{ height: barH(e, d.value) + '%', background: e.fill }"></div><span class="bar-lab" :style="{ fontSize: fs(14), color: e.color }">{{ d.label }}</span></div></div></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

defineEmits<{ home: [] }>()

type ElType = 'text' | 'shape' | 'image' | 'table' | 'chart'
interface ChartDatum { label: string; value: number }
interface El {
  id: string; type: ElType; x: number; y: number; w: number; h: number
  text: string; src: string; shape: string; fill: string; color: string
  fontSize: number; fontFamily: string; bold: boolean; italic: boolean
  underline: boolean; align: 'left' | 'center' | 'right'
  rows: string[][]; data: ChartDatum[]; opacity: number; rotate: number
}
type Transition = 'none' | 'fade' | 'push' | 'wipe' | 'zoom' | 'split'
interface Slide { id: string; title: string; bg: string; notes: string; transition: Transition; els: El[] }

const W = 960, H = 540
const uid = () => Math.random().toString(36).slice(2, 10)
const fonts = ['Segoe UI', 'Arial', 'Times New Roman', 'Georgia', 'Verdana', 'Tahoma', 'Courier New']
const palette = ['#091540', '#0037b0', '#38bdf8', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed', '#ec4899', '#ffffff', '#f8fafc', '#1a1b23', '#64748b']
const themes = [
  { name: 'Cobalt', bg: '#091540', text: '#ffffff', accent: '#38bdf8' },
  { name: 'Sáng', bg: '#ffffff', text: '#1a1b23', accent: '#0037b0' },
  { name: 'Xanh lá', bg: '#052e16', text: '#ffffff', accent: '#4ade80' },
  { name: 'Cam', bg: '#fff7ed', text: '#431407', accent: '#ea580c' },
  { name: 'Tím', bg: '#2e1065', text: '#ffffff', accent: '#c4b5fd' },
  { name: 'Tối sang', bg: '#111827', text: '#f9fafb', accent: '#d4af37' },
]

function mkEl(partial: Partial<El>): El {
  return {
    id: uid(), type: 'text', x: 80, y: 80, w: 420, h: 70, text: '', src: '', shape: 'rect',
    fill: '#0037b0', color: '#1a1b23', fontSize: 28, fontFamily: 'Segoe UI', bold: false,
    italic: false, underline: false, align: 'left', rows: [], data: [], opacity: 1, rotate: 0,
    ...partial,
  }
}
function titleEl(text: string, color = '#ffffff'): El {
  return mkEl({ text, x: 64, y: 52, w: 832, h: 110, fontSize: 48, bold: true, color })
}
function bodyEl(lines: string[], color = '#e2e8f0'): El {
  return mkEl({ text: lines.map(l => '• ' + l).join('\n'), x: 72, y: 190, w: 800, h: 280, fontSize: 28, color })
}
const transitions: { value: Transition; label: string }[] = [
  { value: 'none', label: 'Không hiệu ứng' }, { value: 'fade', label: 'Mờ dần (Fade)' },
  { value: 'push', label: 'Đẩy ngang (Push)' }, { value: 'wipe', label: 'Lau màn (Wipe)' },
  { value: 'zoom', label: 'Phóng to (Zoom)' }, { value: 'split', label: 'Tách đôi (Split)' },
]
function mkSlide(title: string, bg = '#091540', els: El[] = []): Slide {
  return { id: uid(), title, bg, notes: '', transition: 'fade', els }
}
function defaultDeck(): Slide[] {
  return [
    mkSlide('Trang bìa', '#091540', [
      mkEl({ type: 'shape', shape: 'round', x: 64, y: 64, w: 120, h: 10, fill: '#38bdf8' }),
      mkEl({ text: 'Bài thuyết trình của chủ', x: 64, y: 110, w: 832, h: 130, fontSize: 56, bold: true, color: '#ffffff' }),
      mkEl({ text: 'Bấm đúp để sửa chữ · kéo để di chuyển · AI tạo slide ở thanh trên', x: 64, y: 270, w: 800, h: 80, fontSize: 26, color: '#bae6fd' }),
    ]),
    mkSlide('Nội dung chính', '#ffffff', [
      titleEl('Ý chính nổi bật, chữ phụ nhỏ hơn', '#091540'),
      bodyEl(['Phần chính dùng chữ đậm và cỡ lớn', 'Phần phụ giải thích ngắn gọn, dễ đọc', 'Mỗi slide chỉ giữ một thông điệp'], '#334155'),
    ]),
  ]
}
function normalize(raw: unknown): Slide[] | null {
  if (!Array.isArray(raw) || !raw.length) return null
  try {
    return raw.map((s: any) => {
      const els = (Array.isArray(s?.els) ? s.els : []).map((e: any) => mkEl({
        ...e, id: String(e?.id || uid()),
        rows: Array.isArray(e?.rows) ? e.rows.map((r: any) => (Array.isArray(r) ? r.map(String) : [String(r)])) : [],
        data: Array.isArray(e?.data) ? e.data.map((d: any) => ({ label: String(d?.label || ''), value: Number(d?.value) || 0 })) : [],
      }))
      const slide = mkSlide(String(s?.title || 'Slide'), String(s?.bg || '#ffffff'), els)
      slide.notes = String(s?.notes || '')
      if (transitions.some(t => t.value === s?.transition)) slide.transition = s.transition
      return slide
    })
  } catch { return null }
}
function loadDeck(): Slide[] {
  try {
    const saved = JSON.parse(localStorage.getItem('office-slides-new-v2') || 'null')
    const deck = normalize(saved?.slides)
    if (deck) return deck
    const old = normalize(JSON.parse(localStorage.getItem('office-slides-new') || 'null')?.map?.((s: any) => ({
      title: s.title, bg: s.bg,
      els: (s.els || []).map((e: any) => ({ type: 'text', text: e.text, x: e.x, y: e.y, w: 700, h: 80, color: e.c || '#fff', fontSize: 32, bold: true })),
    })))
    if (old) return old
  } catch { /* dùng bài mẫu */ }
  return defaultDeck()
}

const deckTitle = ref(localStorage.getItem('office-slides-new-title') || 'Bài thuyết trình chưa đặt tên')
const slides = ref<Slide[]>(loadDeck())
const cur = ref(0)
const selId = ref('')
const present = ref(false)
const showAi = ref(false)
const aiPrompt = ref('')
const aiCount = ref(8)
const aiBusy = ref(false)
const notice = ref('')
const savedAt = ref('')
const shapeKind = ref('rect')
const pptxBusy = ref(false)
const ribbonTab = ref('home')
const showPanel = ref(false)
const panelTab = ref('design')
const canvasRef = ref<HTMLElement | null>(null)
const undoStack = ref<string[]>([])
const redoStack = ref<string[]>([])

const slide = computed(() => slides.value[Math.min(cur.value, slides.value.length - 1)])
const selected = computed(() => slide.value.els.find(e => e.id === selId.value) || null)
const tableText = computed(() => selected.value?.rows.map(r => r.join(' | ')).join('\n') || '')
const chartText = computed(() => selected.value?.data.map(d => `${d.label}: ${d.value}`).join('\n') || '')

const fs = (px: number) => (px / 9.6) + 'cqw'
function elStyle(e: El) {
  return {
    left: (e.x / W * 100) + '%', top: (e.y / H * 100) + '%',
    width: (e.w / W * 100) + '%', height: (e.h / H * 100) + '%',
    opacity: e.opacity, transform: `rotate(${e.rotate}deg)`,
  }
}
function miniStyle(e: El) {
  return {
    left: (e.x / W * 100) + '%', top: (e.y / H * 100) + '%',
    width: (e.w / W * 100) + '%', height: (e.h / H * 100) + '%',
    background: e.type === 'shape' || e.type === 'chart' ? e.fill : e.type === 'image' ? '#cbd5e1' : 'transparent',
    color: e.color, fontSize: '5px', fontWeight: e.bold ? '700' : '400', overflow: 'hidden', lineHeight: '1.2',
  }
}
function textStyle(e: El) {
  return {
    fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color,
    fontWeight: e.bold ? '700' : '400', fontStyle: e.italic ? 'italic' : 'normal',
    textDecoration: e.underline ? 'underline' : 'none', textAlign: e.align,
  }
}
function barH(e: El, v: number) {
  const max = Math.max(...e.data.map(d => d.value), 1)
  return Math.max(4, v / max * 78)
}
function typeName(t: ElType) {
  return { text: 'Chữ', shape: 'Hình', image: 'Ảnh', table: 'Bảng', chart: 'Biểu đồ' }[t]
}
function flash(msg: string) {
  notice.value = msg
  window.setTimeout(() => { if (notice.value === msg) notice.value = '' }, 5000)
}

// --- Lịch sử / lưu ---
function snapshot() { return JSON.stringify({ title: deckTitle.value, slides: slides.value, cur: cur.value }) }
function pushHistory() {
  undoStack.value.push(snapshot())
  if (undoStack.value.length > 50) undoStack.value.shift()
  redoStack.value = []
}
function restore(json: string) {
  const data = JSON.parse(json)
  const deck = normalize(data.slides)
  if (!deck) return
  deckTitle.value = data.title || deckTitle.value
  slides.value = deck
  cur.value = Math.min(data.cur || 0, deck.length - 1)
  selId.value = ''
}
function undo() {
  const prev = undoStack.value.pop()
  if (!prev) return
  redoStack.value.push(snapshot()); restore(prev)
}
function redo() {
  const next = redoStack.value.pop()
  if (!next) return
  undoStack.value.push(snapshot()); restore(next)
}
function save(manual = false) {
  try {
    localStorage.setItem('office-slides-new-v2', JSON.stringify({ title: deckTitle.value, slides: slides.value }))
    localStorage.setItem('office-slides-new-title', deckTitle.value)
    savedAt.value = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    if (manual) flash('Đã lưu bài thuyết trình trên trình duyệt này.')
  } catch { flash('Không lưu được: bộ nhớ trình duyệt đã đầy (ảnh quá lớn). Hãy xuất JSON để giữ bản sao.') }
}
let saveTimer = 0
watch([slides, deckTitle], () => {
  window.clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => save(), 700)
}, { deep: true })

// --- Slide ---
function selectSlide(i: number) { cur.value = i; selId.value = '' }
function addSlide(after = cur.value) {
  pushHistory()
  const s = mkSlide('Slide ' + (slides.value.length + 1), '#ffffff', [
    titleEl('Tiêu đề mới', '#091540'),
    bodyEl(['Ý chính thứ nhất', 'Ý chính thứ hai'], '#334155'),
  ])
  slides.value.splice(after + 1, 0, s)
  cur.value = after + 1; selId.value = ''
}
function duplicateSlideAt(i: number) {
  pushHistory()
  const copy: Slide = JSON.parse(JSON.stringify(slides.value[i]))
  copy.id = uid(); copy.title += ' (bản sao)'
  copy.els.forEach(e => { e.id = uid() })
  slides.value.splice(i + 1, 0, copy)
  cur.value = i + 1; selId.value = ''
}
function duplicateSlide() { duplicateSlideAt(cur.value) }
function deleteSlideAt(i: number) {
  if (slides.value.length <= 1) { flash('Bài phải còn ít nhất 1 slide.'); return }
  pushHistory()
  slides.value.splice(i, 1)
  cur.value = Math.max(0, Math.min(cur.value, slides.value.length - 1)); selId.value = ''
}
function deleteSlide() { deleteSlideAt(cur.value) }
function moveSlide(i: number, dir: number) {
  const j = i + dir
  if (j < 0 || j >= slides.value.length) return
  pushHistory()
  const [s] = slides.value.splice(i, 1)
  slides.value.splice(j, 0, s)
  cur.value = j
}
function applyLayout(kind: string) {
  if (!kind) return
  pushHistory()
  const dark = ['#091540', '#052e16', '#2e1065', '#111827'].includes(slide.value.bg)
  const main = dark ? '#ffffff' : '#091540', sub = dark ? '#e2e8f0' : '#334155'
  if (kind === 'blank') slide.value.els = []
  else if (kind === 'title') slide.value.els = [
    mkEl({ text: slide.value.title, x: 64, y: 150, w: 832, h: 140, fontSize: 60, bold: true, color: main, align: 'center' }),
    mkEl({ text: 'Dòng giới thiệu ngắn', x: 164, y: 320, w: 632, h: 60, fontSize: 26, color: sub, align: 'center' }),
  ]
  else if (kind === 'bullets') slide.value.els = [titleEl(slide.value.title, main), bodyEl(['Ý chính 1', 'Ý chính 2', 'Ý chính 3'], sub)]
  else if (kind === 'two') slide.value.els = [
    titleEl(slide.value.title, main),
    mkEl({ text: 'Cột trái\n• Ý A\n• Ý B', x: 64, y: 190, w: 400, h: 260, fontSize: 27, color: sub }),
    mkEl({ text: 'Cột phải\n• Ý C\n• Ý D', x: 496, y: 190, w: 400, h: 260, fontSize: 27, color: sub }),
  ]
  else if (kind === 'quote') slide.value.els = [
    mkEl({ text: '“Câu nói nổi bật nhất của bài.”', x: 104, y: 170, w: 752, h: 160, fontSize: 46, bold: true, italic: true, color: main, align: 'center' }),
    mkEl({ text: '— Nguồn trích dẫn', x: 304, y: 360, w: 352, h: 50, fontSize: 22, color: sub, align: 'center' }),
  ]
  selId.value = ''
}
function applyTheme(t: typeof themes[number]) {
  pushHistory()
  slides.value.forEach(s => {
    s.bg = t.bg
    s.els.forEach(e => {
      if (e.type === 'text' || e.type === 'table' || e.type === 'chart') e.color = t.text
      if (e.type === 'shape' || e.type === 'chart' || e.type === 'table') e.fill = t.accent
    })
  })
  flash('Đã áp tông màu ' + t.name + ' cho toàn bài.')
}

// --- Phần tử ---
function addEl(e: El) { pushHistory(); slide.value.els.push(e); selId.value = e.id }
function addText(isTitle: boolean) {
  const dark = ['#091540', '#052e16', '#2e1065', '#111827'].includes(slide.value.bg)
  addEl(mkEl({
    text: isTitle ? 'Tiêu đề mới' : 'Chữ mới — bấm đúp để sửa',
    x: 90, y: isTitle ? 70 : 210, w: 760, h: isTitle ? 100 : 70,
    fontSize: isTitle ? 48 : 28, bold: isTitle, color: dark ? '#ffffff' : '#1a1b23',
  }))
}
function addShape() {
  const line = shapeKind.value === 'line'
  addEl(mkEl({ type: 'shape', shape: shapeKind.value, x: 320, y: line ? 270 : 180, w: line ? 320 : 260, h: line ? 8 : 170, fill: '#38bdf8' }))
}
function addImageFile(ev: Event) {
  const file = (ev.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => addEl(mkEl({ type: 'image', src: String(reader.result), x: 240, y: 90, w: 480, h: 340 }))
  reader.readAsDataURL(file)
  ;(ev.target as HTMLInputElement).value = ''
}
function addImageUrl() {
  const url = prompt('Dán link ảnh (https://…)')
  if (url && /^https?:\/\//.test(url)) addEl(mkEl({ type: 'image', src: url, x: 240, y: 90, w: 480, h: 340 }))
  else if (url) flash('Link ảnh chưa đúng, cần bắt đầu bằng https://')
}
function addTable() {
  addEl(mkEl({
    type: 'table', x: 110, y: 130, w: 740, h: 280, fontSize: 24, color: '#1a1b23', fill: '#0037b0',
    rows: [['Hạng mục', 'Quý trước', 'Quý này'], ['Doanh thu', '100', '128'], ['Chi phí', '70', '76'], ['Lợi nhuận', '30', '52']],
  }))
}
function addChart() {
  addEl(mkEl({
    type: 'chart', text: 'Doanh thu theo quý', x: 150, y: 110, w: 660, h: 360, color: '#1a1b23', fill: '#0037b0',
    data: [{ label: 'Q1', value: 40 }, { label: 'Q2', value: 65 }, { label: 'Q3', value: 55 }, { label: 'Q4', value: 90 }],
  }))
}
function editElement(e: El) {
  selId.value = e.id
  if (e.type === 'text' || e.type === 'chart') {
    const t = prompt('Sửa nội dung', e.text)
    if (t !== null) { pushHistory(); e.text = t }
  } else flash('Sửa dữ liệu ở cột bên phải.')
}
function deleteElement() {
  if (!selected.value) return
  pushHistory()
  slide.value.els = slide.value.els.filter(e => e.id !== selId.value)
  selId.value = ''
}
function duplicateElement() {
  if (!selected.value) return
  pushHistory()
  const copy: El = JSON.parse(JSON.stringify(selected.value))
  copy.id = uid(); copy.x += 28; copy.y += 28
  slide.value.els.push(copy); selId.value = copy.id
}
function layer(dir: number) {
  const i = slide.value.els.findIndex(e => e.id === selId.value)
  const j = i + dir
  if (i < 0 || j < 0 || j >= slide.value.els.length) return
  pushHistory()
  const [e] = slide.value.els.splice(i, 1)
  slide.value.els.splice(j, 0, e)
}
function setTableText(text: string) {
  if (!selected.value) return
  pushHistory()
  selected.value.rows = text.split('\n').filter(l => l.trim()).map(l => l.split('|').map(c => c.trim()))
}
function setChartText(text: string) {
  if (!selected.value) return
  pushHistory()
  selected.value.data = text.split('\n').filter(l => l.trim()).map(l => {
    const [label, value] = l.split(':')
    return { label: (label || '').trim(), value: Number((value || '').replace(/[^\d.-]/g, '')) || 0 }
  })
}

// --- Kéo thả / đổi cỡ (chuột + cảm ứng) ---
function scaleFactor() {
  const rect = canvasRef.value?.getBoundingClientRect()
  return rect ? W / rect.width : 1
}
function pointerTrack(ev: PointerEvent, onMove: (dx: number, dy: number) => void) {
  const sx = ev.clientX, sy = ev.clientY, k = scaleFactor()
  const move = (e: PointerEvent) => onMove((e.clientX - sx) * k, (e.clientY - sy) * k)
  const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up) }
  addEventListener('pointermove', move); addEventListener('pointerup', up)
}
function startDrag(ev: PointerEvent, e: El) {
  selId.value = e.id
  const ox = e.x, oy = e.y
  let moved = false
  pointerTrack(ev, (dx, dy) => {
    if (!moved && Math.abs(dx) + Math.abs(dy) > 3) { pushHistory(); moved = true }
    e.x = Math.round(Math.max(-e.w + 40, Math.min(W - 40, ox + dx)))
    e.y = Math.round(Math.max(0, Math.min(H - 24, oy + dy)))
  })
}
function startResize(ev: PointerEvent, e: El) {
  const ow = e.w, oh = e.h
  pushHistory()
  pointerTrack(ev, (dx, dy) => {
    e.w = Math.round(Math.max(40, Math.min(W, ow + dx)))
    e.h = Math.round(Math.max(24, Math.min(H, oh + dy)))
  })
}

// --- AI miễn phí ---
function deckFromOutline(topic: string, items: { title: string; bullets: string[] }[]): Slide[] {
  const out: Slide[] = [mkSlide(topic, '#091540', [
    mkEl({ type: 'shape', shape: 'round', x: 64, y: 64, w: 120, h: 10, fill: '#38bdf8' }),
    mkEl({ text: topic, x: 64, y: 110, w: 832, h: 160, fontSize: 54, bold: true, color: '#ffffff' }),
    mkEl({ text: 'Bài thuyết trình tạo bằng AI miễn phí — Office Tiếng Việt', x: 64, y: 300, w: 800, h: 60, fontSize: 25, color: '#bae6fd' }),
  ])]
  items.forEach((item, i) => {
    const dark = i % 3 === 2
    out.push(mkSlide(item.title, dark ? '#091540' : '#ffffff', [
      titleEl(item.title, dark ? '#ffffff' : '#091540'),
      bodyEl(item.bullets.slice(0, 4), dark ? '#e2e8f0' : '#334155'),
      mkEl({ type: 'shape', shape: 'round', x: 64, y: 478, w: 90, h: 8, fill: '#38bdf8' }),
    ]))
  })
  return out
}
async function aiCreate() {
  const topic = aiPrompt.value.trim()
  if (!topic || aiBusy.value) return
  aiBusy.value = true
  flash('AI đang tạo bài…')
  const prompt = `Tạo dàn ý bài thuyết trình tiếng Việt về: "${topic}". Đúng ${aiCount.value - 1} mục nội dung (không tính trang bìa). Mỗi slide một thông điệp, tiêu đề là khẳng định mạnh, tối đa 4 ý, mỗi ý dưới 16 từ, ý chính rõ ràng. Chỉ trả về JSON array, không giải thích, dạng: [{"title":"...","bullets":["...","..."]}]`
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 90000)
    const res = await fetch('https://text.pollinations.ai/openai', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: prompt }], temperature: 0.7 }),
      signal: controller.signal,
    }).finally(() => clearTimeout(timer))
    if (!res.ok) throw new Error('HTTP ' + res.status)
    const data = await res.json()
    const text = String(data?.choices?.[0]?.message?.content || '')
    const match = text.match(/\[[\s\S]*\]/)
    const items = match ? JSON.parse(match[0]) : null
    if (!Array.isArray(items) || !items.length) throw new Error('AI trả về không đúng định dạng')
    pushHistory()
    deckTitle.value = topic
    slides.value = deckFromOutline(topic, items.map((it: any) => ({
      title: String(it?.title || 'Nội dung'),
      bullets: (Array.isArray(it?.bullets) ? it.bullets : []).map(String).filter(Boolean),
    })))
    cur.value = 0; selId.value = ''
    flash('AI đã tạo xong ' + slides.value.length + ' slide. Chủ sửa chữ/hình trực tiếp trên slide.')
  } catch {
    pushHistory()
    deckTitle.value = topic
    slides.value = deckFromOutline(topic, [
      { title: 'Vấn đề cần giải quyết', bullets: ['Bối cảnh hiện tại của ' + topic, 'Điểm đau lớn nhất cần xử lý', 'Vì sao phải làm ngay'] },
      { title: 'Giải pháp đề xuất', bullets: ['Cách làm chính, gọn và rõ', 'Bước 1: chuẩn bị', 'Bước 2: triển khai', 'Bước 3: đo kết quả'] },
      { title: 'Lợi ích mang lại', bullets: ['Tiết kiệm thời gian', 'Giảm chi phí', 'Tăng chất lượng rõ rệt'] },
      { title: 'Kế hoạch hành động', bullets: ['Tuần 1: khởi động', 'Tuần 2–3: triển khai', 'Tuần 4: tổng kết, cải tiến'] },
      { title: 'Kết luận', bullets: ['Thông điệp chính cần nhớ', 'Hành động tiếp theo ngay hôm nay'] },
    ].slice(0, Math.max(2, aiCount.value - 1)))
    cur.value = 0; selId.value = ''
    flash('AI miễn phí đang bận nên em dựng dàn ý mẫu trước — chủ sửa nội dung trực tiếp, hoặc bấm tạo lại sau ít phút.')
  } finally { aiBusy.value = false }
}

// --- Hiệu ứng chuyển slide ---
function applyTransitionAll() {
  pushHistory()
  slides.value.forEach(s => { s.transition = slide.value.transition })
  flash('Đã áp hiệu ứng chuyển slide cho toàn bài.')
}
const transitionXml: Record<Transition, string> = {
  none: '',
  fade: '<p:transition xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" spd="med" p14:dur="700"><p:fade thruBlk="1"/></p:transition>',
  push: '<p:transition spd="med"><p:push dir="l"/></p:transition>',
  wipe: '<p:transition spd="med"><p:wipe dir="l"/></p:transition>',
  zoom: '<p:transition xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" spd="med" p14:dur="700"><p:zoom thruBlk="1"/></p:transition>',
  split: '<p:transition spd="med"><p:split orient="horz" dir="out"/></p:transition>',
}

// --- Xuất / nhập / in / trình chiếu ---
function exportJson() {
  const blob = new Blob([JSON.stringify({ app: 'Office Tiếng Việt — Slide', title: deckTitle.value, slides: slides.value }, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = (deckTitle.value || 'bai-thuyet-trinh').replace(/[^\p{L}\p{N} -]/gu, '').trim().replace(/\s+/g, '-') + '.json'
  a.click()
  URL.revokeObjectURL(a.href)
}
function importJson(ev: Event) {
  const file = (ev.target as HTMLInputElement).files?.[0]
  if (!file) return
  file.text().then(text => {
    const data = JSON.parse(text)
    const deck = normalize(Array.isArray(data) ? data : data.slides)
    if (!deck) { flash('File JSON không đúng định dạng bài thuyết trình.'); return }
    pushHistory()
    slides.value = deck
    if (data.title) deckTitle.value = String(data.title)
    cur.value = 0; selId.value = ''
    flash('Đã nhập bài gồm ' + deck.length + ' slide.')
  }).catch(() => flash('Không đọc được file JSON này.'))
  ;(ev.target as HTMLInputElement).value = ''
}
async function exportPptx() {
  if (pptxBusy.value) return
  pptxBusy.value = true
  flash('Đang xuất file PPTX…')
  try {
    const [{ default: PptxGenJS }, { default: JSZip }] = await Promise.all([import('pptxgenjs'), import('jszip')])
    const pptx: any = new PptxGenJS()
    pptx.layout = 'LAYOUT_WIDE' // 13.33 x 7.5 inch (16:9)
    pptx.title = deckTitle.value
    pptx.author = 'Huỳnh Anh Khoa — Office Tiếng Việt'
    const sx = (v: number) => v / W * 13.333, sy = (v: number) => v / H * 7.5
    const hex = (c: string) => (c || '#000000').replace('#', '').slice(0, 6).toUpperCase()
    const shapeMap: Record<string, string> = { rect: 'rect', round: 'roundRect', circle: 'ellipse', triangle: 'triangle', line: 'rect', arrow: 'rightArrow' }
    for (const s of slides.value) {
      const sl = pptx.addSlide()
      sl.background = { color: hex(s.bg) }
      for (const e of s.els) {
        const box = { x: sx(e.x), y: sy(e.y), w: Math.max(sx(e.w), 0.1), h: Math.max(sy(e.h), 0.05), rotate: e.rotate || 0, transparency: Math.round((1 - e.opacity) * 100) }
        try {
          if (e.type === 'text') {
            sl.addText(e.text, { ...box, fontSize: Math.max(8, Math.round(e.fontSize * 0.75)), fontFace: e.fontFamily, color: hex(e.color), bold: e.bold, italic: e.italic, underline: e.underline ? { style: 'sng' } : undefined, align: e.align, valign: 'top', margin: 0, lineSpacingMultiple: 1.15 })
          } else if (e.type === 'shape') {
            sl.addShape(shapeMap[e.shape] || 'rect', { ...box, fill: { color: hex(e.fill) }, line: { type: 'none' } })
          } else if (e.type === 'image' && e.src) {
            sl.addImage(e.src.startsWith('data:') ? { data: e.src, ...box } : { path: e.src, ...box })
          } else if (e.type === 'table' && e.rows.length) {
            const rows = e.rows.map((row, r) => row.map(cell => ({
              text: cell,
              options: { fontSize: Math.max(9, Math.round(e.fontSize * 0.6)), fontFace: e.fontFamily, bold: r === 0, color: r === 0 ? 'FFFFFF' : hex(e.color), fill: { color: r === 0 ? hex(e.fill) : 'FFFFFF' }, valign: 'middle' },
            })))
            sl.addTable(rows, { x: box.x, y: box.y, w: box.w, h: box.h, border: { type: 'solid', color: 'CBD5E1', pt: 1 } })
          } else if (e.type === 'chart' && e.data.length) {
            sl.addChart(pptx.ChartType.bar, [{ name: e.text || 'Dữ liệu', labels: e.data.map(d => d.label), values: e.data.map(d => d.value) }],
              { x: box.x, y: box.y, w: box.w, h: box.h, barDir: 'col', chartColors: [hex(e.fill)], showTitle: !!e.text, title: e.text, titleColor: hex(e.color), titleFontSize: 16, showLegend: false, showValue: true, dataLabelColor: hex(e.color), catAxisLabelColor: hex(e.color), valAxisLabelColor: hex(e.color) })
          }
        } catch { /* bỏ qua phần tử lỗi (vd ảnh link hỏng) để file vẫn xuất được */ }
      }
      if (s.notes) sl.addNotes(s.notes)
    }
    let blob = await pptx.write({ outputType: 'blob' }) as Blob
    // pptxgenjs không có API hiệu ứng chuyển slide: chèn XML transition vào từng slide trong gói PPTX
    try {
      const zip = await JSZip.loadAsync(blob)
      for (let i = 0; i < slides.value.length; i++) {
        const xml = transitionXml[slides.value[i].transition]
        const file = zip.file(`ppt/slides/slide${i + 1}.xml`)
        if (!xml || !file) continue
        let text = await file.async('string')
        if (!text.includes('<p:transition')) {
          // transition phải nằm sau timing (nếu có) và trước extLst; chèn ngay trước </p:sld> khi không có extLst
          text = text.includes('<p:extLst>') ? text.replace('<p:extLst>', xml + '<p:extLst>') : text.replace('</p:sld>', xml + '</p:sld>')
          zip.file(`ppt/slides/slide${i + 1}.xml`, text)
        }
      }
      blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' })
    } catch { /* giữ file gốc nếu chèn hiệu ứng lỗi */ }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = (deckTitle.value || 'bai-thuyet-trinh').replace(/[^\p{L}\p{N} -]/gu, '').trim().replace(/\s+/g, '-') + '.pptx'
    a.click()
    URL.revokeObjectURL(a.href)
    flash('Đã xuất PPTX gồm ' + slides.value.length + ' slide (kèm hiệu ứng chuyển slide). Mở bằng PowerPoint để kiểm tra.')
  } catch (err) {
    flash('Xuất PPTX thất bại: ' + (err instanceof Error ? err.message : 'lỗi không rõ') + '. Hãy thử xuất JSON để giữ bản sao.')
  } finally { pptxBusy.value = false }
}
function printPdf() { save(); flash('Trong hộp in, chọn “Lưu dưới dạng PDF”.'); window.setTimeout(() => window.print(), 150) }
function startPresent() { present.value = true }
function presentNext() { if (cur.value < slides.value.length - 1) cur.value++; else present.value = false }
function presentPrev() { if (cur.value > 0) cur.value-- }

function onKey(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement)?.tagName
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
  if (present.value) {
    if (e.key === 'Escape') present.value = false
    else if (['ArrowRight', 'ArrowDown', ' ', 'PageDown'].includes(e.key)) { e.preventDefault(); presentNext() }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) presentPrev()
    return
  }
  if (typing) return
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo() }
  else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo() }
  else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(true) }
  else if ((e.key === 'Delete' || e.key === 'Backspace') && selId.value) deleteElement()
  else if (e.key === 'ArrowDown' && selected.value) selected.value.y += 4
  else if (e.key === 'ArrowUp' && selected.value) selected.value.y -= 4
  else if (e.key === 'ArrowLeft' && selected.value) selected.value.x -= 4
  else if (e.key === 'ArrowRight' && selected.value) selected.value.x += 4
}
onMounted(() => addEventListener('keydown', onKey))
onBeforeUnmount(() => removeEventListener('keydown', onKey))
</script>

<style scoped>
.app{position:fixed;inset:0;z-index:9000;background:#e9edf4;font-family:'Segoe UI',Arial,sans-serif;color:#1a1b23;display:flex;flex-direction:column;overflow:hidden}
.ms{font-family:'Material Symbols Outlined';font-weight:normal;font-style:normal;font-size:20px;line-height:1;letter-spacing:normal;text-transform:none;display:inline-block;white-space:nowrap;word-wrap:normal;direction:ltr;-webkit-font-smoothing:antialiased;flex:none}
button{font:inherit}
.spacer{flex:1;min-width:4px}
/* --- Thanh trên gọn, navy Office Tiếng Việt --- */
.topbar{height:46px;flex:none;background:#091540;color:#fff;display:flex;gap:8px;align-items:center;padding:0 10px;box-shadow:0 1px 8px #09154055;min-width:0}
.home-btn{display:inline-flex;align-items:center;gap:5px;background:transparent;border:1px solid #253d8f;color:#dbeafe;border-radius:8px;padding:6px 10px;cursor:pointer;white-space:nowrap}
.home-btn:hover{background:#11225e;color:#fff}
.brand{display:flex;align-items:center;gap:8px;white-space:nowrap;font-weight:700;font-size:14px}
.brand-mark{width:26px;height:26px;border-radius:7px;background:#0037b0;display:grid;place-items:center;font-size:15px;box-shadow:inset 0 0 0 1px #38bdf866}
.brand-text small{color:#38bdf8;font-weight:600}
.top-sep{width:1px;height:24px;background:#253d8f;flex:none}
.deck-title{flex:0 1 340px;min-width:80px;background:transparent;color:#fff;font-size:14px;font-weight:600;border:1px solid transparent;border-radius:8px;padding:6px 9px;text-overflow:ellipsis}
.deck-title:hover,.deck-title:focus{border-color:#253d8f;background:#11225e;outline:none}
.saved{font-size:12px;color:#93c5fd;white-space:nowrap}
.icon-btn{width:34px;height:34px;flex:none;display:grid;place-items:center;border-radius:8px;border:1px solid transparent;background:transparent;color:inherit;cursor:pointer}
.topbar .icon-btn{color:#dbeafe}.topbar .icon-btn:hover:not(:disabled){background:#11225e}
.icon-btn:disabled{opacity:.35;cursor:default}
.btn{padding:7px 12px;border-radius:8px;border:1px solid #d7dde8;background:#fff;cursor:pointer;font-size:13.5px;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;color:#1a1b23}
.btn:hover:not(:disabled){border-color:#0037b0;color:#0037b0}.btn:disabled{opacity:.45;cursor:default}
.btn .ms{font-size:18px}
.topbar .btn{background:#11225e;border-color:#253d8f;color:#e0f2fe}
.topbar .btn:hover:not(:disabled){background:#1a2f73;color:#fff;border-color:#38bdf8}
.btn.primary{background:#0037b0!important;color:#fff!important;border-color:#0037b0!important;font-weight:600}
.btn.primary:hover:not(:disabled){background:#1d4ed8!important}
.btn.ai{color:#7dd3fc!important}
.btn.danger:hover{border-color:#dc2626;color:#dc2626}
.btn.on{background:#dbeafe;border-color:#0037b0;color:#0037b0}
.btn.wide{width:100%;justify-content:center;margin-bottom:12px}
.file-btn{cursor:pointer}
/* --- AI bar / thông báo --- */
.ai-bar{display:flex;gap:10px;align-items:center;padding:9px 14px;background:#11225e;color:#e0f2fe;flex-wrap:wrap;flex:none}
.ai-bar .ai-spark{color:#38bdf8}
.ai-bar input{flex:1;min-width:0;padding:9px 14px;border-radius:999px;border:1px solid #253d8f;font-size:14.5px}
.ai-bar select{padding:8px;border-radius:8px}.ai-bar small{color:#93c5fd}
.notice{margin:0;padding:7px 14px;background:#fef9c3;color:#713f12;font-size:13.5px;flex:none}
/* --- Ribbon kiểu PowerPoint --- */
.ribbon-tabs{flex:none;display:flex;gap:2px;background:#f3f5fa;padding:5px 12px 0;border-bottom:1px solid #dbe2ef;overflow-x:auto;scrollbar-width:none}
.ribbon-tabs::-webkit-scrollbar{display:none}
.ribbon-tabs button{border:1px solid transparent;border-bottom:none;background:transparent;padding:6px 16px;font-size:13.5px;border-radius:8px 8px 0 0;cursor:pointer;color:#334155;white-space:nowrap}
.ribbon-tabs button:hover{color:#0037b0}
.ribbon-tabs button.on{background:#fff;border-color:#dbe2ef;color:#0037b0;font-weight:700;box-shadow:0 -2px 0 #38bdf8 inset}
.ribbon{flex:none;display:flex;align-items:stretch;gap:0;background:#fff;border-bottom:1px solid #dbe2ef;padding:6px 10px 4px;overflow-x:auto;scrollbar-width:thin;min-height:82px}
.group{display:flex;flex-direction:column;justify-content:space-between;padding:0 10px;border-right:1px solid #e5eaf3;flex:none}
.group:first-child{padding-left:2px}
.group-btns{display:flex;gap:3px;align-items:flex-start}
.group-label{text-align:center;font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;color:#8494ad;padding-top:3px;white-space:nowrap}
.rbtn{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:58px;padding:6px 7px 5px;border:1px solid transparent;border-radius:9px;background:transparent;cursor:pointer;font-size:12px;color:#24304a;white-space:nowrap}
.rbtn .ms{font-size:23px;color:#0037b0}
.rbtn:hover:not(:disabled){background:#eef4ff;border-color:#c7dbff}
.rbtn:disabled{opacity:.45;cursor:default}
.rbtn.danger .ms{color:#b91c1c}.rbtn.danger:hover{background:#fef2f2;border-color:#fecaca}
.sel{align-self:center;padding:8px 7px;border-radius:8px;border:1px solid #d7dde8;background:#f8fafc;font-size:13px;max-width:150px}
.ribbon-hint{align-self:center;margin:0 6px;font-size:12.5px;color:#8494ad;white-space:nowrap}
.themes-row{align-items:center;padding-top:8px;gap:6px}
.theme-chip{padding:8px 12px;border-radius:8px;border:1px solid #cbd5e1;cursor:pointer;font-weight:600;font-size:12.5px;white-space:nowrap}
/* --- Bố cục 3 cột --- */
main{flex:1;display:flex;min-height:0;min-width:0}
/* Cột trái thumbnail thật */
.slides{width:212px;flex:none;background:#f7f9fc;border-right:1px solid #dbe2ef;padding:12px 10px;overflow-y:auto;overflow-x:hidden}
.thumb-row{display:flex;gap:7px;align-items:flex-start;margin-bottom:12px;position:relative}
.thumb-num{width:16px;flex:none;text-align:right;font-size:12px;color:#8494ad;padding-top:3px;font-variant-numeric:tabular-nums}
.thumb-row.on .thumb-num{color:#0037b0;font-weight:700}
.thumb{flex:1;min-width:0;cursor:pointer;border:2px solid #dbe2ef;border-radius:8px;padding:3px;background:#fff;transition:border-color .15s,box-shadow .15s}
.thumb:hover{border-color:#93c5fd}
.thumb-row.on .thumb{border-color:#0037b0;box-shadow:0 4px 14px #0037b02e}
.thumb-canvas{position:relative;aspect-ratio:16/9;border-radius:5px;overflow:hidden;container-type:inline-size;background:#fff}
.mini-el{position:absolute;pointer-events:none}
.thumb-title{font-size:11.5px;color:#64748b;padding:4px 2px 1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.thumb-actions{position:absolute;right:2px;top:-7px;display:none;gap:2px;z-index:2}
.thumb-row:hover .thumb-actions,.thumb-row.on .thumb-actions{display:flex}
.thumb-actions button{width:22px;height:22px;border:1px solid #dbe2ef;background:#fff;border-radius:6px;cursor:pointer;padding:0;font-size:12px;line-height:1;box-shadow:0 2px 6px #0f172a22}
.thumb-actions button:hover{border-color:#0037b0;color:#0037b0}
.add-slide-btn{margin-top:2px}
/* Canvas giữa lớn */
.stage{flex:1;min-width:0;display:flex;flex-direction:column;background:#e9edf4;background-image:radial-gradient(#cbd5e1 1px,transparent 1px);background-size:22px 22px}
.canvas-wrap{flex:1;min-height:0;display:grid;place-items:center;padding:20px;overflow:auto}
.canvas{position:relative;width:min(1120px,100%,max(300px,calc((100dvh - 252px)*1.7778)));aspect-ratio:16/9;border-radius:6px;box-shadow:0 16px 48px #0f172a38,0 2px 8px #0f172a22;overflow:hidden;container-type:inline-size;flex:none;background:#fff}
.statusbar{flex:none;height:32px;display:flex;align-items:center;gap:6px;padding:0 12px;background:#f7f9fc;border-top:1px solid #dbe2ef;font-size:12.5px;color:#64748b;min-width:0}
.status-sel{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.status-hint{white-space:nowrap;color:#94a3b8}
.panel-toggle{display:none;padding:4px 10px;font-size:12.5px}
.empty{position:absolute;inset:0;display:grid;place-items:center;color:#94a3b8;font-size:18px;padding:20px;text-align:center;margin:0}
.el{position:absolute;cursor:move;touch-action:none}
.el.selected{outline:2px solid #38bdf8;outline-offset:2px}
.text-el{width:100%;height:100%;white-space:pre-wrap;word-break:break-word;line-height:1.28;overflow:hidden}
.shape-el{width:100%;height:100%}
.shape-triangle{clip-path:polygon(50% 0,100% 100%,0 100%)}
.shape-arrow{clip-path:polygon(0 35%,65% 35%,65% 10%,100% 50%,65% 90%,65% 65%,0 65%)}
.img-el{width:100%;height:100%;object-fit:cover;border-radius:6px;display:block}
.table-el{width:100%;height:100%;border-collapse:collapse;background:#fff}
.table-el td{border:1px solid #cbd5e1;padding:.45em .6em;vertical-align:middle}
.table-el td.head{font-weight:700}
.chart-el{width:100%;height:100%;display:flex;flex-direction:column;padding:2%;box-sizing:border-box}
.chart-title{font-weight:700;text-align:center;margin-bottom:2%}
.bars{flex:1;display:flex;align-items:flex-end;gap:4%;padding:0 3%;min-height:0}
.bar-wrap{flex:1;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;min-width:0}
.bar{width:72%;border-radius:8px 8px 0 0;min-height:4px}
.bar-val{font-weight:700}.bar-lab{white-space:nowrap}
.resize{position:absolute;right:-9px;bottom:-9px;width:18px;height:18px;border-radius:50%;background:#fff;border:3px solid #0037b0;cursor:nwse-resize;touch-action:none;z-index:3}
/* Panel phải định dạng */
.panel{width:282px;flex:none;background:#fff;border-left:1px solid #dbe2ef;padding:14px 16px;overflow-y:auto;overflow-x:hidden}
.panel-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:4px}
.panel-head h2{margin:0;font-size:16px;color:#091540}
.panel-close{display:none;color:#475569}
.panel h3{margin:18px 0 10px;padding-top:14px;border-top:1px solid #eef2f8;font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:#0037b0}
.panel-head + h3{border-top:none;padding-top:2px;margin-top:8px}
.panel label{display:block;font-size:13px;color:#475569;margin-bottom:12px}
.panel input[type=text],.panel input:not([type]),.panel textarea,.panel select,.panel input[type=number]{width:100%;margin-top:5px;padding:8px;border:1px solid #d7dde8;border-radius:8px;font:inherit;box-sizing:border-box;background:#fff;color:#1a1b23}
.panel input:focus,.panel textarea:focus,.panel select:focus{outline:2px solid #38bdf866;border-color:#0037b0}
.color-row{display:flex!important;align-items:center;justify-content:space-between;gap:10px}
.panel input[type=color]{width:52px;height:32px;border:1px solid #d7dde8;border-radius:8px;background:#fff;cursor:pointer;padding:2px;flex:none}
.panel input[type=range]{width:100%;accent-color:#0037b0}
.swatches{display:flex;flex-wrap:wrap;gap:6px;margin:-4px 0 12px}
.swatches button{width:26px;height:26px;border-radius:8px;border:1px solid #cbd5e1;cursor:pointer;padding:0}
.themes{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:12px}
.themes button{padding:9px 4px;border-radius:9px;border:1px solid #cbd5e1;cursor:pointer;font-weight:600}
.row{display:flex;gap:6px;margin-bottom:12px}.row.wrap{flex-wrap:wrap}
.row .btn{padding:7px 10px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.hint{font-size:13px;color:#64748b;line-height:1.55;background:#f3f7ff;border:1px solid #dbeafe;border-radius:10px;padding:10px 12px}
/* Trình chiếu */
.present{position:fixed;inset:0;z-index:9999;background:#020617;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:18px}
.present-canvas{width:min(1280px,96vw);max-height:82vh}
.present-bar{display:flex;gap:14px;align-items:center;color:#e2e8f0}
.present-bar button{padding:9px 16px;border-radius:999px;border:1px solid #334155;background:#0f172a;color:#fff;cursor:pointer}
.present-notes{color:#94a3b8;margin:0;max-width:900px;text-align:center}
.trans-fade{animation:transFade .6s ease both}.trans-push{animation:transPush .55s ease both}
.trans-wipe{animation:transWipe .6s ease both}.trans-zoom{animation:transZoom .55s ease both}
.trans-split{animation:transSplit .6s ease both}
@keyframes transFade{from{opacity:0}to{opacity:1}}
@keyframes transPush{from{opacity:.4;transform:translateX(70px)}to{opacity:1;transform:none}}
@keyframes transWipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes transZoom{from{opacity:0;transform:scale(.82)}to{opacity:1;transform:scale(1)}}
@keyframes transSplit{from{clip-path:inset(50% 0 50% 0)}to{clip-path:inset(0 0 0 0)}}
.print-area{display:none}
/* --- Điện thoại / màn hình hẹp --- */
@media(max-width:1100px){
  .brand-text{display:none}.saved{display:none}.panel{width:248px}.slides{width:176px}
}
@media(max-width:900px){
  .topbar{gap:5px;padding:0 7px}
  .home-label,.top-save{display:none}
  .deck-title{flex:1 1 auto}
  .btn.ai span:last-child{display:none}
  .btn.primary{padding:7px 10px}
  .ribbon{min-height:76px;padding:5px 6px 3px}
  .group{padding:0 6px}.rbtn{min-width:52px;font-size:11.5px}
  .ribbon-hint{display:none}
  main{flex-direction:column}
  .slides{width:auto;flex:none;display:flex;gap:10px;align-items:flex-start;overflow-x:auto;overflow-y:hidden;padding:10px;border-right:none;border-bottom:1px solid #dbe2ef}
  .thumb-row{flex:none;width:132px;margin-bottom:0}
  .thumb-num{display:none}
  .thumb-title{display:none}
  .thumb-actions{display:flex;top:-7px}
  .add-slide-btn{width:auto;flex:none;align-self:center;margin:0}
  .canvas-wrap{padding:12px}
  .canvas{width:min(1120px,100%,max(280px,calc((100dvh - 392px)*1.7778)))}
  .present-canvas{width:min(1280px,96vw)}
  .status-hint{display:none}
  .panel-toggle{display:inline-flex}
  .panel{position:fixed;left:0;right:0;bottom:0;top:auto;width:auto;max-height:58dvh;z-index:9500;border-left:none;border-top:2px solid #0037b0;border-radius:16px 16px 0 0;box-shadow:0 -12px 40px #0f172a40;transform:translateY(105%);transition:transform .25s ease;visibility:hidden}
  .panel.open{transform:none;visibility:visible}
  .panel-close{display:grid}
}
@media(max-width:520px){
  .brand{display:none}.top-sep{display:none}
  .deck-title{font-size:13px;padding:6px 4px}
  .btn.primary span:last-child{display:none}
  .btn.primary{padding:7px 9px}
  .ribbon-tabs button{padding:6px 11px}
  .thumb-row{width:112px}
  .statusbar{font-size:12px;padding:0 8px}
}

/* --- Layout giống PPTist cũ: trắng/xám nhạt, xanh nhẹ --- */
.app{background:#e8e8e8;color:#333}
.topbar{height:40px;background:#fff;color:#333;border-bottom:1px solid #e3e3e3;box-shadow:none;padding:0 8px;gap:6px}
.home-btn{border:none;color:#666;padding:5px 7px;border-radius:4px}.home-btn .ms{font-size:18px}
.home-btn:hover{background:#f0f0f0;color:#4182e0}
.brand{font-size:14px;color:#333}.brand-mark{width:22px;height:22px;border-radius:4px;background:#4182e0;color:#fff;font-size:13px;box-shadow:none}
.brand-text small{color:#4182e0}.top-sep{background:#e3e3e3;height:20px}
.deck-title{color:#333;font-size:14px;padding:4px 7px;border-radius:4px}
.deck-title:hover,.deck-title:focus{border-color:#d9d9d9;background:#fafafa}
.saved{color:#999;font-size:12px}
.topbar .icon-btn{color:#666;width:30px;height:30px;border-radius:4px}.topbar .icon-btn:hover:not(:disabled){background:#f0f0f0;color:#4182e0}
.topbar .btn{background:#fff;border-color:#d9d9d9;color:#444;padding:5px 10px;border-radius:4px;font-size:13px}
.topbar .btn:hover:not(:disabled){background:#f5f9ff;color:#4182e0;border-color:#bcd3f5}
.btn.primary{background:#4182e0!important;border-color:#4182e0!important}
.btn.primary:hover:not(:disabled){background:#3570c4!important}
.btn.ai{color:#4182e0!important}
.ai-bar{background:#f5f9ff;color:#333;border-bottom:1px solid #dbe7f7;padding:7px 12px}
.ai-bar .ai-spark{color:#4182e0}.ai-bar input{border:1px solid #d9d9d9;border-radius:4px;padding:7px 10px}.ai-bar small{color:#888}
.ribbon-tabs{background:#fafafa;padding:0 10px;border-bottom:1px solid #e3e3e3}
.ribbon-tabs button{padding:6px 14px;font-size:13px;color:#555;border-radius:0}
.ribbon-tabs button:hover{color:#4182e0}
.ribbon-tabs button.on{background:#fff;border-color:#e3e3e3;color:#4182e0;box-shadow:0 -2px 0 #4182e0 inset;font-weight:600}
.ribbon{background:#fff;border-bottom:1px solid #e3e3e3;padding:5px 8px;min-height:52px;align-items:center}
.group{border-right:1px solid #eee;padding:0 8px;justify-content:center}
.group-label{display:none}
.rbtn{flex-direction:row;min-width:0;padding:6px 8px;border-radius:4px;font-size:12.5px;color:#444;gap:4px}
.rbtn .ms{font-size:18px;color:#666}
.rbtn:hover:not(:disabled){background:#f0f5fd;border-color:#d3e2f7;color:#4182e0}
.rbtn:hover .ms{color:#4182e0}
.sel{padding:5px;border-radius:4px;border-color:#d9d9d9;background:#fff;font-size:12.5px}
.theme-chip{padding:6px 10px;border-radius:4px}
.slides{width:200px;background:#f5f5f5;border-right:1px solid #e3e3e3;padding:10px 8px}
.thumb{border:1px solid #ddd;border-radius:3px;padding:2px}
.thumb:hover{border-color:#a9c6ee}
.thumb-row.on .thumb{border:2px solid #4182e0;box-shadow:none}
.thumb-num{color:#999}.thumb-row.on .thumb-num{color:#4182e0}
.thumb-canvas{border-radius:2px}.thumb-actions button{border-color:#ddd;border-radius:3px;box-shadow:none}
.stage{background:#e8e8e8;background-image:none}
.canvas{border-radius:2px;box-shadow:0 2px 12px #0002}
.statusbar{background:#fafafa;border-top:1px solid #e3e3e3;color:#888;height:28px}
.panel{width:264px;background:#fafafa;border-left:1px solid #e3e3e3;padding:0 14px 14px}
.panel-head{position:sticky;top:0;background:#fafafa;z-index:2;margin:0 -14px 6px;padding:0 8px;border-bottom:1px solid #e3e3e3}
.panel-tabs{display:flex;flex:1}
.panel-tabs button{flex:1;background:none;border:none;border-bottom:2px solid transparent;padding:10px 2px;font-size:13px;color:#666;cursor:pointer;white-space:nowrap}
.panel-tabs button:hover{color:#4182e0}
.panel-tabs button.on{color:#4182e0;border-bottom-color:#4182e0;font-weight:600}
.panel h3{color:#555;border-top-color:#e8e8e8}
.panel input,.panel textarea,.panel select{border-radius:4px!important;border-color:#d9d9d9!important}
.panel input:focus,.panel textarea:focus,.panel select:focus{outline:none;border-color:#4182e0!important}
.panel input[type=range]{accent-color:#4182e0}
.btn{border-radius:4px;border-color:#d9d9d9;padding:6px 10px;font-size:13px}
.btn:hover:not(:disabled){border-color:#4182e0;color:#4182e0}
.btn.on{background:#eaf2fd;border-color:#4182e0;color:#4182e0}
.hint{background:#fff;border-color:#e3e3e3;border-radius:4px}
.el.selected{outline:1.5px solid #4182e0}
.resize{border-color:#4182e0;width:14px;height:14px;right:-7px;bottom:-7px}
@media(max-width:900px){.panel{border-top-color:#4182e0;border-radius:10px 10px 0 0}.ribbon{min-height:48px}}
@media print{
  .app{position:static;background:#fff;overflow:visible}
  .topbar,.ai-bar,.notice,.ribbon-tabs,.ribbon,main,.present{display:none!important}
  .print-area{display:block}
  .print-slide{width:100%;box-shadow:none;border-radius:0;page-break-after:always;break-after:page}
  @page{size:landscape;margin:8mm}
}
</style>
