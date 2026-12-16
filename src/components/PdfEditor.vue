<template>
  <div class="pdf-app">
    <header class="pdf-bar">
      <button class="icon-btn home-btn" title="Trang chủ" @click="$emit('home')"><span class="ms">home</span></button>
      <div class="pdf-title">{{ fileName || 'PDF chưa đặt tên' }}</div>
      <div class="spacer"></div>
      <button class="btn primary" :disabled="!pageCount" @click="download"><span class="ms">download</span>Tải PDF</button>
    </header>
    <div class="pdf-tabs">
      <span v-for="t in tabs" :key="t.id" class="tab" :class="{active:t.id===activeTabId}" :title="t.name" @click="activateTab(t.id)"><span class="tab-name">{{ t.name }}</span><button class="tab-close" title="Đóng tab" @click.stop="closeTab(t.id)">×</button></span>
      <span class="plus" title="Mở tab mới" @click="newTab()">+</span>
    </div>
    <div class="pdf-ribbon">
      <div class="rgroup"><div class="rbtns">
        <label class="rbtn" title="Mở file PDF"><span class="ms">folder_open</span>Mở PDF<input type="file" accept="application/pdf" hidden @change="openPdf" /></label>
        <label class="rbtn" title="Gộp nhiều PDF"><span class="ms">call_merge</span>Gộp PDF<input type="file" accept="application/pdf" multiple hidden @change="mergePdf" /></label>
        <label class="rbtn word" title="Chuyển Word sang PDF"><span class="ms">description</span>{{ wordBusy ? 'Đang chuyển…' : 'Word → PDF' }}<input type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden :disabled="wordBusy" @change="wordToPdf" /></label>
        <label class="rbtn" title="Ảnh sang PDF"><span class="ms">image</span>Ảnh → PDF<input type="file" accept="image/*" multiple hidden @change="imagesToPdf" /></label>
        <button class="rbtn" title="Tạo PDF trắng" @click="blankPdf"><span class="ms">note_add</span>PDF trắng</button>
        <button class="rbtn" title="Tải PDF đã xử lý (Ctrl+S)" :disabled="!pageCount" @click="download"><span class="ms">download</span>Tải PDF</button>
      </div><div class="rlabel">Tập tin</div></div>
      <div class="rgroup"><div class="rbtns">
        <button class="rbtn" title="Thêm trang" :disabled="!pageCount" @click="addPage"><span class="ms">post_add</span>Thêm trang</button>
        <button class="rbtn" title="Xóa trang hiện tại" :disabled="!pageCount" @click="deletePage"><span class="ms">delete</span>Xóa trang</button>
        <button class="rbtn" title="Xoay tất cả trang" :disabled="!pageCount" @click="rotateAll"><span class="ms">rotate_right</span>Xoay trang</button>
        <button class="rbtn" title="Đánh số trang: mở hộp điều khiển bên phải" :disabled="!pageCount" :class="{active:numOpen}" @click="toggleNum"><span class="ms">format_list_numbered</span>Đánh số</button>
        <button class="rbtn" title="Đóng dấu mờ: mở khung chỉnh sửa bên phải" :disabled="!pageCount" :class="{active:stampOpen}" @click="toggleStamp"><span class="ms">branding_watermark</span>Đóng dấu</button>
        <button class="rbtn" title="Dấu giáp lai: mở hộp điều khiển bên phải" :disabled="!pageCount" :class="{active:seal.open}" @click="toggleSeal"><span class="ms">approval</span>Dấu giáp lai</button>
        <button class="rbtn" :title="selectedPages.length > 1 ? `Tách ${selectedPages.length} trang đã chọn thành 1 file PDF` : 'Tách trang đang xem thành 1 file PDF — Shift+click thumbnail để chọn nhiều trang'" :disabled="!pageCount" @click="splitPdf"><span class="ms">content_cut</span>{{ selectedPages.length > 1 ? `Tách ${selectedPages.length} trang` : 'Tách trang' }}</button>
        <button class="rbtn" title="Cắt lề trang" :disabled="!pageCount" @click="cropPage"><span class="ms">crop</span>Cắt lề</button>
        <button class="rbtn" title="Nén PDF" :disabled="!pageCount" @click="compressPdf"><span class="ms">compress</span>Nén PDF</button>
        <button class="rbtn" title="PDF sang ảnh" :disabled="!pageCount" @click="pdfToImages"><span class="ms">photo_library</span>PDF → ảnh</button>
      </div><div class="rlabel">Trang</div></div>
      <div class="rgroup"><div class="rbtns">
        <button class="rbtn" title="Chỉnh sửa text trên trang" :disabled="!pageCount" :class="{active:editMode}" @click="toggleEdit"><span class="ms">edit_note</span>Sửa text</button>
        <button class="rbtn" title="Thêm text: bấm rồi click/kéo trên trang, gõ trực tiếp tại chỗ" :disabled="!pageCount" :class="{active:addTextMode}" @click="addTextBox"><span class="ms">text_fields</span>Thêm text</button>
        <button class="rbtn" title="Tạo link: mở hộp điều khiển bên phải, bấm chọn dòng hoặc kéo quét nhóm dòng" :disabled="!pageCount" :class="{active:linkOpen}" @click="toggleLink"><span class="ms">link</span>Tạo link</button>
        <button class="rbtn" title="Tô sáng: kéo chuột quét ngang chọn đoạn chữ muốn tô, quét nhiều dòng cũng được; bấm lại đoạn đã tô để xóa tô" :disabled="!pageCount" :class="{active:highlightMode}" @click="highlightText"><span class="ms">highlight</span>Tô sáng</button>
        <button class="rbtn" title="Xóa tô sáng của nhóm đã quét chọn, chưa chọn thì xóa mọi vệt tô trên trang này" :disabled="!pageCount" @click="clearHighlights()"><span class="ms">format_color_reset</span>Xóa tô</button>
        <button class="rbtn" title="Ký tên: mở hộp điều khiển bên phải" :disabled="!pageCount" :class="{active:sign.open}" @click="toggleSign()"><span class="ms">draw</span>Ký tên</button>
        <button class="rbtn" title="Che nhạy cảm: bấm rồi kéo chuột khoanh trực tiếp vùng cần che trên trang, hoặc bấm vào dòng chữ để che cả dòng" :disabled="!pageCount" :class="{active:redactMode}" @click="redactText"><span class="ms">shield</span>Che nhạy cảm</button>
        <button class="rbtn" title="Tìm & thay: mở hộp điều khiển bên phải" :disabled="!pageCount" :class="{active:frOpen}" @click="toggleFindReplace"><span class="ms">find_replace</span>Tìm &amp; thay</button>
        <button class="rbtn" title="Điền form: hiện các ô biểu mẫu để điền trực tiếp trên trang" :disabled="!pageCount" :class="{active:formMode}" @click="toggleForm"><span class="ms">edit_document</span>Điền form</button>
        <button class="rbtn" title="Vẽ & ghi chú: bút vẽ, mũi tên, hình khối, comment" :disabled="!pageCount" :class="{active:drawMode}" @click="toggleDraw"><span class="ms">gesture</span>Vẽ/ghi chú</button>
        <button class="rbtn" title="Mục lục: xem và nhảy tới mục trong PDF" :disabled="!pageCount" :class="{active:outlineOpen}" @click="toggleOutline"><span class="ms">toc</span>Mục lục</button>
        <button class="rbtn" title="Hoàn tác (Ctrl+Z)" :disabled="!pageCount && !historyCount" @click="undoPdf"><span class="ms">undo</span>Hoàn tác</button>
      </div><div class="rlabel">Chỉnh sửa</div></div>
      <div class="rgroup"><div class="rbtns">
        <button class="rbtn" title="Tìm trong PDF (Ctrl+F)" :disabled="!pageCount" @click="findText"><span class="ms">search</span>Tìm kiếm</button>
        <button class="rbtn" title="Trích xuất chữ" :disabled="!pageCount" @click="extractText"><span class="ms">article</span>Trích chữ</button>
        <button class="rbtn" title="In file" :disabled="!pageCount" @click="printPdf"><span class="ms">print</span>In file</button>
        <button class="rbtn ai" title="AI tóm tắt PDF" :disabled="!pageCount" @click="aiSummary"><span class="ms">auto_awesome</span>AI tóm tắt</button>
        <button class="rbtn" title="OCR tiếng Việt trang đang xem (PDF scan)" :disabled="!pageCount || ocrBusy" @click="ocrPage"><span class="ms">document_scanner</span>{{ ocrBusy ? 'Đang OCR…' : 'OCR tiếng Việt' }}</button>
        <button class="rbtn" title="Bảo mật & thông tin file: đặt mật khẩu khi tải, sửa tiêu đề/tác giả" :disabled="!pageCount" :class="{active:secOpen}" @click="secOpen=!secOpen"><span class="ms">lock</span>Bảo mật</button>
        <label class="rbtn" title="So sánh với PDF khác: tìm dòng chữ khác nhau"><span class="ms">compare</span>So sánh PDF<input type="file" accept="application/pdf" hidden :disabled="!pageCount" @change="comparePdf" /></label>
      </div><div class="rlabel">Đọc &amp; AI</div></div>
    </div>
    <div class="pdf-main">
      <aside class="pdf-pages">
        <div class="pages-title">Trang<span v-if="pageCount && selectedPages.length" class="sel-count"> · Đã chọn {{ selectedPages.length }} trang</span></div>
        <p v-if="pageCount > 1" class="sel-hint">Shift+click: chọn dải trang<br />Ctrl+click: chọn từng trang</p>
        <template v-for="n in pageCount" :key="n">
          <div class="thumb" draggable="true" :class="{ active: current === n, selected: selectedPages.includes(n) }" :aria-selected="selectedPages.includes(n)" @click="clickThumb($event, n)" @dragstart="onThumbDragStart($event, n)" @dragover.prevent @drop="dropPage(n)" @contextmenu.prevent="thumbMenu(n)">
            <span v-if="selectedPages.length > 1 && selectedPages.includes(n)" class="thumb-check">✓</span>
            <canvas :ref="el => setThumb(el, n)"></canvas><span>{{ String(n).padStart(2, '0') }}</span>
            <button type="button" class="thumb-delete" draggable="false" title="Xóa trang này" aria-label="Xóa trang này" @click.stop="deletePageAt(n)" @mousedown.stop @dragstart.prevent.stop @contextmenu.stop.prevent><span class="ms">delete</span></button>
          </div>
          <button type="button" class="thumb-insert" draggable="false" title="Thêm trang tại đây" aria-label="Thêm trang tại đây" @click.stop="insertPageAfter(n)" @mousedown.stop @dragstart.prevent.stop @contextmenu.stop.prevent>+</button>
        </template>
        <p v-if="!pageCount" class="hint">Mở file PDF để xem trang</p>
      </aside>
      <section class="pdf-view">
        <div v-show="pageCount" class="page-wrap" :class="{placing:addTextMode}" @mousedown.capture="pageMouseDown" @click.capture="swallowSweepClick"><canvas ref="canvasRef"></canvas>
<div v-for="t in textItems" :key="t.id" class="text-box" :class="{editing:editMode && !highlightMode, dragging:!!t.dragged, hl:t.highlighted, linkmode:linkOpen, linksel:linkOpen && linkWholeLineIds.includes(t.id)}" :title="linkOpen ? (t.hoverLink ? `Đã có link: ${t.hoverLink} — bấm để sửa` : 'Kéo quét chọn đoạn chữ gắn link, hoặc bấm chọn cả dòng') : editMode ? `Sửa cả dòng · font gốc: ${t.fontName || 'không rõ'} · ghi bằng ${t.writeFont || 'Arimo'} · ${Math.round(t.pdfSize)}pt` : (t.hoverLink || '')" :style="textBoxStyle(t)" @click="clickText(t,$event)" @mousedown="startDrag($event,t)" @mousemove="hoverText(t,$event)" @mouseleave="t.hoverLink=''" @contextmenu.prevent="linkMenu(t,$event)">{{ (editMode || (linkOpen && linkSelectedIds.includes(t.id))) ? t.text : t.shown }}</div>
<div v-if="redactSelect" class="redact-select" :style="{left:redactSelect.x+'px',top:redactSelect.y+'px',width:redactSelect.w+'px',height:redactSelect.h+'px'}"></div>
<div v-if="hlSelect" :class="linkOpen ? 'link-select' : 'hl-select'" :style="{left:hlSelect.x+'px',top:hlSelect.y+'px',width:hlSelect.w+'px',height:hlSelect.h+'px'}"></div>
<div v-for="(r,i) in hlPreview" :key="'hlp'+i" :class="linkOpen ? 'link-select' : 'hl-select'" :style="{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'}"></div>
<div v-if="frCurrentStyle" class="fr-current" :style="frCurrentStyle"></div>
<div v-for="(sg,i) in linkPreviewSegs" :key="'lkp'+i" class="link-seg-preview" :style="sg?.style">{{ sg?.text }}</div>
<input v-if="inlineItem" ref="inlineInput" v-model="inlineText" class="inline-edit" :placeholder="inlineItem.added ? 'Gõ chữ rồi Enter' : ''" :style="inlineStyle" @keydown.enter.prevent="commitInline" @keydown.esc.prevent="cancelInline" @blur="inlineBlur" @mousedown.stop @click.stop />
<div v-if="numOpen && pageCount && !applyBusy" class="num-preview" :style="numPreviewStyle" title="Kéo để chỉnh vị trí số trang" @mousedown.prevent="startNumDrag"><img v-if="numIconType==='image' && numImageUrl" :src="numImageUrl" alt="" draggable="false" :style="{height:(numIconSize*1.4)+'px'}" /><span v-else-if="numIconType==='material'" class="ms" :style="{fontSize:(numIconSize*1.4)+'px'}">{{ numIcon }}</span><span>{{ numLabel(current - 1) }}</span></div>
<template v-if="formMode">
  <template v-for="f in formFields" :key="f.id">
    <input v-if="f.type==='text'" class="form-field" :style="f.style" :value="f.value" :placeholder="f.name" @change="setFormField(f, ($event.target as HTMLInputElement).value)" @mousedown.stop @click.stop />
    <input v-else-if="f.type==='checkbox'" type="checkbox" class="form-check" :style="f.style" :checked="f.checked" @change="setFormField(f, ($event.target as HTMLInputElement).checked)" @mousedown.stop @click.stop />
    <select v-else-if="f.type==='dropdown'" class="form-field" :style="f.style" :value="f.value" @change="setFormField(f, ($event.target as HTMLSelectElement).value)" @mousedown.stop @click.stop>
      <option v-for="o in f.options" :key="o" :value="o">{{ o }}</option>
    </select>
  </template>
</template>
<div v-for="o in placedObjs" :key="o.id" class="placed-obj" :class="{selected:selectedObjId===o.id}" :style="placedStyle(o)" :title="(o.kind==='sign'?'Chữ ký':'Dấu giáp lai')+' — bấm chọn rồi phím Delete để xóa, kéo để di chuyển, chuột phải chọn lớp/xóa'" @mousedown.prevent.stop="startPlacedDrag($event,o)" @contextmenu.prevent.stop="openObjMenu($event,o)"></div>
<div v-if="sign.open && sign.url && !applyBusy" class="obj-preview" :style="objPreviewStyle(sign)" title="Kéo chữ ký để di chuyển, chuột phải chọn lớp" @mousedown.prevent="startObjDrag($event,sign)" @contextmenu.prevent="openPreviewMenu($event,sign)"><img :src="sign.url" alt="Chữ ký" draggable="false" /></div>
<div v-if="seal.open && seal.url && !applyBusy && sealSlice" class="obj-preview seal-slice" :style="sealPreviewStyle" title="Phần dấu giáp lai trên trang này — kéo lên/xuống, chuột phải chọn lớp" @mousedown.prevent="startObjDrag($event,seal,true)" @contextmenu.prevent="openPreviewMenu($event,seal)"><img :src="seal.url" alt="Dấu giáp lai" draggable="false" :style="sealImgStyle" /></div>
<div v-if="objMenu" class="obj-menu" :style="{left:objMenu.x+'px',top:objMenu.y+'px'}">
  <button @click="setObjLayer('above')">Lớp trên (nằm trên đối tượng khác)</button>
  <button @click="setObjLayer('below')">Lớp dưới (nằm dưới đối tượng khác)</button>
  <button v-if="objMenu.obj" class="danger" @click="deletePlacedObj">Xóa đối tượng này</button>
</div>
<div v-if="stampOpen && !applyBusy" class="stamp-preview" :style="stampPreviewStyle" title="Kéo để di chuyển dấu" @mousedown.prevent="startStampDrag"><img v-if="stampType==='image' && stampImageUrl" :src="stampImageUrl" alt="Dấu hình" draggable="false" /><span v-else>{{ stampText || 'ĐÓNG DẤU' }}</span></div>
</div>
        <div v-if="!pageCount && !busy" class="empty">
          <span class="ms empty-ic">picture_as_pdf</span>
          <p class="empty-title">Chưa mở file PDF nào</p>
          <p class="empty-sub">Mở file có sẵn, tạo PDF trắng, hoặc chuyển từ Word / ảnh. Xử lý ngay trên trình duyệt, không tải file lên máy chủ.</p>
          <div class="empty-actions">
            <label class="empty-btn primary"><span class="ms">folder_open</span>Mở file PDF<input type="file" accept="application/pdf" hidden @change="openPdf" /></label>
            <button class="empty-btn" @click="blankPdf"><span class="ms">note_add</span>Tạo PDF trắng</button>
            <label class="empty-btn"><span class="ms">description</span>Word → PDF<input type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden :disabled="wordBusy" @change="wordToPdf" /></label>
          </div>
          <small>Gộp, tách, xoay, đánh số trang, đóng dấu mờ, trích xuất chữ, ký tên</small>
        </div>
        <div v-if="busy || applyBusy || wordBusy" class="pdf-busy" role="status" aria-live="polite"><span class="pdf-spinner"></span>{{ wordBusy ? 'Đang chuyển Word sang PDF…' : 'Đang xử lý PDF…' }}</div>
        <div v-if="pageCount" class="pager">
          <button @click="go(-1)">‹</button><span>{{ current }} / {{ pageCount }}</span><button @click="go(1)">›</button>
        </div>
      </section>
      <aside class="pdf-panel" @mousedown="panelMouseDown">
        <div class="panel-tabs"><span class="active">Công cụ</span></div>
        <template v-if="inlineItem">
          <div class="stamp-head"><h4>{{ inlineItem.added ? 'CHỮ ĐANG THÊM' : 'CHỮ ĐANG SỬA' }}</h4><button class="stamp-close" @click="cancelInline">×</button></div>
          <label class="stamp-label">Font</label>
          <select v-model="inlineItem.fontChoice" class="stamp-input">
            <option value="">Giống chữ gốc trên dòng</option>
            <option v-for="(f,k) in NUM_FONTS" :key="k" :value="k">{{ k }}</option>
          </select>
          <label class="stamp-label">Cỡ chữ (pt): {{ Math.round(inlineItem.pdfSize) }}</label>
          <input v-model.number="inlineItem.pdfSize" type="range" min="6" max="72" class="stamp-range" @input="syncInlineSize" />
          <input v-model.number="inlineItem.pdfSize" type="number" min="6" max="200" class="stamp-input" @input="syncInlineSize" />
          <label class="stamp-label">Màu chữ</label>
          <div class="hl-swatches">
            <button v-for="c in REDACT_COLORS" :key="c.value" type="button" class="hl-swatch" :style="{background:c.value}" :title="c.name" @click="setInlineColor(c.value)"></button>
            <label class="hl-custom"><input type="color" :value="inlineColorHex" @input="setInlineColor(($event.target as HTMLInputElement).value)" />Tùy ý</label>
          </div>
          <div class="stamp-seg">
            <button :class="{active:inlineItem.bold}" @click="inlineItem.bold=!inlineItem.bold; inlineItem.boldEdited=true"><b>B Đậm</b></button>
            <button :class="{active:inlineItem.italic}" @click="inlineItem.italic=!inlineItem.italic; inlineItem.italicEdited=true"><i>I Nghiêng</i></button>
            <button :class="{active:inlineItem.underline}" @click="inlineItem.underline=!inlineItem.underline"><u>U Gạch chân</u></button>
          </div>
          <button class="panel-btn" @click="commitInline">Áp dụng</button>
          <button class="stamp-cancel" @click="cancelInline">Hủy</button>
        </template>

        <template v-if="numOpen">
          <div class="stamp-head"><h4>ĐÁNH SỐ TRANG</h4><button class="stamp-close" title="Đóng hộp đánh số" @click="numOpen=false">×</button></div>
          <label class="stamp-label">Vị trí ngang</label>
          <div class="stamp-seg">
            <button :class="{active:!numCustom && numAlign==='left'}" @click="setNumAlign('left')">Trái</button>
            <button :class="{active:!numCustom && numAlign==='center'}" @click="setNumAlign('center')">Giữa</button>
            <button :class="{active:!numCustom && numAlign==='right'}" @click="setNumAlign('right')">Phải</button>
          </div>
          <label class="stamp-label">Vị trí dọc</label>
          <div class="stamp-seg">
            <button :class="{active:!numCustom && numVertical==='top'}" @click="setNumVertical('top')">Trên</button>
            <button :class="{active:!numCustom && numVertical==='bottom'}" @click="setNumVertical('bottom')">Dưới</button>
          </div>
          <p v-if="numCustom" class="stamp-hint">Đang ở vị trí tự do (kéo chuột). Bấm Trái/Giữa/Phải hoặc Trên/Dưới để đặt lại.</p>
          <label class="stamp-label">Kiểu số</label>
          <select v-model="numFormat" class="stamp-input">
            <option value="plain">1, 2, 3</option>
            <option value="padded">01, 02, 03</option>
            <option value="trang">Trang 1, Trang 2</option>
            <option value="fraction">1/N, 2/N</option>
          </select>
          <label class="stamp-label">Bắt đầu từ số</label>
          <input v-model.number="numStart" type="number" min="0" max="9999" class="stamp-input" />
          <label class="stamp-label">Font chữ số</label>
          <select v-model="numFont" class="stamp-input" :style="{fontFamily:NUM_FONTS[numFont].css}">
            <option value="times">Times New Roman</option>
            <option value="arial">Arial</option>
            <option value="tahoma">Tahoma</option>
            <option value="roboto">Roboto</option>
          </select>
          <p v-if="NUM_FONTS[numFont].note" class="stamp-hint">{{ NUM_FONTS[numFont].note }}</p>
          <label class="stamp-label">Cỡ chữ: {{ numSize }} pt</label>
          <input v-model.number="numSize" type="range" min="8" max="36" class="stamp-range" />
          <label class="stamp-label">Màu chữ</label>
          <input v-model="numColor" type="color" class="stamp-color" />
          <label class="stamp-label">Hình / icon cạnh số trang</label>
          <div class="stamp-seg">
            <button :class="{active:numIconType==='none'}" @click="numIconType='none'">Không</button>
            <button :class="{active:numIconType==='material'}" @click="numIconType='material'">Icon</button>
            <button :class="{active:numIconType==='image'}" @click="numIconType='image'">Hình</button>
          </div>
          <template v-if="numIconType==='material'">
            <div class="num-icons">
              <button v-for="ic in numIconPresets" :key="ic" type="button" :class="{active:numIcon===ic}" :title="ic" @click="numIcon=ic"><span class="ms">{{ ic }}</span></button>
            </div>
          </template>
          <template v-else-if="numIconType==='image'">
            <label class="stamp-file">{{ numImageName || 'Chọn ảnh từ máy' }}<input type="file" accept="image/*" hidden @change="pickNumImage" /></label>
            <img v-if="numImageUrl" :src="numImageUrl" class="stamp-thumb" alt="Xem trước hình cạnh số trang" />
          </template>
          <template v-if="numIconType!=='none'">
            <label class="stamp-label">Kích cỡ hình/icon: {{ numIconSize }} pt</label>
            <input v-model.number="numIconSize" type="range" min="8" max="64" class="stamp-range" />
          </template>
          <label class="stamp-label">Độ mờ: {{ numOpacity }}%</label>
          <input v-model.number="numOpacity" type="range" min="5" max="100" class="stamp-range" />
          <p class="stamp-hint">Xem trước trực tiếp trên trang — kéo số trang bằng chuột để đặt vị trí tự do.</p>
          <label class="stamp-radio"><input v-model="numScope" type="radio" value="current" /> Trang hiện tại</label>
          <label class="stamp-radio"><input v-model="numScope" type="radio" value="all" /> Tất cả trang</label>
          <label class="stamp-radio"><input v-model="numSkipFirst" type="checkbox" /> Bỏ qua trang đầu</label>
          <button class="panel-btn" :disabled="applyBusy" @click="applyPageNumbers">{{ applyBusy ? 'Đang áp dụng…' : 'Áp dụng đánh số' }}</button>
          <button class="stamp-cancel" @click="numOpen=false">Hủy (bỏ xem trước)</button>
        </template>
        <template v-if="stampOpen">
          <div class="stamp-head"><h4>ĐÓNG DẤU</h4><button class="stamp-close" title="Đóng khung đóng dấu" @click="stampOpen=false">×</button></div>
          <div class="stamp-seg">
            <button :class="{active:stampType==='text'}" @click="stampType='text'">Chữ</button>
            <button :class="{active:stampType==='image'}" @click="stampType='image'">Hình</button>
          </div>
          <template v-if="stampType==='text'">
            <label class="stamp-label">Nội dung dấu</label>
            <input v-model="stampText" class="stamp-input" placeholder="Nhập chữ đóng dấu" />
            <label class="stamp-label">Font chữ dấu</label>
            <select v-model="stampFont" class="stamp-input" :style="{fontFamily:NUM_FONTS[stampFont].css}">
              <option value="times">Times New Roman</option>
              <option value="arial">Arial</option>
              <option value="tahoma">Tahoma</option>
              <option value="roboto">Roboto</option>
            </select>
            <p v-if="NUM_FONTS[stampFont].note" class="stamp-hint">{{ NUM_FONTS[stampFont].note }}</p>
            <label class="stamp-label">Cỡ chữ: {{ stampSize }} pt</label>
            <input v-model.number="stampSize" type="range" min="10" max="120" class="stamp-range" />
            <label class="stamp-label">Màu chữ</label>
            <input v-model="stampColor" type="color" class="stamp-color" />
          </template>
          <template v-else>
            <label class="stamp-label">Hình đóng dấu</label>
            <label class="stamp-file">{{ stampImageName || 'Chọn ảnh từ máy' }}<input type="file" accept="image/*" hidden @change="pickStampImage" /></label>
            <img v-if="stampImageUrl" :src="stampImageUrl" class="stamp-thumb" alt="Xem trước hình dấu" />
            <div v-if="stampCheckView" class="seal-check" :class="{warn:!stampCheckView.ok}">
              <b>Kiểm tra con dấu</b>
              <p>{{ stampCheckView.okSize?'✓':'⚠' }} Đường kính: <b>{{ stampCheckView.diamMm.toFixed(1) }} mm</b> (chuẩn tròn 36 mm)</p>
              <p>{{ stampCheckView.okColor?'✓':'⚠' }} Màu mực: <span class="seal-swatch" :style="{background:stampCheckView.colorHex}"></span><b>{{ stampCheckView.colorName }}</b> (chuẩn đỏ)</p>
              <p>{{ stampCheckView.okDpi?'✓':'⚠' }} Độ phân giải: <b>{{ stampCheckView.imgW }}×{{ stampCheckView.imgH }}px</b>, nét dấu {{ stampCheckView.inkW }}×{{ stampCheckView.inkH }}px · {{ Math.round(stampCheckView.effDpi) }} DPI ở cỡ hiện tại (chuẩn 300 DPI = 425px cho 36mm)</p>
              <p v-if="!stampCheckView.ok" class="seal-warn-text">Con dấu đang lệch chuẩn. Mặc định vẫn giữ nguyên kích thước gốc, chỉ chỉnh khi bạn bấm nút dưới.</p>
              <button v-if="!stampCheckView.ok" class="stamp-cancel seal-fix" @click="fixStampStandard">Chỉnh về chuẩn 36mm đỏ</button>
            </div>
            <label class="stamp-label">Kích cỡ hình: {{ Math.round(stampImageW*10)/10 }}% chiều rộng trang</label>
            <input v-model.number="stampImageW" type="range" min="1" max="200" step="0.1" class="stamp-range" />
          </template>
          <label class="stamp-label">Độ mờ: {{ stampOpacity }}%</label>
          <input v-model.number="stampOpacity" type="range" min="5" max="100" class="stamp-range" />
          <label class="stamp-label">Góc nghiêng: {{ stampAngle }}°</label>
          <input v-model.number="stampAngle" type="range" min="-90" max="90" class="stamp-range" />
          <p class="stamp-hint">Kéo dấu trên trang để di chuyển tới vị trí tùy ý.</p>
          <label class="stamp-radio"><input v-model="stampScope" type="radio" value="current" /> Trang hiện tại</label>
          <label class="stamp-radio"><input v-model="stampScope" type="radio" value="all" /> Tất cả trang</label>
          <button class="panel-btn" :disabled="applyBusy" @click="applyStamp">{{ applyBusy ? 'Đang áp dụng…' : 'Áp dụng đóng dấu' }}</button>
          <button class="stamp-cancel" @click="stampOpen=false">Hủy (bỏ xem trước)</button>
        </template>
        <template v-if="linkOpen">
          <div class="stamp-head"><h4>TẠO LINK</h4><button class="stamp-close" title="Đóng hộp tạo link" @click="linkOpen=false">×</button></div>
          <p class="stamp-hint">Kéo chuột quét ngang trong dòng để chọn đúng đoạn chữ muốn gắn link (không bắt buộc cả dòng); quét nhiều dòng cũng được, bấm 1 dòng chọn cả dòng. Đoạn đã có link bấm vào sẽ hiện link hiện tại để sửa/xóa.</p>
          <p v-if="linkSegs.length" class="link-selinfo">Đã chọn đoạn chữ: “{{ linkOrigText.slice(0,90) }}”</p>
          <p v-else class="link-selinfo">Chưa chọn đoạn chữ nào ạ.</p>
          <label class="stamp-label">Chữ hiển thị của link (sửa/xóa được)</label>
          <textarea v-model="linkDisplayText" class="stamp-input link-display" rows="2" :disabled="!linkSegs.length" placeholder="Chữ hiện trên trang, bấm vào mở link"></textarea>
          <p class="stamp-hint">Xóa/sửa chữ trong ô trên là chữ trên trang đổi theo khi áp dụng, vẫn giữ font/cỡ gốc.</p>
          <label class="stamp-label">Địa chỉ link (URL)</label>
          <input v-model="linkUrl" class="stamp-input" placeholder="vd: khoahuynhanh.github.io/office-tieng-viet" @keydown.enter.prevent="applyLink" />
          <p v-if="linkUrl.trim() && linkNormalized" class="stamp-hint">Sẽ gắn: {{ linkNormalized }}</p>
          <p v-else-if="linkUrl.trim()" class="link-error">Link chưa hợp lệ ạ — kiểm tra lại địa chỉ nhé.</p>
          <label class="stamp-label">Màu chữ link</label>
          <input v-model="linkColor" type="color" class="stamp-color" />
          <label class="stamp-radio"><input v-model="linkUnderline" type="checkbox" /> Gạch chân</label>
          <label class="stamp-radio"><input v-model="linkBold" type="checkbox" /> Chữ đậm</label>
          <p class="stamp-hint">Xem trước trực tiếp trên dòng đã chọn, giữ nguyên font và cỡ chữ gốc.</p>
          <button class="panel-btn" :disabled="applyBusy || !linkSegs.length || !linkDisplayText.trim() || !linkNormalized" @click="applyLink">{{ applyBusy ? 'Đang áp dụng…' : (linkSegHasLink ? 'Áp dụng sửa link' : 'Áp dụng gắn link') }}</button>
          <button v-if="linkSegHasLink" class="stamp-cancel link-delete" :disabled="applyBusy" @click="deleteLink">Xóa link khỏi đoạn đã chọn</button>
          <button class="stamp-cancel" @click="linkOpen=false">Hủy (bỏ xem trước)</button>
        </template>
        <template v-if="highlightMode">
          <div class="stamp-head"><h4>TÔ SÁNG</h4><button class="stamp-close" title="Đóng hộp tô sáng" @click="highlightText">×</button></div>
          <p class="stamp-hint">Kéo chuột quét ngang trong dòng để chọn đúng đoạn chữ muốn tô (từ chữ này tới chữ kia); quét nhiều dòng thì dòng đầu từ điểm bắt đầu, dòng giữa trọn, dòng cuối tới điểm kết thúc. Bấm 1 dòng tô cả dòng, bấm lại đoạn đã tô để xóa. Vệt tô nằm dưới chữ, chỉ 1 lớp.</p>
          <label class="stamp-label">Màu tô</label>
          <div class="hl-swatches">
            <button v-for="c in HL_COLORS" :key="c.value" type="button" class="hl-swatch" :class="{active:hlColor===c.value}" :style="{background:c.value}" :title="c.name" @click="hlColor=c.value"></button>
            <label class="hl-custom" title="Chọn màu tô tùy ý"><input type="color" v-model="hlColor" />Tùy ý</label>
          </div>
          <label class="stamp-label">Độ mờ vệt tô: {{ hlOpacity }}%</label>
          <input v-model.number="hlOpacity" type="range" min="15" max="90" class="stamp-range" />
          <p class="stamp-hint">Màu + độ mờ đang chọn áp cho lần tô tiếp theo. Quét lại đoạn đã tô cùng màu để xóa tô; chọn màu/độ mờ khác rồi quét lại đoạn đã tô để đổi tại chỗ, không chồng lớp.</p>
          <button class="stamp-cancel" @click="clearHighlights('group')">Xóa tô nhóm vừa quét chọn</button>
          <button class="stamp-cancel link-delete" @click="clearHighlights('page')">Xóa mọi vệt tô trên trang này</button>
        </template>

        <template v-if="searchOpen">
          <div class="stamp-head"><h4>TÌM KIẾM</h4><button class="stamp-close" @click="searchOpen=false">×</button></div>
          <input v-model="searchQuery" class="stamp-input" placeholder="Nhập chữ cần tìm" @keydown.enter="doSearch" />
          <button class="panel-btn" @click="doSearch">Tìm</button>
          <p v-if="searchStatus" class="stamp-hint">{{ searchStatus }}</p>
        </template>
        <template v-if="outlineOpen">
          <div class="stamp-head"><h4>MỤC LỤC</h4><button class="stamp-close" @click="outlineOpen=false">×</button></div>
          <p v-if="!outlineItems.length" class="stamp-hint">PDF này không có mục lục sẵn.</p>
          <button v-for="(o,i) in outlineItems" :key="i" class="outline-item" :style="{paddingLeft:(8+o.level*14)+'px'}" @click="goOutline(o)">{{ o.title }}<span v-if="o.page"> · tr.{{ o.page }}</span></button>
          <button class="stamp-cancel" @click="outlineOpen=false">Đóng</button>
        </template>
        <template v-if="drawMode">
          <div class="stamp-head"><h4>VẼ &amp; GHI CHÚ</h4><button class="stamp-close" @click="toggleDraw">×</button></div>
          <label class="stamp-label">Công cụ</label>
          <div class="redact-styles">
            <button type="button" :class="{active:drawTool==='pen'}" @click="drawTool='pen'">Bút vẽ tay</button>
            <button type="button" :class="{active:drawTool==='arrow'}" @click="drawTool='arrow'">Mũi tên</button>
            <button type="button" :class="{active:drawTool==='rect'}" @click="drawTool='rect'">Hình chữ nhật</button>
            <button type="button" :class="{active:drawTool==='ellipse'}" @click="drawTool='ellipse'">Hình tròn/elip</button>
            <button type="button" :class="{active:drawTool==='note'}" @click="drawTool='note'">Comment (bấm vào trang)</button>
          </div>
          <label class="stamp-label">Màu</label>
          <div class="hl-swatches">
            <button v-for="c in REDACT_COLORS" :key="c.value" type="button" class="hl-swatch" :class="{active:drawColor===c.value}" :style="{background:c.value}" :title="c.name" @click="drawColor=c.value"></button>
            <label class="hl-custom"><input type="color" v-model="drawColor" />Tùy ý</label>
          </div>
          <label class="stamp-label">Độ dày nét: {{ drawWidth }}pt</label>
          <input v-model.number="drawWidth" type="range" min="1" max="8" class="stamp-range" />
          <template v-if="drawTool==='note'">
            <label class="stamp-label">Nội dung comment</label>
            <input v-model="noteText" class="stamp-input" placeholder="Nhập ghi chú rồi bấm vào trang" />
          </template>
          <p class="stamp-hint">Kéo trên trang để vẽ. Hoàn tác để xóa nét vừa vẽ.</p>
          <button class="stamp-cancel" @click="toggleDraw">Tắt vẽ/ghi chú</button>
        </template>
        <template v-if="pdfPwOpen">
          <div class="stamp-head"><h4>PDF CÓ MẬT KHẨU</h4><button class="stamp-close" title="Đóng" @click="cancelPdfPassword">×</button></div>
          <p class="stamp-hint">{{ pdfPwWrong ? 'Mật khẩu chưa đúng, nhập lại ạ.' : 'File PDF này có mật khẩu mở file. Nhập mật khẩu để mở — mật khẩu chỉ dùng trên máy này, không gửi đi đâu.' }}</p>
          <label class="stamp-label">Mật khẩu mở PDF</label>
          <input ref="pdfPwInput" v-model="pdfPw" type="password" class="stamp-input" placeholder="Nhập mật khẩu" @keydown.enter.prevent="submitPdfPassword" />
          <button class="panel-btn" @click="submitPdfPassword">Mở PDF</button>
          <button class="stamp-cancel" @click="cancelPdfPassword">Hủy</button>
        </template>

        <template v-if="redactMode">
          <div class="stamp-head"><h4>CHE NHẠY CẢM</h4><button class="stamp-close" title="Đóng hộp che nhạy cảm" @click="redactText">×</button></div>
          <p class="stamp-hint">Kéo chuột khoanh vùng cần che ngay trên trang, hoặc bấm vào dòng chữ để che cả dòng.</p>
          <label class="stamp-label">Kiểu che</label>
          <div class="redact-styles">
            <button type="button" :class="{active:redactStyle==='solid'}" @click="redactStyle='solid'">Hộp màu</button>
            <button type="button" :class="{active:redactStyle==='pixel'}" @click="redactStyle='pixel'">Làm vỡ hạt (che mặt phim)</button>
            <button type="button" :class="{active:redactStyle==='blur'}" @click="redactStyle='blur'">Làm mờ nhòe</button>
          </div>
          <template v-if="redactStyle==='solid'">
            <label class="stamp-label">Màu che</label>
            <div class="hl-swatches">
              <button v-for="c in REDACT_COLORS" :key="c.value" type="button" class="hl-swatch" :class="{active:redactColor===c.value}" :style="{background:c.value}" :title="c.name" @click="redactColor=c.value"></button>
              <label class="hl-custom" title="Chọn màu che tùy ý"><input type="color" v-model="redactColor" />Tùy ý</label>
            </div>
          </template>
          <template v-else>
            <label class="stamp-label">Độ mạnh {{ redactStyle==='pixel' ? 'vỡ hạt' : 'làm mờ' }}: {{ redactStrength }}%</label>
            <input v-model.number="redactStrength" type="range" min="10" max="100" class="stamp-range" />
          </template>
          <label class="stamp-label">Độ đậm lớp che (opacity): {{ redactOpacity }}%</label>
          <input v-model.number="redactOpacity" type="range" min="10" max="100" class="stamp-range" />
          <p class="stamp-hint">100% là che kín hẳn. Hạ xuống nếu muốn lớp che trong mờ, vẫn thấy lờ mờ bên dưới.</p>
          <button class="stamp-cancel" @click="redactText">Tắt che nhạy cảm</button>
        </template>

        <template v-if="frOpen">
          <div class="stamp-head"><h4>TÌM &amp; THAY</h4><button class="stamp-close" title="Đóng hộp tìm & thay" @click="frOpen=false">×</button></div>
          <label class="stamp-label">Nội dung tìm</label>
          <input ref="frFindInput" v-model="frFind" class="stamp-input" placeholder="Nhập chữ cần tìm" @input="frInvalidate" @keydown.enter.prevent="frFindNext" />
          <label class="stamp-label">Nội dung thay thế</label>
          <input v-model="frReplace" class="stamp-input" placeholder="Nhập chữ thay thế (để trống để xóa)" @keydown.enter.prevent="frReplaceThis" />
          <label class="stamp-radio"><input v-model="frCase" type="checkbox" @change="frInvalidate" /> Phân biệt hoa/thường</label>
          <p class="fr-status" aria-live="polite">{{ frStatus }}</p>
          <p v-if="frMatches.length" class="link-selinfo">Tìm thấy {{ frMatches.length }} chỗ<template v-if="frIndex>=0"> · đang ở chỗ {{ frIndex+1 }}/{{ frMatches.length }} (trang {{ frMatches[frIndex].page }})</template></p>
          <button class="panel-btn" :disabled="frBusy || !frFind" @click="frFindNext">{{ frBusy ? 'Đang xử lý…' : 'Tìm' }}</button>
          <div class="fr-actions">
            <button class="stamp-cancel" :disabled="frBusy || !frFind" @click="frReplaceThis">Thay chỗ này</button>
            <button class="stamp-cancel" :disabled="frBusy || !frFind" @click="frReplaceAll">Thay tất cả</button>
          </div>
          <p class="stamp-hint">Tìm trong toàn bộ tài liệu. Chữ thay giữ nguyên font, cỡ, màu, đậm/nghiêng của dòng gốc; bấm Hoàn tác trên thanh công cụ để khôi phục.</p>
          <button class="stamp-cancel" @click="frOpen=false">Đóng</button>
        </template>
        <template v-if="sign.open">
          <div class="stamp-head"><h4>KÝ TÊN</h4><button class="stamp-close" title="Đóng hộp ký tên" @click="sign.open=false">×</button></div>
          <label class="stamp-label">Hình chữ ký (PNG/JPG)</label>
          <label class="stamp-file">{{ sign.name || 'Up hình chữ ký từ máy' }}<input type="file" accept="image/png,image/jpeg" hidden @change="pickObjImage($event,'sign')" /></label>
          <img v-if="sign.url" :src="sign.url" class="stamp-thumb obj-thumb" alt="Xem trước chữ ký" />
          <label class="stamp-label">Hoặc vẽ tay ký tại đây</label>
          <canvas ref="signPad" class="sign-pad" width="600" height="220" @pointerdown="padDown" @pointermove="padMove" @pointerup="padUp" @pointerleave="padUp"></canvas>
          <button class="stamp-cancel" @click="clearPad">Xóa nét vẽ tay</button>
          <label class="stamp-radio"><input v-model="sign.removeBg" type="checkbox" @change="processObj('sign')" /> Tách nền (bỏ nền trắng/sáng)</label>
          <label class="stamp-label">Ngưỡng tách nền: {{ sign.threshold }}</label>
          <input v-model.number="sign.threshold" type="range" min="120" max="252" class="stamp-range" @input="processObj('sign')" />
          <label class="stamp-label">Độ rõ nét (ký mờ tăng lên): {{ sign.strength }}%</label>
          <input v-model.number="sign.strength" type="range" min="0" max="100" class="stamp-range" @input="processObj('sign')" />
          <label class="stamp-radio"><input v-model="sign.colorize" type="checkbox" @change="processObj('sign')" /> Đổi màu chữ ký</label>
          <input v-if="sign.colorize" v-model="sign.color" type="color" class="stamp-color" @input="processObj('sign')" />
          <label class="stamp-label">Kích thước: {{ sign.scale }}% (100% = nguyên bản 300dpi)</label>
          <input v-model.number="sign.scale" type="range" min="20" max="300" class="stamp-range" />
          <p v-if="sign.pxW" class="stamp-hint">Kích thước thật: {{ objSizeCm(sign) }} · {{ sign.pxW }}×{{ sign.pxH }}px ở 300dpi, không tự phóng/thu.</p>
          <label class="stamp-label">Lớp</label>
          <div class="stamp-seg">
            <button :class="{active:sign.layer==='above'}" @click="sign.layer='above'">Nằm trên</button>
            <button :class="{active:sign.layer==='below'}" @click="sign.layer='below'">Nằm dưới</button>
          </div>
          <p class="stamp-hint">Kéo chữ ký trên trang để đặt vị trí. Áp dụng xong chọn lại kéo được, chuột phải chọn lớp.</p>
          <button class="panel-btn" :disabled="applyBusy || !sign.url" @click="applySign">{{ applyBusy ? 'Đang áp dụng…' : 'Áp dụng ký tên trang này' }}</button>
          <button class="stamp-cancel" @click="sign.open=false">Hủy (bỏ xem trước)</button>
        </template>
        <template v-if="seal.open">
          <div class="stamp-head"><h4>DẤU GIÁP LAI</h4><button class="stamp-close" title="Đóng hộp dấu giáp lai" @click="seal.open=false">×</button></div>
          <label class="stamp-label">Hình con dấu (PNG/JPG)</label>
          <label class="stamp-file">{{ seal.name || 'Nhập hình con dấu từ máy' }}<input type="file" accept="image/png,image/jpeg" hidden @change="pickObjImage($event,'seal')" /></label>
          <img v-if="seal.url" :src="seal.url" class="stamp-thumb obj-thumb" alt="Xem trước con dấu" />
          <label class="stamp-radio"><input v-model="seal.removeBg" type="checkbox" @change="processObj('seal')" /> Tách nền con dấu</label>
          <label class="stamp-label">Ngưỡng tách nền: {{ seal.threshold }}</label>
          <input v-model.number="seal.threshold" type="range" min="120" max="252" class="stamp-range" @input="processObj('seal')" />
          <label class="stamp-label">Độ rõ nét: {{ seal.strength }}%</label>
          <input v-model.number="seal.strength" type="range" min="0" max="100" class="stamp-range" @input="processObj('seal')" />
          <label class="stamp-radio"><input v-model="seal.colorize" type="checkbox" @change="processObj('seal')" /> Đổi màu con dấu</label>
          <input v-if="seal.colorize" v-model="seal.color" type="color" class="stamp-color" @input="processObj('seal')" />
          <label class="stamp-label">Kích thước: {{ Math.round(seal.scale*10)/10 }}% (100% = nguyên bản 300dpi)</label>
          <input v-model.number="seal.scale" type="range" min="5" max="600" step="0.1" class="stamp-range" />
          <p v-if="seal.pxW" class="stamp-hint">Kích thước thật: {{ objSizeCm(seal) }} · {{ seal.pxW }}×{{ seal.pxH }}px ở 300dpi, không tự phóng/thu.</p>
          <div v-if="sealCheckView" class="seal-check" :class="{warn:!sealCheckView.ok}">
            <b>Kiểm tra con dấu</b>
            <p>{{ sealCheckView.okSize?'✓':'⚠' }} Đường kính: <b>{{ sealCheckView.diamMm.toFixed(1) }} mm</b> (chuẩn tròn 36 mm)</p>
            <p>{{ sealCheckView.okColor?'✓':'⚠' }} Màu mực: <span class="seal-swatch" :style="{background:sealCheckView.colorHex}"></span><b>{{ sealCheckView.colorName }}</b> (chuẩn đỏ)</p>
            <p>{{ sealCheckView.okDpi?'✓':'⚠' }} Độ phân giải: <b>{{ sealCheckView.imgW }}×{{ sealCheckView.imgH }}px</b>, nét dấu {{ sealCheckView.inkW }}×{{ sealCheckView.inkH }}px · {{ Math.round(sealCheckView.effDpi) }} DPI ở cỡ hiện tại (chuẩn 300 DPI = 425px cho 36mm)</p>
            <p v-if="!sealCheckView.ok" class="seal-warn-text">Con dấu đang lệch chuẩn. Mặc định vẫn giữ nguyên kích thước gốc, chỉ chỉnh khi bạn bấm nút dưới.</p>
            <button v-if="!sealCheckView.ok" class="stamp-cancel seal-fix" @click="fixSealStandard">Chỉnh về chuẩn 36mm đỏ</button>
          </div>
          <label class="stamp-label">Độ mờ: {{ seal.opacity }}%</label>
          <input v-model.number="seal.opacity" type="range" min="10" max="100" class="stamp-range" />
          <label class="stamp-label">Vị trí mép</label>
          <div class="stamp-seg">
            <button :class="{active:seal.side==='left'}" @click="seal.side='left'">Mép trái</button>
            <button :class="{active:seal.side==='right'}" @click="seal.side='right'">Mép phải</button>
          </div>
          <label class="stamp-label">Trang bắt đầu – kết thúc (tổng {{ pageCount }} trang)</label>
          <div class="seal-range">
            <input v-model.number="seal.from" type="number" min="1" :max="pageCount" class="stamp-input" />
            <span>–</span>
            <input v-model.number="seal.to" type="number" min="1" :max="pageCount" class="stamp-input" />
          </div>
          <p class="stamp-hint">Dấu chia đều {{ sealCount }} phần cho {{ sealCount }} trang, mỗi trang một phần ở mép {{ seal.side==='right'?'phải':'trái' }}, ghép lại thành dấu trọn. Kéo phần dấu lên/xuống để chỉnh vị trí dọc.</p>
          <label class="stamp-label">Lớp</label>
          <div class="stamp-seg">
            <button :class="{active:seal.layer==='above'}" @click="seal.layer='above'">Nằm trên</button>
            <button :class="{active:seal.layer==='below'}" @click="seal.layer='below'">Nằm dưới</button>
          </div>
          <button class="panel-btn" :disabled="applyBusy || !seal.url" @click="applySeal">{{ applyBusy ? 'Đang áp dụng…' : 'Áp dụng dấu giáp lai' }}</button>
          <button class="stamp-cancel" @click="seal.open=false">Hủy (bỏ xem trước)</button>
        </template>
        <template v-if="secOpen">
          <div class="stamp-head"><h4>BẢO MẬT &amp; THÔNG TIN</h4><button class="stamp-close" @click="secOpen=false">×</button></div>
          <label class="stamp-label">Tiêu đề</label>
          <input v-model="metaTitle" class="stamp-input" placeholder="Tiêu đề tài liệu" />
          <label class="stamp-label">Tác giả</label>
          <input v-model="metaAuthor" class="stamp-input" placeholder="Tên tác giả" />
          <button class="panel-btn" @click="applyMeta">Lưu thông tin file</button>
          <label class="stamp-label">Mật khẩu mở file khi tải xuống</label>
          <input v-model="exportPw" type="password" class="stamp-input" placeholder="Để trống nếu không đặt" />
          <p v-if="exportPw && exportPw.length < 4" class="stamp-hint">Mật khẩu quá ngắn, nhập ít nhất 4 ký tự ạ.</p>
          <button class="panel-btn" :disabled="exportPw.length < 4" @click="downloadWithPassword">Tải PDF có mật khẩu</button>
          <p class="stamp-hint">Người nhận phải nhập đúng mật khẩu mới mở được. Quên mật khẩu là không mở lại được.</p>
        </template>
        <h4>PDF</h4><p>{{ status }}</p>
        <h4>AI</h4>
        <textarea v-model="aiPrompt" rows="3" placeholder="Hỏi AI về nội dung PDF"></textarea>
        <button class="panel-btn" :disabled="aiBusy" @click="askAi">{{ aiBusy ? 'AI đang trả lời…' : 'Hỏi AI về PDF' }}</button>
        <div class="ai-result" v-if="aiResult">{{ aiResult }}</div>
      </aside>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, nextTick, computed, onMounted, onBeforeUnmount } from 'vue'
import message from '@/utils/message'
import { askAiText } from '@/utils/ai'
defineEmits<{ (e: 'home'): void }>()
const fileName = ref(''); const status = ref('Chưa mở file PDF.'); const busy = ref(false)
const pageCount = ref(0); const current = ref(1); const selectedPages = ref<number[]>([]); let anchorPage = 1; const historyCount = ref(0); let deletedFileName = ''
const canvasRef = ref<HTMLCanvasElement>()
const aiPrompt = ref(''); const aiBusy = ref(false); const aiResult = ref('')
const stampOpen = ref(false); const stampType = ref<'text'|'image'>('text')
const stampText = ref('OFFICE TIẾNG VIỆT'); const stampSize = ref(42); const stampColor = ref('#dc2626')
const stampImageUrl = ref(''); const stampImageName = ref(''); const stampImageW = ref(40)
const stampOpacity = ref(35); const stampAngle = ref(-30); const stampScope = ref<'current'|'all'>('all')
const stampX = ref(0.5); const stampY = ref(0.5)
let stampImageBytes: Uint8Array | null = null; let stampImageMime = ''
const stampCheck = ref<any>(null) // kết quả kiểm tra con dấu hình: đường kính/màu mực/px
// --- Đánh số trang: hộp điều khiển panel phải giống Đóng dấu ---
const numOpen = ref(false); const applyBusy = ref(false) // khóa Áp dụng: bấm đúp không ghi chồng 2 lần
const numAlign = ref<'left'|'center'|'right'>('center'); const numVertical = ref<'top'|'bottom'>('bottom')
const numCustom = ref(false); const numX = ref(0.5); const numY = ref(0.96)
const numSize = ref(12); const numColor = ref('#334155'); const numOpacity = ref(100)
const numFormat = ref<'plain'|'padded'|'trang'|'fraction'>('plain'); const numStart = ref(1)
// Font Đánh số + Đóng dấu: xem trước dùng font thật trên máy (thiếu thì bản nguồn mở tương đương),
// áp dụng nhúng bản nguồn mở cùng dáng chữ, đủ dấu tiếng Việt.
const NUM_FONTS = {
  times: { css: "'Times New Roman',Tinos,serif", url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/tinos/Tinos-Regular.ttf', boldUrl: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/tinos/Tinos-Bold.ttf', note: 'Khi ghi vào PDF dùng Tinos (nguồn mở, cùng dáng Times New Roman).' },
  arial: { css: "Arial,Arimo,sans-serif", url: 'https://cdn.jsdelivr.net/gh/googlefonts/arimo@main/fonts/ttf/Arimo-Regular.ttf', boldUrl: 'https://cdn.jsdelivr.net/gh/googlefonts/arimo@main/fonts/ttf/Arimo-Bold.ttf', note: 'Khi ghi vào PDF dùng Arimo (nguồn mở, cùng dáng Arial).' },
  tahoma: { css: "Tahoma,'DejaVu Sans',sans-serif", url: 'https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSans.ttf', boldUrl: 'https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSans-Bold.ttf', note: 'Tahoma không có bản nguồn mở: khi ghi vào PDF dùng DejaVu Sans gần nhất.' },
  roboto: { css: "Roboto,sans-serif", url: 'https://cdn.jsdelivr.net/gh/googlefonts/roboto@main/src/hinted/Roboto-Regular.ttf', boldUrl: 'https://cdn.jsdelivr.net/gh/googlefonts/roboto@main/src/hinted/Roboto-Bold.ttf', note: '' },
} as const
const numFont = ref<keyof typeof NUM_FONTS>('roboto')
const stampFont = ref<keyof typeof NUM_FONTS>('roboto') // mặc định Roboto Bold như dấu cũ
const ensureNumPreviewFonts = () => {
  if (document.querySelector('link[data-num-fonts]')) return
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.numFonts = '1'
  l.href = 'https://fonts.googleapis.com/css2?family=Anton&family=Arimo:ital,wght@0,400;0,700;1,400;1,700&family=Be+Vietnam+Pro:ital,wght@0,400;0,700;1,400;1,700&family=Comic+Neue:ital,wght@0,400;0,700;1,400;1,700&family=Dancing+Script:wght@400;700&family=Roboto:ital,wght@0,400;0,700;1,400;1,700&family=Tinos:ital,wght@0,400;0,700;1,400;1,700&display=swap'
  document.head.appendChild(l)
}
const numScope = ref<'current'|'all'>('all'); const numSkipFirst = ref(false)
const numIconType = ref<'none'|'material'|'image'>('none'); const numIcon = ref('star'); const numIconSize = ref(18)
const numIconPresets = ['star', 'favorite', 'bookmark', 'picture_as_pdf', 'school', 'auto_awesome', 'verified', 'eco']
const numImageUrl = ref(''); const numImageName = ref('')
let numImageBytes: Uint8Array | null = null; let numImageMime = ''
const numLabel = (idx: number) => {
  const n = (Number(numStart.value) || 0) + idx
  if (numFormat.value === 'padded') return String(n).padStart(2, '0')
  if (numFormat.value === 'trang') return 'Trang ' + n
  if (numFormat.value === 'fraction') return n + '/' + ((Number(numStart.value) || 0) + pageCount.value - 1)
  return String(n)
}
const numPreviewStyle = computed(() => ({
  left: (numCustom.value ? numX.value * 100 : numAlign.value === 'left' ? 7 : numAlign.value === 'right' ? 93 : 50) + '%',
  top: (numCustom.value ? numY.value * 100 : numVertical.value === 'top' ? 4 : 96) + '%',
  opacity: (numSkipFirst.value && current.value === 1 ? 0.25 : 1) * numOpacity.value / 100,
  transform: 'translate(-50%,-50%)',
  fontSize: (numSize.value * 1.4) + 'px', color: numColor.value, fontFamily: NUM_FONTS[numFont.value].css,
}))
const toggleNum = () => { numOpen.value = !numOpen.value; if (numOpen.value) { stampOpen.value = false; linkOpen.value = false; highlightMode.value = false; frOpen.value = false; closeObjPanels(); ensureNumPreviewFonts() } }
const toggleStamp = () => { stampOpen.value = !stampOpen.value; if (stampOpen.value) { numOpen.value = false; linkOpen.value = false; highlightMode.value = false; frOpen.value = false; closeObjPanels(); ensureNumPreviewFonts() } }
const setNumAlign = (a: 'left'|'center'|'right') => { numAlign.value = a; numCustom.value = false }
const setNumVertical = (v: 'top'|'bottom') => { numVertical.value = v; numCustom.value = false }
const stampPreviewStyle = computed(() => ({
  left: (stampX.value * 100) + '%', top: (stampY.value * 100) + '%',
  opacity: stampOpacity.value / 100,
  transform: `translate(-50%,-50%) rotate(${stampAngle.value}deg)`,
  fontSize: (stampSize.value * 1.4) + 'px', color: stampColor.value, fontFamily: NUM_FONTS[stampFont.value].css,
  width: stampType.value === 'image' ? stampImageW.value + '%' : 'auto',
}))
const editMode = ref(false); const addTextMode = ref(false); const wordBusy = ref(false); const highlightMode = ref(false); const redactMode = ref(false); const redactSelect = ref<any>(null)
const pdfPwOpen = ref(false); const pdfPw = ref(''); const pdfPwWrong = ref(false); const pdfPwInput = ref<HTMLInputElement|null>(null)
let pdfPwCallback: ((pw:string)=>void)|null = null; let pdfPwReject: (()=>void)|null = null
const submitPdfPassword = () => { const cb = pdfPwCallback; pdfPwCallback = null; pdfPwReject = null; pdfPwOpen.value = false; cb?.(pdfPw.value); pdfPw.value = '' }
const cancelPdfPassword = () => { const rj = pdfPwReject; pdfPwCallback = null; pdfPwReject = null; pdfPwOpen.value = false; pdfPw.value = ''; rj?.() }
const redactStyle = ref<'solid'|'pixel'|'blur'>('solid'); const redactColor = ref('#000000')
const redactOpacity = ref(100); const redactStrength = ref(70)
const REDACT_COLORS = [
  { name:'Đen', value:'#000000' }, { name:'Trắng', value:'#ffffff' }, { name:'Đỏ', value:'#dc2626' },
  { name:'Xanh dương', value:'#2563eb' }, { name:'Xám', value:'#6b7280' }, { name:'Vàng', value:'#eab308' },
];
const textItems = ref<any[]>([])
// --- Tạo link: hộp điều khiển panel phải giống Đóng dấu ---
const linkOpen = ref(false); const linkUrl = ref(''); const linkColor = ref('#2563eb')
const linkUnderline = ref(true); const linkBold = ref(false); const linkSelectedIds = ref<string[]>([])
// Đoạn chữ đã chọn gắn link (quét trong dòng như tô sáng): mỗi đoạn {id,x1,x2,from,to,text}
const linkSegs = ref<any[]>([]); const linkDisplayText = ref(''); const linkOrigText = ref('')
const linkPreviewSegs = computed(() => {
  if (!linkOpen.value || !linkSegs.value.length) return []
  const edited = linkDisplayText.value !== linkOrigText.value
  return linkSegs.value.map((sg:any,i:number)=>{
    const t = textItems.value.find((x:any)=>x.id===sg.id); if (!t) return null
    const text = edited ? (i===0 ? linkDisplayText.value : '') : sg.text
    return { text, style:{ left:(sg.x1*1.4)+'px', top:t.y+'px', minWidth:Math.max(2,(sg.x2-sg.x1)*1.4)+'px', height:t.h+'px',
      fontSize:t.size+'px', fontFamily:t.cssFont, fontWeight:linkBold.value?700:400,
      fontStyle:t.italic?'italic':'normal', textDecoration:linkUnderline.value?'underline':'none', color:linkColor.value, outline:'1.5px solid #2563eb', outlineOffset:'1px' } }
  }).filter(Boolean)
})
let linkPage = 0
const linkSelectedLines = computed(() => textItems.value.filter((t:any)=>linkSelectedIds.value.includes(t.id)))
// Annotation Link chồng lấp đúng đoạn đã chọn (không tính link ở đoạn khác cùng dòng).
const linkAnnotsOfSeg = (t:any, x1:number, x2:number) => (t?.linkRects || []).filter((r:any)=> Math.min(r.rect[2],x2) > Math.max(r.rect[0],x1))
const linkSegHasLink = computed(() => linkSegs.value.some((sg:any)=> linkAnnotsOfSeg(textItems.value.find((x:any)=>x.id===sg.id), sg.x1, sg.x2).length))
// Chỉ viền đặc cả dòng khi đoạn chọn phủ gần hết dòng; quét 2 chữ thì chỉ khung đoạn đó (link-seg-preview), không viền cả dòng.
const linkWholeLineIds = computed(() => linkSegs.value.filter((sg:any)=>{ const t=textItems.value.find((x:any)=>x.id===sg.id); return t && (sg.x2-sg.x1) >= t.pdfW*0.95 }).map((sg:any)=>sg.id))
// Chuẩn hóa URL: thiếu giao thức thì tự thêm https://, kiểm tra hợp lệ thật.
const normalizeUrl = (raw: string): string => {
  let u = (raw || '').trim(); if (!u || /\s/.test(u)) return ''
  if (/^(mailto|tel):/i.test(u)) { try { return new URL(u).href } catch { return '' } }
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(u)) u = 'https://' + u.replace(/^\/\//, '')
  try { const url = new URL(u)
    if (!/^https?:$/.test(url.protocol)) return ''
    if (url.hostname !== 'localhost' && !url.hostname.includes('.')) return ''
    return url.href } catch { return '' }
}
const linkNormalized = computed(() => normalizeUrl(linkUrl.value))
const hexOf = (c:any) => '#' + (c||[0,0,0]).map((v:number)=>Math.round(Math.min(1,Math.max(0,v))*255).toString(16).padStart(2,'0')).join('')
// Kiểu hiển thị dòng text: khi đang chọn gắn link, dòng đã chọn xem trước đúng màu/đậm/gạch chân sẽ ghi, font/cỡ gốc giữ nguyên.
const textBoxStyle = (t:any) => {
  return { left:t.x+'px', top:t.y+'px', width:t.w+'px', height:t.h+'px', fontSize:t.size+'px', fontFamily:t.cssFont,
    fontWeight:t.bold ? 700 : 400, fontStyle:t.italic?'italic':'normal',
    // Con trỏ tay CHỈ khi chuột đang nằm đúng đoạn chữ có link, chữ đen còn lại trong dòng là con trỏ thường.
    cursor: (!editMode.value && t.hoverLink) ? 'pointer' : '' }
}
// Hover theo đúng Rect đoạn link: tooltip + con trỏ tay chỉ hiện trên đoạn chữ xanh có link,
// trỏ vào chữ đen còn lại trong cùng dòng tuyệt đối không ra link.
const hoverText = (t:any, e: MouseEvent) => {
  const r = (e.currentTarget as HTMLElement)?.getBoundingClientRect?.()
  if (!r || !r.width || !(t.linkRects||[]).length) { if (t.hoverLink) t.hoverLink = ''; return }
  const px = t.pdfX + (e.clientX-r.left)/r.width*t.pdfW
  const hit = (t.linkRects||[]).find((x:any)=> px >= x.rect[0] && px <= x.rect[2])
  const url = hit?.url || ''
  if (t.hoverLink !== url) t.hoverLink = url
}
const hlSelect = ref<any>(null); const hlPreview = ref<any[]>([]); let hlSelectedIds: string[] = []; let hlSelectedRects: number[][] = []
const HL_COLORS = [
  { name:'Vàng', value:'#ffeb59' }, { name:'Xanh lá', value:'#8ce99a' },
  { name:'Xanh dương', value:'#74c0fc' }, { name:'Hồng', value:'#faa2c1' },
  { name:'Cam', value:'#ffc078' },
]
const hlColor = ref('#ffeb59'); const hlOpacity = ref(55); let hlBusy = false
// --- Tìm & thay: hộp điều khiển panel phải giống Đóng dấu, không toast/hộp thoại ---
const frOpen = ref(false); const frFind = ref(''); const frReplace = ref(''); const frCase = ref(false)
const frMatches = ref<any[]>([]); const frIndex = ref(-1); const frBusy = ref(false)
const frStatus = ref('Nhập nội dung tìm rồi bấm Tìm ạ.'); const frFindInput = ref<HTMLInputElement>()
let frSearchedKey = ''
const frCurrent = computed(() => frIndex.value >= 0 ? frMatches.value[frIndex.value] || null : null)
// Khung đánh dấu đúng đoạn chữ đang tìm trên trang (theo mép từng chữ như tô sáng).
const frCurrentStyle = computed(() => {
  const m = frCurrent.value
  if (!frOpen.value || !m || m.page !== current.value) return null
  const edges = hlCharEdges(m.line)
  const x1 = edges[m.start] ?? m.line.pdfX, x2 = edges[m.end] ?? (m.line.pdfX + m.line.pdfW)
  return { left:(x1*1.4)+'px', top:m.line.y+'px', width:Math.max(4,(x2-x1)*1.4)+'px', height:m.line.h+'px' }
})
const frInvalidate = () => { frMatches.value = []; frIndex.value = -1; frSearchedKey = ''
  frStatus.value = frFind.value ? 'Bấm Tìm để tìm trong toàn bộ tài liệu ạ.' : 'Nhập nội dung tìm rồi bấm Tìm ạ.' }
let suppressTextClickUntil = 0
// Click ngay sau khi thả chuột quét đoạn: nuốt ở capture, tuyệt đối không để clickText chọn lại cả dòng.
const swallowSweepClick = (e: MouseEvent) => { if (Date.now() < suppressTextClickUntil) { e.stopPropagation(); e.preventDefault() } }

// --- Ký tên + Dấu giáp lai: hộp điều khiển panel phải ---
// Kích thước mặc định giữ nguyên bản: hình 300dpi -> inch = px/300 -> pt = px/300*72,
// không tự phóng/thu; chỉ đổi khi người dùng kéo thanh kích thước (scale %).
const pagePtW = ref(595); const pagePtH = ref(842)
const mkObj = (kind:string) => ({ open:false, url:'', name:'', pxW:0, pxH:0, scale:100, threshold:215, strength:50,
  color: kind==='sign' ? '#1e3a8a' : '#dc2626', colorize:false, removeBg:true, opacity:100,
  x:0.72, y:0.82, layer:'above' as 'above'|'below', side:'right' as 'left'|'right', from:1, to:1,
  check:null as any })
const sign = ref(mkObj('sign')); const seal = ref(mkObj('seal'))
const objSrc: Record<string, { bmp:any, w:number, h:number } | null> = { sign:null, seal:null }
const objPng: Record<string, Uint8Array | null> = { sign:null, seal:null }
const objOf = (kind:string) => kind==='sign' ? sign.value : seal.value
const objWidthPt = (o:any) => o.pxW / 300 * 72 * o.scale / 100
const objHeightPt = (o:any) => o.pxH / 300 * 72 * o.scale / 100
const objSizeCm = (o:any) => (objWidthPt(o)/72*2.54).toFixed(1) + ' × ' + (objHeightPt(o)/72*2.54).toFixed(1) + ' cm'
// Kiểm tra con dấu chuẩn: tròn đường kính 36mm, mực đỏ, 300 DPI (36mm ở 300dpi = 425px).
// Phân tích nét dấu thật (bỏ nền trắng/trong suốt quanh dấu) để đo đường kính + nhận diện màu mực.
const SEAL_STD_MM = 36, SEAL_STD_PX = Math.round(SEAL_STD_MM/25.4*300) // 425px
const inkColorName = (r:number,g:number,b:number) => {
  const mx=Math.max(r,g,b), mn=Math.min(r,g,b), sat=mx? (mx-mn)/mx : 0
  if (sat < 0.18) return mx < 90 ? 'đen' : 'xám'
  let h = 0; const d = mx-mn
  if (mx===r) h = ((g-b)/d)%6; else if (mx===g) h = (b-r)/d+2; else h = (r-g)/d+4
  h *= 60; if (h<0) h+=360
  if (h<15||h>=345) return 'đỏ'; if (h<45) return 'cam'; if (h<70) return 'vàng'
  if (h<160) return 'xanh lá'; if (h<255) return 'xanh dương'; return 'tím'
}
const analyzeSealImage = (bmp:any) => {
  const cap=900, k=Math.min(1,cap/Math.max(bmp.width,bmp.height))
  const cw=Math.max(1,Math.round(bmp.width*k)), ch=Math.max(1,Math.round(bmp.height*k))
  const c=document.createElement('canvas'); c.width=cw; c.height=ch
  const ctx=c.getContext('2d')!; ctx.drawImage(bmp,0,0,cw,ch)
  const d=ctx.getImageData(0,0,cw,ch).data
  let minX=cw,minY=ch,maxX=-1,maxY=-1, sr=0,sg=0,sb=0,sn=0
  const cats:Record<string,number>={}
  for (let i=0;i<d.length;i+=4) {
    const r=d[i],g=d[i+1],b=d[i+2],a=d[i+3]
    const lum=0.299*r+0.587*g+0.114*b, sat=Math.max(r,g,b)?(Math.max(r,g,b)-Math.min(r,g,b))/Math.max(r,g,b):0
    if (a<20 || (lum>238 && sat<0.12)) continue // nền trắng/trong suốt, không phải nét dấu
    const px=(i/4)%cw, py=Math.floor(i/4/cw)
    if(px<minX)minX=px; if(px>maxX)maxX=px; if(py<minY)minY=py; if(py>maxY)maxY=py
    const name=inkColorName(r,g,b); cats[name]=(cats[name]||0)+1
    if (sat>0.18) { sr+=r; sg+=g; sb+=b; sn++ }
  }
  const inkW = maxX>=0 ? Math.round((maxX-minX+1)/k) : bmp.width
  const inkH = maxY>=0 ? Math.round((maxY-minY+1)/k) : bmp.height
  const colorName = Object.entries(cats).sort((x,y)=>y[1]-x[1])[0]?.[0] || 'không rõ'
  const hex = (v:number)=>Math.round(v).toString(16).padStart(2,'0')
  const colorHex = sn ? '#'+hex(sr/sn)+hex(sg/sn)+hex(sb/sn) : '#334155'
  return { imgW:bmp.width, imgH:bmp.height, inkW, inkH, colorName, colorHex, isRed:colorName==='đỏ' }
}
const sealCheckOf = (chk:any, diamMm:number, isRed:boolean, colorName:string, colorHex:string) => {
  if (!chk || !diamMm) return null
  const effDpi = Math.max(chk.inkW,chk.inkH)/(diamMm/25.4)
  const okSize = Math.abs(diamMm-SEAL_STD_MM) <= 1, okColor = isRed, okDpi = effDpi >= 270
  return { ...chk, diamMm, effDpi, colorName, colorHex, okSize, okColor, okDpi, ok: okSize&&okColor&&okDpi }
}
// Đóng dấu hình: đường kính hiện tại theo % chiều rộng trang đang chọn.
const stampCheckView = computed(() => { const chk=stampCheck.value; if (!chk) return null
  const totalPt = pagePtW.value*stampImageW.value/100
  const diamMm = Math.max(totalPt*chk.inkW/chk.imgW, totalPt*chk.inkW/chk.imgW*chk.inkH/chk.inkW)/72*25.4
  return sealCheckOf(chk, diamMm, chk.isRed, chk.colorName, chk.colorHex) })
// Dấu giáp lai: đường kính hiện tại theo scale % (100% = nguyên bản 300dpi).
const sealCheckView = computed(() => { const o:any=seal.value, chk=o.check; if (!chk) return null
  const diamMm = Math.max(chk.inkW,chk.inkH)/300*25.4*o.scale/100
  const effName = o.colorize ? inkColorName(...(hexRgb(o.color).map((v:number)=>Math.round(v*255)) as [number,number,number])) : chk.colorName
  return sealCheckOf(chk, diamMm, effName==='đỏ', effName, o.colorize ? o.color : chk.colorHex) })
const fixSealStandard = async () => { const o:any=seal.value, chk=o.check; if (!chk) return
  o.scale = Math.round(SEAL_STD_MM/(Math.max(chk.inkW,chk.inkH)/300*25.4)*1000)/10 // đúng 36mm
  o.colorize = true; o.color = '#dc2626'; await processObj('seal')
  message.info('Đã chỉnh con dấu về chuẩn: đường kính 36mm, mực đỏ (nét dấu ' + Math.max(chk.inkW,chk.inkH) + 'px, chuẩn 300 DPI = ' + SEAL_STD_PX + 'px)') }
const sealCount = computed(() => Math.max(1, Math.min(pageCount.value||1, seal.value.to) - Math.max(1, seal.value.from) + 1))
const sealSlice = computed(() => { const i = current.value - Math.max(1, seal.value.from); return i >= 0 && i < sealCount.value ? i : null })
const objPreviewStyle = (o:any) => ({ left:(o.x*100)+'%', top:(o.y*100)+'%', width:(objWidthPt(o)/pagePtW.value*100)+'%',
  opacity:o.opacity/100, transform:'translate(-50%,-50%)', zIndex:o.layer==='below'?3:7 })
const sealPreviewStyle = computed(() => { const o:any = seal.value; const slicePt = objWidthPt(o)/sealCount.value
  return { left:(o.side==='right' ? 100 - slicePt/pagePtW.value*50 : slicePt/pagePtW.value*50)+'%', top:(o.y*100)+'%',
    width:(slicePt/pagePtW.value*100)+'%', opacity:o.opacity/100, transform:'translate(-50%,-50%)', zIndex:o.layer==='below'?3:7 } })
const sealImgStyle = computed(() => ({ width:(sealCount.value*100)+'%', maxWidth:'none',
  marginLeft: seal.value.side==='right' ? (-(sealSlice.value||0)*100)+'%' : (-(sealCount.value-1-(sealSlice.value||0))*100)+'%' }))
const closeObjPanels = () => { sign.value.open = false; seal.value.open = false; objMenu.value = null }
const toggleSign = () => { sign.value.open = !sign.value.open; if (sign.value.open) { seal.value.open=false; stampOpen.value=false; numOpen.value=false; linkOpen.value=false; highlightMode.value=false; frOpen.value=false } }
const toggleSeal = () => { seal.value.open = !seal.value.open; if (seal.value.open) { sign.value.open=false; stampOpen.value=false; numOpen.value=false; linkOpen.value=false; highlightMode.value=false; frOpen.value=false; seal.value.from = 1; seal.value.to = pageCount.value; seal.value.y = 0.5 } }
// Tách nền + rõ nét + đổi màu: nền sáng -> trong suốt theo ngưỡng, nét mờ được tăng đậm.
let processSeq: Record<string,number> = { sign:0, seal:0 }
const processObj = async (kind:string) => {
  const src = objSrc[kind]; const o:any = objOf(kind); if (!src) return
  const seq = ++processSeq[kind]
  const cap = 1800, k = Math.min(1, cap / Math.max(src.w, src.h))
  const cw = Math.max(1, Math.round(src.w*k)), ch = Math.max(1, Math.round(src.h*k))
  const c = document.createElement('canvas'); c.width = cw; c.height = ch
  const ctx = c.getContext('2d')!; ctx.drawImage(src.bmp, 0, 0, cw, ch)
  const img = ctx.getImageData(0,0,cw,ch); const d = img.data
  const [cr,cg,cb] = hexRgb(o.color).map((v:number)=>Math.round(v*255))
  const boost = 0.55 + o.strength/55 // 50% -> x1.46 đậm nét, ký mờ rõ hơn
  let minX=cw, minY=ch, maxX=-1, maxY=-1
  for (let i=0;i<d.length;i+=4) {
    const lum = 0.299*d[i] + 0.587*d[i+1] + 0.114*d[i+2]
    let a = d[i+3]
    if (o.removeBg) a = Math.round(a * Math.min(1, Math.max(0, (o.threshold - lum) / 45)))
    a = Math.min(255, Math.round(a * boost))
    if (o.colorize) { d[i]=cr; d[i+1]=cg; d[i+2]=cb }
    else if (o.strength > 50) { const f = 1 - (o.strength-50)/130; d[i]*=f; d[i+1]*=f; d[i+2]*=f }
    d[i+3] = a
    if (a > 12) { const px=(i/4)%cw, py=Math.floor(i/4/cw); if(px<minX)minX=px; if(px>maxX)maxX=px; if(py<minY)minY=py; if(py>maxY)maxY=py }
  }
  ctx.putImageData(img,0,0)
  // Cắt khoảng trong suốt thừa quanh nét (tỉ lệ px gốc giữ nguyên nên kích thước thật không đổi).
  let out = c
  if (maxX >= 0 && (minX>0 || minY>0 || maxX<cw-1 || maxY<ch-1)) {
    out = document.createElement('canvas'); out.width = maxX-minX+1; out.height = maxY-minY+1
    out.getContext('2d')!.drawImage(c, minX, minY, out.width, out.height, 0, 0, out.width, out.height)
  }
  const blob = await new Promise<Blob|null>(r=>out.toBlob(r,'image/png'))
  if (!blob || seq !== processSeq[kind]) return
  objPng[kind] = new Uint8Array(await blob.arrayBuffer())
  if (o.url) URL.revokeObjectURL(o.url)
  o.url = URL.createObjectURL(blob)
  o.pxW = Math.round(out.width/k); o.pxH = Math.round(out.height/k) // px gốc tương ứng ở 300dpi
}
const pickObjImage = async (e:Event, kind:string) => {
  const input = e.target as HTMLInputElement; const f = input.files?.[0]; input.value=''; if (!f) return
  const bmp = await createImageBitmap(f)
  objSrc[kind] = { bmp, w:bmp.width, h:bmp.height }
  const o:any = objOf(kind); o.name = f.name; o.scale = 100 // giữ nguyên kích thước bản đầu
  if (kind==='seal') o.check = analyzeSealImage(bmp) // kiểm tra đường kính/màu mực/px, chưa tự chỉnh
  await processObj(kind)
  message.info((kind==='sign'?'Chữ ký':'Con dấu') + ' ' + o.pxW + '×' + o.pxH + 'px, kích thước thật ' + objSizeCm(o) + ' (300dpi) — kéo trên trang để đặt vị trí')
}
// Vẽ tay ký: nét vẽ trên khung, dùng làm hình chữ ký (nền trong suốt).
const signPad = ref<HTMLCanvasElement>(); let padDrawing = false; let padLast: any = null
const padPos = (e:PointerEvent) => { const c = signPad.value!; const r = c.getBoundingClientRect()
  return { x:(e.clientX-r.left)*c.width/r.width, y:(e.clientY-r.top)*c.height/r.height } }
const padDown = (e:PointerEvent) => { padDrawing = true; padLast = padPos(e); (e.target as HTMLElement).setPointerCapture?.(e.pointerId) }
const padMove = (e:PointerEvent) => { if (!padDrawing || !signPad.value) return
  const ctx = signPad.value.getContext('2d')!; const p = padPos(e)
  ctx.strokeStyle = sign.value.colorize ? sign.value.color : '#1e3a8a'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  ctx.beginPath(); ctx.moveTo(padLast.x, padLast.y); ctx.lineTo(p.x, p.y); ctx.stroke(); padLast = p }
const padUp = async () => { if (!padDrawing) return; padDrawing = false
  if (!signPad.value) return
  const bmp = await createImageBitmap(signPad.value)
  objSrc.sign = { bmp, w:bmp.width, h:bmp.height }; sign.value.name = 'Chữ ký vẽ tay'; sign.value.scale = 100
  await processObj('sign') }
const clearPad = () => { const c = signPad.value; if (c) c.getContext('2d')!.clearRect(0,0,c.width,c.height) }
const startObjDrag = (e:MouseEvent, o:any, verticalOnly=false) => {
  const wrap = (e.currentTarget as HTMLElement).parentElement; if (!wrap) return
  const move = (ev:MouseEvent) => { const r = wrap.getBoundingClientRect()
    if (!verticalOnly) o.x = Math.min(0.98, Math.max(0.02, (ev.clientX-r.left)/r.width))
    o.y = Math.min(0.98, Math.max(0.02, (ev.clientY-r.top)/r.height)) }
  const up = () => { document.removeEventListener('mousemove',move); document.removeEventListener('mouseup',up) }
  document.addEventListener('mousemove',move); document.addEventListener('mouseup',up)
}
// Đối tượng đã đặt (chữ ký/dấu): nhận diện qua annotation ẩn OTV-OBJ, chọn lại kéo + chuột phải chọn lớp.
const placedObjs = ref<any[]>([]); const objMenu = ref<any>(null); const selectedObjId = ref('')
const formMode = ref(false); const formFields = ref<any[]>([])
const drawMode = ref(false); const outlineOpen = ref(false); const outlineItems = ref<any[]>([])
const drawTool = ref<'pen'|'arrow'|'rect'|'ellipse'|'note'>('pen'); const drawColor = ref('#dc2626'); const drawWidth = ref(2); const noteText = ref('')
const searchOpen = ref(false); const searchQuery = ref(''); const searchStatus = ref('')
const ocrBusy = ref(false); const secOpen = ref(false); const metaTitle = ref(''); const metaAuthor = ref(''); const exportPw = ref('')
const placedStyle = (o:any) => ({ left:(o.rect[0]/pagePtW.value*100)+'%', top:((pagePtH.value-o.rect[3])/pagePtH.value*100)+'%',
  width:((o.rect[2]-o.rect[0])/pagePtW.value*100)+'%', height:((o.rect[3]-o.rect[1])/pagePtH.value*100)+'%', zIndex:o.layer==='below'?3:7 })
const openObjMenu = (e:MouseEvent, o:any) => { objMenu.value = { x:e.clientX, y:e.clientY, obj:o, preview:null } }
const openPreviewMenu = (e:MouseEvent, o:any) => { objMenu.value = { x:e.clientX, y:e.clientY, obj:null, preview:o } }
const inlineItem = ref<any>(null); const inlineText = ref(''); const inlineInput = ref<HTMLInputElement>()
const inlineStyle = computed(() => { const t = inlineItem.value; if (!t) return {}; const c = t.color || [0,0,0]
  return { left:(t.x-2)+'px', top:(t.y-2)+'px', width:Math.max(t.w+16,120)+'px', height:Math.max(t.h+4, t.pdfSize*1.4*1.3)+'px',
    fontSize:(t.pdfSize*1.4)+'px', fontFamily:t.fontChoice ? (NUM_FONTS as any)[t.fontChoice].css : t.cssFont, fontWeight:t.bold?700:400, fontStyle:t.italic?'italic':'normal',
    textDecoration:t.underline?'underline':'none', color:`rgb(${Math.round(c[0]*255)},${Math.round(c[1]*255)},${Math.round(c[2]*255)})` } })
const inlineColorHex = computed(() => { const c = inlineItem.value?.color || [0,0,0]
  return '#'+c.map((v:number)=>Math.round(v*255).toString(16).padStart(2,'0')).join('') })
const setInlineColor = (hex:string) => { if (inlineItem.value) { inlineItem.value.color = hexRgb(hex); inlineItem.value.colorEdited = true } }
const syncInlineSize = () => { const t = inlineItem.value; if (t) { t.size = t.pdfSize*1.4; t.h = t.size*1.25 } }
let bytes: Uint8Array | null = null
let pdfDoc: any = null
let dragPage = 0
const thumbs: Record<number, HTMLCanvasElement> = {}
const setThumb = (el: any, n: number) => { if (el) thumbs[n] = el }
const selectOnly = (n: number) => { selectedPages.value = [n]; anchorPage = n }
const clickThumb = (e: MouseEvent, n: number) => {
  if (e.shiftKey) {
    const from = Math.min(anchorPage, n), to = Math.max(anchorPage, n)
    selectedPages.value = Array.from({ length: to - from + 1 }, (_, i) => from + i)
    current.value = n
  } else if (e.ctrlKey || e.metaKey) {
    selectedPages.value = selectedPages.value.includes(n)
      ? selectedPages.value.filter(x => x !== n)
      : [...selectedPages.value, n].sort((a, b) => a - b)
    anchorPage = n
    if (selectedPages.value.includes(n)) current.value = n
  } else {
    selectOnly(n); current.value = n
  }
  renderPage()
}
const onThumbDragStart = (e: DragEvent, n: number) => {
  // Shift/Ctrl+click là chọn trang, không kéo thả sắp xếp.
  if (e.shiftKey || e.ctrlKey || e.metaKey) { e.preventDefault(); return }
  dragPage = n
}

// Danh sách tab thật: mỗi tab giữ bytes/tên/trang riêng, × đóng đúng tab đó.
type PdfTab = { id: number; name: string; data: Uint8Array | null; page: number }
const tabs = ref<PdfTab[]>([{ id: 1, name: 'PDF chưa đặt tên', data: null, page: 1 }]); const activeTabId = ref(1); let tabSeq = 1
const snapshotTab = () => { const t = tabs.value.find(x => x.id === activeTabId.value); if (t) { t.name = fileName.value || 'PDF chưa đặt tên'; t.data = bytes; t.page = current.value } }
const clearView = () => {
  bytes = null; pdfDoc = null; fileName.value = ''; pageCount.value = 0; current.value = 1; selectedPages.value = []; anchorPage = 1
  textItems.value = []; inlineItem.value = null; stampOpen.value = false; numOpen.value = false; linkOpen.value = false; frOpen.value = false; frMatches.value = []; frIndex.value = -1; frSearchedKey = ''; closeObjPanels(); linkSelectedIds.value = []; linkSegs.value = []; linkDisplayText.value=''; linkOrigText.value=''; editMode.value = false; addTextMode.value = false; highlightMode.value = false; redactMode.value = false; redactSelect.value = null; aiResult.value = ''
  status.value = 'Chưa mở file PDF.'
  if (canvasRef.value) { canvasRef.value.width = 0; canvasRef.value.height = 0 }
  Object.keys(thumbs).forEach(k => delete thumbs[Number(k)])
}
const newTab = () => {
  snapshotTab()
  const t: PdfTab = { id: ++tabSeq, name: 'PDF chưa đặt tên', data: null, page: 1 }
  tabs.value.push(t); activeTabId.value = t.id; history = []; historyCount.value = 0; clearView()
}
const activateTab = async (id: number) => {
  if (id === activeTabId.value) return
  snapshotTab()
  const t = tabs.value.find(x => x.id === id); if (!t) return
  activeTabId.value = id; history = []; historyCount.value = 0
  if (!t.data) { clearView(); return }
  bytes = t.data; fileName.value = t.name; current.value = t.page || 1; selectOnly(current.value)
  await refresh()
}
const closeTab = async (id: number) => {
  const idx = tabs.value.findIndex(x => x.id === id); if (idx < 0) return
  const wasActive = id === activeTabId.value
  tabs.value.splice(idx, 1)
  if (!wasActive) return
  history = []; historyCount.value = 0
  const next = tabs.value[idx] || tabs.value[idx - 1]
  if (!next) { activeTabId.value = 0; clearView(); return }
  activeTabId.value = 0 // để activateTab không bỏ qua
  await activateTab(next.id)
}
// Mở/tạo file mới: tab đang có file thì mở sang tab mới, tab trống thì dùng luôn.
const ensureTabForNewFile = () => { if (!tabs.value.length || bytes) newTab() }

const loadScript = (src: string) => new Promise<void>((resolve, reject) => {
  if (document.querySelector(`script[src="${src}"]`)) return resolve()
  const s = document.createElement('script'); s.src = src; s.onload = () => resolve(); s.onerror = reject; document.head.appendChild(s)
})
const libs = async () => {
  await Promise.all([
    loadScript('https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js'),
    loadScript('https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js'),
  ])
  const w = window as any
  w.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js'
  return w
}
const refresh = async () => {
  busy.value = true
  try {
  if (!tabs.value.length) { const t: PdfTab = { id: ++tabSeq, name: fileName.value || 'PDF chưa đặt tên', data: bytes, page: current.value }; tabs.value.push(t); activeTabId.value = t.id }
  snapshotTab()
  const w = await libs()
  const loadingTask = w.pdfjsLib.getDocument({
    data: bytes!.slice(),
    cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/',
    cMapPacked: true,
    standardFontDataUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/standard_fonts/',
    useSystemFonts: true,
  })
  loadingTask.onPassword = (updatePassword: (pw:string)=>void, reason: number) => {
    pdfPwWrong.value = reason === 2
    pdfPwOpen.value = true
    pdfPwCallback = updatePassword
    pdfPwReject = () => { try { loadingTask.destroy() } catch {} }
    nextTick(() => pdfPwInput.value?.focus())
  }
  pdfDoc = await loadingTask.promise
  pageCount.value = pdfDoc.numPages
  if (current.value > pageCount.value) current.value = 1
  selectedPages.value = selectedPages.value.filter(n => n >= 1 && n <= pageCount.value)
  if (pageCount.value && !selectedPages.value.length) selectOnly(current.value)
  anchorPage = Math.min(Math.max(1, anchorPage), Math.max(1, pageCount.value))
  status.value = `${fileName.value} · ${pageCount.value} trang`
  await nextTick(); await renderPage(); await renderThumbs()
  } finally { busy.value = false }
}

// Nhận diện font gốc phổ thông -> font nguồn mở gần nhất cùng dáng, đủ dấu tiếng Việt.
// Chuẩn hóa tên trước: bỏ tiền tố subset ABCDEE+, bỏ khoảng trắng/dấu -_, viết thường,
// nên "ABCDEE+TimesNewRomanPS-BoldItalicMT", "Times New Roman,Italic" đều nhận đúng.
// QUAN TRỌNG: kiểm tra sans TRƯỚC serif generic, vì "sans-serif" chứa chữ "serif".
type FontKind = 'serif'|'sans'|'tahoma'|'roboto'|'bevietnam'|'mono'|'comic'|'impact'|'script'
const fontKind = (fontName: string): FontKind => {
  const f = (fontName || '').toLowerCase().replace(/^[a-z]{6}\+/, '').replace(/[^a-z0-9]/g, '')
  // Chữ ký / viết tay (kiểm tra trước sans: "Segoe Script" không phải sans)
  if (/dancingscript|script|handwriting|cursive|brush|calligraph|pacifico|greatvibes|allura|satisfy|caveat|kalam|patrickhand|architectsdaughter|shadowsintolight|indieflower|amatic/.test(f)) return 'script'
  if (/comicsans|comicneue|comic/.test(f)) return 'comic'
  if (/impact|anton|oswald|bebas|haettenschweiler|franklingothicmediumcond|arialnarrow/.test(f)) return 'impact'
  if (/courier|consolas|menlo|monaco|lucidaconsole|jetbrainsmono|firacode|sourcecode|ibmplexmono|roboto ?mono|mono/.test(f)) return 'mono'
  if (/tahoma|verdana/.test(f)) return 'tahoma'
  if (/bevietnam/.test(f)) return 'bevietnam'
  if (/roboto/.test(f) && !/slab/.test(f)) return 'roboto'
  // Serif cụ thể (Times/Georgia/...): kiểm tra trước sans generic
  if (/times|georgia|cambria|garamond|bookantiqua|palatino|century|constantia|didot|bodoni|baskerville|caslon|minion|charter|sitka|calisto|rockwell|clarendon|playfair|merriweather|lora|crimson|cormorant|spectral|bitter|arvo|slab|roman|vntime|vnitimes|tinos/.test(f)) return 'serif'
  // Sans: họ generic sans-serif + font không chân phổ thông
  if (/sans|arial|helvetica|calibri|segoe|opensans|lato|montserrat|inter|poppins|ubuntu|arimo|nimbus|liberation|dejavu|noto|source|sfpro|system|gothic|trebuchet|candara|corbel|optima|futura|avenir|nunito|raleway|worksans|publicsans|ibmplex|dmsans|manrope|plusjakarta|outfit|rubik|karla|barlow|mulish|assistant|heebo|cabin|vnarial|vnihelve/.test(f)) return 'sans'
  if (/serif|book/.test(f)) return 'serif'
  return 'sans' // không rõ: mặc định sans (Arimo), không tự ý đổi sang serif
}
// Font ghi vào PDF theo loại đã nhận diện: bản nguồn mở cùng dáng, đủ đậm/nghiêng + dấu tiếng Việt.
const WRITE_FONTS: Record<FontKind, { name: string; css: string; reg: string; bold: string; ital: string; boldItal: string }> = {
  serif: { name: 'Tinos', css: "'Times New Roman',Tinos,serif",
    reg: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/tinos/Tinos-Regular.ttf', bold: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/tinos/Tinos-Bold.ttf',
    ital: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/tinos/Tinos-Italic.ttf', boldItal: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/tinos/Tinos-BoldItalic.ttf' },
  sans: { name: 'Arimo', css: 'Arial,Arimo,sans-serif',
    reg: 'https://cdn.jsdelivr.net/gh/googlefonts/arimo@main/fonts/ttf/Arimo-Regular.ttf', bold: 'https://cdn.jsdelivr.net/gh/googlefonts/arimo@main/fonts/ttf/Arimo-Bold.ttf',
    ital: 'https://cdn.jsdelivr.net/gh/googlefonts/arimo@main/fonts/ttf/Arimo-Italic.ttf', boldItal: 'https://cdn.jsdelivr.net/gh/googlefonts/arimo@main/fonts/ttf/Arimo-BoldItalic.ttf' },
  tahoma: { name: 'DejaVu Sans', css: "Tahoma,'DejaVu Sans',sans-serif",
    reg: 'https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSans.ttf', bold: 'https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSans-Bold.ttf',
    ital: 'https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSans-Oblique.ttf', boldItal: 'https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSans-BoldOblique.ttf' },
  roboto: { name: 'Roboto', css: 'Roboto,sans-serif',
    reg: 'https://cdn.jsdelivr.net/gh/googlefonts/roboto@main/src/hinted/Roboto-Regular.ttf', bold: 'https://cdn.jsdelivr.net/gh/googlefonts/roboto@main/src/hinted/Roboto-Bold.ttf',
    ital: 'https://cdn.jsdelivr.net/gh/googlefonts/roboto@main/src/hinted/Roboto-Italic.ttf', boldItal: 'https://cdn.jsdelivr.net/gh/googlefonts/roboto@main/src/hinted/Roboto-BoldItalic.ttf' },
  bevietnam: { name: 'Be Vietnam Pro', css: "'Be Vietnam Pro',sans-serif",
    reg: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/bevietnampro/BeVietnamPro-Regular.ttf', bold: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/bevietnampro/BeVietnamPro-Bold.ttf',
    ital: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/bevietnampro/BeVietnamPro-Italic.ttf', boldItal: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/bevietnampro/BeVietnamPro-BoldItalic.ttf' },
  mono: { name: 'DejaVu Sans Mono', css: "'Courier New','DejaVu Sans Mono',monospace",
    reg: 'https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSansMono.ttf', bold: 'https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSansMono-Bold.ttf',
    ital: 'https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSansMono-Oblique.ttf', boldItal: 'https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSansMono-BoldOblique.ttf' },
  comic: { name: 'Comic Neue', css: "'Comic Sans MS','Comic Neue',cursive",
    reg: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/comicneue/ComicNeue-Regular.ttf', bold: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/comicneue/ComicNeue-Bold.ttf',
    ital: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/comicneue/ComicNeue-Italic.ttf', boldItal: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/comicneue/ComicNeue-BoldItalic.ttf' },
  // Anton chỉ có 1 độ đậm (đã đậm sẵn như Impact), dùng cho mọi kiểu
  impact: { name: 'Anton', css: "Impact,Anton,sans-serif",
    reg: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/anton/Anton-Regular.ttf', bold: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/anton/Anton-Regular.ttf',
    ital: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/anton/Anton-Regular.ttf', boldItal: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/anton/Anton-Regular.ttf' },
  // Dancing Script là font biến thiên 1 file, dùng cho mọi kiểu
  script: { name: 'Dancing Script', css: "'Dancing Script',cursive",
    reg: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/dancingscript/DancingScript%5Bwght%5D.ttf', bold: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/dancingscript/DancingScript%5Bwght%5D.ttf',
    ital: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/dancingscript/DancingScript%5Bwght%5D.ttf', boldItal: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/dancingscript/DancingScript%5Bwght%5D.ttf' },
}
const cssFontOf = (fontName: string) => WRITE_FONTS[fontKind(fontName)].css
const writeFontOf = (fontName: string) => WRITE_FONTS[fontKind(fontName)].name
const renderPage = async () => {
  if (!pdfDoc || !canvasRef.value) return
  const page = await pdfDoc.getPage(current.value)
  const viewport = page.getViewport({ scale: 1.4 }); pagePtW.value = viewport.width/1.4; pagePtH.value = viewport.height/1.4
  const canvas = canvasRef.value; canvas.width = viewport.width; canvas.height = viewport.height
  await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise
  const content = await page.getTextContent()
  // Gộp các đoạn text cùng một dòng (cùng baseline, kề nhau) thành 1 khung chung:
  // PDF thường tách mỗi chữ thành 1 item, sửa từng chữ rất khó dùng.
  const raw = content.items.filter((i:any)=>i.str.trim()).map((i:any)=>{
    const tr = i.transform; const pdfSize = Math.hypot(tr[2],tr[3])
    // Tên font thật (vd Arial-BoldMT) nằm ở font object sau khi render;
    // styles.fontFamily chỉ là họ generic (sans-serif/serif/monospace).
    let realName = ''; let fontData: any = null
    try { const co:any = (page as any).commonObjs; if (co?.has?.(i.fontName)) { const fo = co.get(i.fontName); realName = fo?.name || fo?.fallbackName || ''
      // Font gốc nhúng trong PDF: giữ bytes để ghi lại đúng font đó 100% khi sửa.
      const d = fo?.data || fo?.file?.data || fo?.fontFile
      if (d && d.length > 100) fontData = d instanceof Uint8Array ? d : new Uint8Array(d)
    } } catch {}
    const fontName = (realName || content.styles?.[i.fontName]?.fontFamily || i.fontName || '') as string
    return { text:i.str, pdfX:tr[4], pdfY:tr[5], pdfW:i.width, pdfSize, fontName, fontData }
  }).sort((a:any,b:any)=> (Math.abs(b.pdfY-a.pdfY) > Math.max(2, Math.max(a.pdfSize,b.pdfSize)*0.3) ? b.pdfY-a.pdfY : a.pdfX-b.pdfX))
  const lines: any[] = []
  for (const it of raw) {
    const line = lines[lines.length-1]
    const prev = line?.runs[line.runs.length-1]
    const gap = prev ? it.pdfX - (prev.pdfX + prev.pdfW) : 0
    // Cùng dòng: baseline lệch không quá 30% cỡ chữ và khoảng ngang không quá 3 cỡ chữ (xa hơn là cột khác).
    if (line && Math.abs(it.pdfY - line.pdfY) <= Math.max(2, Math.max(it.pdfSize, line.pdfSize)*0.3) && gap >= -it.pdfSize && gap <= Math.max(it.pdfSize, line.pdfSize)*3) {
      line.runs.push(it)
    } else lines.push({ runs:[it], pdfY:it.pdfY, pdfSize:it.pdfSize })
  }
  // Màu chữ gốc: pdf.js không cho màu text, lấy màu đậm nhất trong vùng dòng trên canvas đã vẽ.
  const ctx = canvas.getContext('2d')
  const sampleColor = (x:number,y:number,w:number,h:number) => {
    try {
      const img = ctx!.getImageData(Math.max(0,Math.floor(x)), Math.max(0,Math.floor(y)), Math.max(1,Math.min(canvas.width-Math.floor(x),Math.ceil(w))), Math.max(1,Math.min(canvas.height-Math.floor(y),Math.ceil(h))))
      const buckets = new Map<string,{n:number,r:number,g:number,b:number}>()
      for (let p=0;p<img.data.length;p+=8) { // bước 2px
        const r=img.data[p], g=img.data[p+1], b=img.data[p+2]
        const lum = 0.299*r+0.587*g+0.114*b, sat = Math.max(r,g,b)-Math.min(r,g,b)
        if (lum > 205 && sat < 60) continue // nền trắng/xám nhạt
        const k = `${r>>5},${g>>5},${b>>5}`; const cur = buckets.get(k) || {n:0,r:0,g:0,b:0}
        cur.n++; cur.r+=r; cur.g+=g; cur.b+=b; buckets.set(k,cur)
      }
      const best = [...buckets.values()].sort((a,b)=>b.n-a.n)[0]
      return best ? [best.r/best.n/255, best.g/best.n/255, best.b/best.n/255] : [0,0,0]
    } catch { return [0,0,0] }
  }
  // Gạch chân gốc: fontName không ghi, dò nét ngang dài ngay dưới baseline trên canvas đã vẽ.
  const hasUnderline = (x:number, baselineY:number, w:number, size:number) => {
    try {
      const y0 = Math.floor(baselineY + size*0.06), y1 = Math.ceil(baselineY + size*0.3)
      const img = ctx!.getImageData(Math.max(0,Math.floor(x)), Math.max(0,y0), Math.max(1,Math.min(canvas.width-Math.floor(x),Math.ceil(w))), Math.max(1,y1-y0))
      for (let row=0; row<img.height; row++) { let dark=0
        for (let col=0; col<img.width; col++) { const p=(row*img.width+col)*4
          if (0.299*img.data[p]+0.587*img.data[p+1]+0.114*img.data[p+2] < 205) dark++ }
        if (dark > img.width*0.45) return true }
    } catch {}
    return false
  }
  // Vệt tô sáng thật trong PDF là annotation Highlight: đọc để biết dòng nào đã tô (bấm lại là xóa).
  let hlRects: any[] = []; let linkAnnots: any[] = []
  try { const annots = await page.getAnnotations()
    hlRects = annots.filter((a:any)=>a.subtype==='Highlight' && a.rect).map((a:any)=>{
      const c = a.color; const hex = c ? '#'+[c[0],c[1],c[2]].map((v:any)=>Math.round(v||0).toString(16).padStart(2,'0')).join('') : '#ffeb59'
      const m = String(a.contentsObj?.str || '').match(/OTV-HL\s+#[0-9a-fA-F]{6}\s+(\d+)/)
      return { rect:a.rect, color:hex, opacity:m ? +m[1] : 55 }
    })
    linkAnnots = annots.filter((a:any)=>a.subtype==='Link' && a.rect && (a.url || a.unsafeUrl))
    placedObjs.value = annots.filter((a:any)=>a.rect && String(a.contentsObj?.str || a.contents?.str || '').startsWith('OTV-OBJ '))
      .map((a:any)=>{ try { return { ...JSON.parse(String(a.contentsObj?.str || a.contents?.str).slice(8)), rect:a.rect } } catch { return null } }).filter(Boolean)
  } catch {}
  if (linkPage !== current.value) { linkPage = current.value; linkSelectedIds.value = []; linkSegs.value = []; linkDisplayText.value=''; linkOrigText.value='' }
  textItems.value = lines.map((line:any,idx:number)=>{
    let text = ''
    line.runs.forEach((r:any,i:number)=>{
      if (i>0) { const p=line.runs[i-1]; const gap=r.pdfX-(p.pdfX+p.pdfW)
        if (gap > r.pdfSize*0.22 && !/\s$/.test(text) && !/^\s/.test(r.text)) text += ' ' }
      text += r.text
    })
    // Font/size/baseline của dòng lấy theo đoạn dài nhất (đoạn chính của dòng).
    const main = [...line.runs].sort((a:any,b:any)=>b.text.length-a.text.length)[0]
    const pdfX = Math.min(...line.runs.map((r:any)=>r.pdfX))
    const pdfW = Math.max(...line.runs.map((r:any)=>r.pdfX+r.pdfW)) - pdfX
    const size = main.pdfSize * 1.4
    const x = pdfX*1.4, y = viewport.height - main.pdfY*1.4 - size
    const f = (main.fontName||'').toLowerCase()
    return { id:'t'+idx, text, shown:'', x, y, w:Math.max(pdfW*1.4,20), h:size*1.25, size,
      pdfX, pdfY:main.pdfY, pdfW, pdfSize:main.pdfSize, fontName:main.fontName,
      runs:line.runs.map((r:any)=>{ const rf=(r.fontName||'').toLowerCase()
        return { ...r, bold:/bold|black|heavy|semibold|demi|extrabold/.test(rf), italic:/italic|oblique|boldit/.test(rf),
          color:sampleColor(r.pdfX*1.4, viewport.height-r.pdfY*1.4-r.pdfSize*1.4, Math.max(r.pdfW*1.4,8), r.pdfSize*1.4*1.25) } }),
      bold:/bold|black|heavy|semibold|demi|extrabold/.test(f), italic:/italic|oblique|boldit|[^a-z]it$/.test(f), underline:/underline/.test(f) || hasUnderline(x, y+size, pdfW*1.4, size),
      cssFont:cssFontOf(main.fontName), writeFont:writeFontOf(main.fontName),
      color:sampleColor(x, y, pdfW*1.4, size*1.25), added:false,
      ...(() => { const segs = hlRects.filter((o:any) => Math.min(o.rect[2], pdfX+pdfW) > Math.max(o.rect[0], pdfX) && Math.min(o.rect[3], main.pdfY+main.pdfSize) > Math.max(o.rect[1], main.pdfY-main.pdfSize*0.4))
        return { highlighted: segs.length>0, hlSegs: segs, hlColor: segs[0]?.color || '', hlOpacity: segs[0]?.opacity ?? 55 } })(),
      ...(() => { // Mọi annotation Link chồng lên dòng, giữ Rect riêng từng đoạn: chỉ đoạn đó mới bấm được, không phải cả dòng.
        const rects = linkAnnots.filter((a:any)=> Math.min(a.rect[2], pdfX+pdfW) > Math.max(a.rect[0], pdfX) && Math.min(a.rect[3], main.pdfY+main.pdfSize) > Math.max(a.rect[1], main.pdfY-main.pdfSize*0.4))
          .map((a:any)=>{ let meta:any = null
            try { const c = a.contentsObj?.str || a.contents?.str || a.title || ''; if (String(c).startsWith('OTV-LINK ')) meta = JSON.parse(String(c).slice(9)) } catch {}
            return { rect:a.rect, url:a.url || a.unsafeUrl || '', meta } })
        if (!rects.length) return { link:'', linkMeta:null, linkRects:[], hoverLink:'' }
        return { link: rects[0].url, linkMeta: rects[0].meta, linkRects: rects, hoverLink:'' } })() }
  })
  // TỰ SỬA file cũ: annotation Link bản cũ phủ CẢ DÒNG dù chỉ mấy chữ xanh/gạch chân là link.
  // Nhận diện đoạn chữ có màu link (màu bão hòa khác chữ đen) hoặc gạch chân trong dòng,
  // thu hẹp Rect về đúng đoạn đó ngay khi mở file — chủ không phải gắn lại.
  // Ưu tiên tọa độ đoạn gốc trong meta OTV-LINK nếu có; không có thì dò màu/gạch chân trên canvas.
  const repairs: { url:string, oldRect:number[], newRect:number[] }[] = []
  for (const t of textItems.value as any[]) {
    for (const r of (t.linkRects || [])) {
      const rectW = r.rect[2]-r.rect[0]
      if (rectW < t.pdfW*0.9) continue // Rect đã đúng đoạn ngắn, không đụng vào
      let seg: [number,number] | null = null
      const mo = r.meta?.orig
      if (mo && Number.isFinite(mo.x1) && Number.isFinite(mo.x2) && mo.x2-mo.x1 > 2 && mo.x2-mo.x1 < rectW-4)
        seg = [mo.x1, mo.x2]
      if (!seg) {
        const edges = hlCharEdges(t); const text = t.text || ''
        const styled: boolean[] = []; const inked: boolean[] = []
        for (let i=0;i<text.length;i++) {
          const cx = edges[i]*1.4, cw = Math.max(2,(edges[i+1]-edges[i])*1.4)
          const c = sampleColor(cx, t.y, cw, t.size*1.1)
          const sat = (Math.max(c[0],c[1],c[2]) - Math.min(c[0],c[1],c[2]))*255
          const lum = (0.299*c[0]+0.587*c[1]+0.114*c[2])*255
          inked.push(!/\s/.test(text[i]) && lum < 235)
          styled.push(inked[i] && sat > 55) // chữ màu link (xanh/đỏ...) khác hẳn chữ đen
        }
        if (styled.filter(Boolean).length < 2) { // link màu đen: dò gạch chân từng chữ
          for (let i=0;i<text.length;i++)
            styled[i] = inked[i] && hasUnderline(edges[i]*1.4, t.y+t.size, Math.max(2,(edges[i+1]-edges[i])*1.4), t.size)
        }
        const idx = styled.map((s,i)=>s?i:-1).filter(i=>i>=0)
        if (idx.length >= 2) {
          const from = idx[0], to = idx[idx.length-1]+1
          const blackOutside = inked.filter((v,i)=>v && !styled[i] && (i<from || i>=to)).length
          // Chỉ thu hẹp khi bằng chứng rõ: đoạn màu/gạch chân ngắn hơn hẳn Rect và còn chữ đen ngoài đoạn.
          if (blackOutside >= 2 && edges[to]-edges[from] < rectW*0.85) seg = [edges[from], edges[to]]
        }
      }
      if (seg) {
        const oldRect = [...r.rect]
        r.rect = [seg[0]-1, r.rect[1], seg[1]+1, r.rect[3]] // trình xem đúng ngay: hover/click chỉ đoạn xanh
        repairs.push({ url:r.url, oldRect, newRect:[...r.rect] })
      }
    }
  }
  if (repairs.length) await persistLinkRepairs(repairs)
}
// Ghi Rect đã thu hẹp vào chính annotation trong file (bỏ QuadPoints cũ phủ cả dòng),
// để tải xuống/mở trình đọc khác cũng chỉ bấm được đúng đoạn chữ link.
const linkRepairDone = new Set<string>()
const persistLinkRepairs = async (repairs:{url:string,oldRect:number[],newRect:number[]}[]) => {
  const pageNo = current.value
  const fresh = repairs.filter(rp => {
    const k = fileName.value+'|'+pageNo+'|'+rp.url+'|'+rp.oldRect.map(n=>Math.round(n)).join(',')
    if (linkRepairDone.has(k)) return false
    linkRepairDone.add(k); return true
  })
  if (!fresh.length || !bytes) return
  const bytesAtStart = bytes
  try {
    const w = await libs(); const doc = await w.PDFLib.PDFDocument.load(bytesAtStart.slice(), { ignoreEncryption: true })
    const page = doc.getPages()[pageNo-1]; if (!page) return
    const annots = page.node.Annots(); if (!annots) return
    const num = (v:any) => { const o:any = doc.context.lookup(v); return o?.asNumber?.() ?? v?.asNumber?.() ?? Number(o?.toString?.() ?? v?.toString?.()) }
    let changed = 0
    for (let i=0;i<annots.size();i++) {
      const dict:any = doc.context.lookup(annots.get(i))
      if (dict?.get?.(w.PDFLib.PDFName.of('Subtype'))?.toString() !== '/Link') continue
      const r = dict.get(w.PDFLib.PDFName.of('Rect'))?.asArray?.().map(num)
      if (!r || r.length < 4) continue
      const rp = fresh.find(x => x.oldRect.every((n,j)=> Math.abs(n-r[j]) < 2))
      if (!rp) continue
      dict.set(w.PDFLib.PDFName.of('Rect'), doc.context.obj(rp.newRect))
      dict.delete(w.PDFLib.PDFName.of('QuadPoints'))
      changed++
    }
    if (changed && bytes === bytesAtStart) { bytes = await doc.save({ useObjectStreams: false, updateFields: false }); snapshotTab() }
  } catch { /* trình xem đã thu hẹp; ghi file lỗi thì lần mở sau thử lại */ }
}
const renderThumbs = async () => {
  if (!pdfDoc) return
  // Trang đang xem vẽ trước để thumbnail cập nhật ngay sau khi sửa,
  // các trang còn lại vẽ song song giới hạn 4 luồng, không cắt ở 30 trang.
  const order = [current.value, ...Array.from({ length: pageCount.value }, (_, i) => i + 1).filter(n => n !== current.value)]
  let idx = 0
  const worker = async () => {
    while (idx < order.length) {
      const n = order[idx++]
      const canvas = thumbs[n]; if (!canvas) continue
      try {
        const page = await pdfDoc.getPage(n); const viewport = page.getViewport({ scale: 0.22 })
        canvas.width = viewport.width; canvas.height = viewport.height
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise
      } catch { /* trang lỗi thì bỏ qua thumbnail, không chặn các trang khác */ }
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, order.length) }, worker))
}
const go = (d: number) => { current.value = Math.min(pageCount.value, Math.max(1, current.value + d)); selectOnly(current.value); renderPage() }
// Nhận diện PDF đặc biệt để cảnh báo đúng, tránh sửa xong mới biết mất hiệu lực.
const warnPdfKind = () => {
  if (!bytes) return
  const head = new TextDecoder('latin1').decode(bytes.slice(0, Math.min(bytes.length, 4_000_000)))
  const notes: string[] = []
  if (/\/ByteRange\s*\[/.test(head) || /\/Type\s*\/Sig\b/.test(head)) notes.push('PDF đã ký số: xem được, nhưng sửa/lưu lại sẽ làm chữ ký mất hiệu lực')
  if (/\/XFA\b/.test(head)) notes.push('PDF form XFA (kiểu Adobe): xem được phần nền, ô form XFA có thể không điền/lưu đúng như Adobe')
  if (/\/AcroForm\b/.test(head)) notes.push('PDF có form điền sẵn: giữ nguyên ô form khi lưu')
  if (notes.length) message.info(notes.join('. ') + '.')
}
const openPdf = async (e: Event) => {
  const input = e.target as HTMLInputElement; const f = input.files?.[0]; input.value = ''; if (!f) return
  try { ensureTabForNewFile(); fileName.value = f.name; bytes = new Uint8Array(await f.arrayBuffer()); current.value = 1; await refresh(); warnPdfKind() }
  catch { bytes = null; fileName.value = ''; snapshotTab(); pageCount.value = 0; status.value = 'Không mở được file này ạ. File có thể hỏng nặng, là PDF XFA/DRM, hoặc mật khẩu chưa đúng.'; message.info(status.value) }
}
const saveBytes = async (doc: any) => { bytes = await doc.save({ useObjectStreams: false, updateFields: false }); await refresh() }
const edit = async (fn: (doc: any, w: any) => Promise<void> | void, successMsg = 'Đã xử lý PDF') => {
  if (!bytes) { message.info('Bạn mở file PDF trước ạ'); return }
  history.push(bytes.slice()); if(history.length>20) history.shift(); historyCount.value = history.length; const w = await libs(); const doc = await w.PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true })
  await fn(doc, w); await saveBytes(doc); message.success(successMsg)
}
const rotateAll = () => edit(doc => doc.getPages().forEach((p: any) => p.setRotation((window as any).PDFLib.degrees(((p.getRotation().angle || 0) + 90) % 360))))
const pickNumImage = async (e: Event) => {
  const input = e.target as HTMLInputElement; const f = input.files?.[0]; input.value = ''
  if (!f) return
  if (numImageUrl.value) URL.revokeObjectURL(numImageUrl.value)
  numImageBytes = new Uint8Array(await f.arrayBuffer()); numImageMime = f.type
  numImageUrl.value = URL.createObjectURL(f); numImageName.value = f.name
}
const startNumDrag = (e: MouseEvent) => {
  const wrap = (e.currentTarget as HTMLElement).parentElement; if (!wrap) return
  const move = (ev: MouseEvent) => {
    const r = wrap.getBoundingClientRect()
    numCustom.value = true
    numX.value = Math.min(0.98, Math.max(0.02, (ev.clientX - r.left) / r.width))
    numY.value = Math.min(0.98, Math.max(0.02, (ev.clientY - r.top) / r.height))
  }
  const up = () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up) }
  document.addEventListener('mousemove', move); document.addEventListener('mouseup', up)
}
// Icon Material mẫu → vẽ ra PNG bằng chính font icon đang hiển thị để nhúng vào PDF.
const materialIconPng = async (name: string, color: string): Promise<Uint8Array> => {
  try { await (document as any).fonts?.load('96px "Material Symbols Outlined"') } catch {}
  const c = document.createElement('canvas'); c.width = 192; c.height = 192
  const ctx = c.getContext('2d')!
  ctx.font = '160px "Material Symbols Outlined"'; ctx.fillStyle = color
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText(name, 96, 100)
  const b = await new Promise<Blob | null>(r => c.toBlob(r, 'image/png'))
  if (!b) throw new Error('không vẽ được icon')
  return new Uint8Array(await b.arrayBuffer())
}
const applyPageNumbers = async () => {
  if (applyBusy.value) return
  if (numIconType.value === 'image' && !numImageBytes) { message.info('Bạn chọn hình cạnh số trang trước ạ'); return }
  applyBusy.value = true
  try { await edit(async (doc, w) => {
    const font = await embeddedNumFont(doc) // font đã chọn, nhúng subset: giữ dấu tiếng Việt ("Trang 1")
    const hex = numColor.value.replace('#', ''); const n = parseInt(hex, 16)
    const color = w.PDFLib.rgb((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255)
    const opacity = numOpacity.value / 100
    let icon: any = null
    if (numIconType.value === 'material') icon = await doc.embedPng(await materialIconPng(numIcon.value, numColor.value))
    else if (numIconType.value === 'image') icon = numImageMime.includes('png') ? await doc.embedPng(numImageBytes!)
      : (numImageMime.includes('jpeg') || numImageMime.includes('jpg')) ? await doc.embedJpg(numImageBytes!)
      : await doc.embedPng(await imageToPngBytes(new Blob([numImageBytes as any], { type: numImageMime })))
    const pages = doc.getPages()
    const targets = numScope.value === 'all' ? pages.map((p: any, i: number) => i) : [current.value - 1]
    targets.forEach((i: number) => {
      if (numSkipFirst.value && i === 0) return
      const p = pages[i]; const { width, height } = p.getSize()
      const label = numLabel(i)
      const tw = font.widthOfTextAtSize(label, numSize.value)
      const ih = icon ? numIconSize.value : 0
      const iw = icon ? ih * icon.width / icon.height : 0
      const gap = icon ? 5 : 0
      const totalW = iw + gap + tw
      // Tâm khối số trang theo vị trí đã chọn / vị trí tự do đã kéo.
      const cx = numCustom.value ? numX.value * width : numAlign.value === 'left' ? 36 + totalW / 2 : numAlign.value === 'right' ? width - 36 - totalW / 2 : width / 2
      const cy = numCustom.value ? (1 - numY.value) * height : numVertical.value === 'top' ? height - 30 : 30
      const x0 = cx - totalW / 2
      if (icon) p.drawImage(icon, { x: x0, y: cy - ih / 2, width: iw, height: ih, opacity })
      p.drawText(label, { x: x0 + iw + gap, y: cy - numSize.value / 3, size: numSize.value, font, color, opacity })
    })
  }, numScope.value === 'all' ? 'Đã đánh số tất cả trang — bấm Hoàn tác để khôi phục' : 'Đã đánh số trang ' + current.value + ' — bấm Hoàn tác để khôi phục')
  numOpen.value = false // tắt xem trước/khung nét đứt: chỉ còn bản đã ghi, icon không bị đôi
  } catch { message.info('Chưa áp dụng được ạ — không tải được font số trang, chủ kiểm tra mạng rồi thử lại nhé.') }
  finally { applyBusy.value = false }
}
const pickStampImage = async (e: Event) => {
  const input = e.target as HTMLInputElement; const f = input.files?.[0]; input.value = ''
  if (!f) return
  if (stampImageUrl.value) URL.revokeObjectURL(stampImageUrl.value)
  stampImageBytes = new Uint8Array(await f.arrayBuffer()); stampImageMime = f.type
  stampImageUrl.value = URL.createObjectURL(f); stampImageName.value = f.name
  try { const bmp = await createImageBitmap(f); stampCheck.value = analyzeSealImage(bmp)
    // Mặc định giữ nguyên kích thước gốc ở 300dpi, không tự phóng/thu về chuẩn.
    stampImageW.value = Math.round((bmp.width/300*72)/pagePtW.value*1000)/10
    const v:any = stampCheckView.value
    if (v) message.info('Con dấu: đường kính ' + v.diamMm.toFixed(1) + 'mm, mực ' + v.colorName + ', ' + v.imgW + '×' + v.imgH + 'px' + (v.ok ? ' — đúng chuẩn 36mm đỏ 300 DPI' : ' — lệch chuẩn 36mm đỏ 300 DPI, xem hộp Đóng dấu để chỉnh'))
  } catch { stampCheck.value = null }
}
// Chỉnh hình đóng dấu về chuẩn: đúng 36mm + nhuộm mực đỏ (tách nền trắng), chỉ khi bạn bấm nút.
const fixStampStandard = async () => { const chk:any = stampCheck.value; if (!chk || !stampImageBytes) return
  stampImageW.value = Math.round((SEAL_STD_MM/25.4*72)/(chk.inkW/chk.imgW)/pagePtW.value*1000)/10
  try { const bmp = await createImageBitmap(new Blob([stampImageBytes as any], { type: stampImageMime }))
    const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height
    const ctx = c.getContext('2d')!; ctx.drawImage(bmp,0,0)
    const img = ctx.getImageData(0,0,c.width,c.height), d = img.data
    for (let i=0;i<d.length;i+=4) { const lum = 0.299*d[i]+0.587*d[i+1]+0.114*d[i+2]
      const a = Math.round(d[i+3]*Math.min(1,Math.max(0,(235-lum)/60)))
      d[i]=220; d[i+1]=38; d[i+2]=38; d[i+3]=a }
    ctx.putImageData(img,0,0)
    const blob = await new Promise<Blob|null>(r=>c.toBlob(r,'image/png'))
    if (blob) { stampImageBytes = new Uint8Array(await blob.arrayBuffer()); stampImageMime = 'image/png'
      if (stampImageUrl.value) URL.revokeObjectURL(stampImageUrl.value)
      stampImageUrl.value = URL.createObjectURL(blob)
      stampCheck.value = { ...chk, colorName:'đỏ', colorHex:'#dc2626', isRed:true } }
  } catch { /* giữ hình gốc, vẫn đã đặt đúng 36mm */ }
  message.info('Đã chỉnh con dấu về chuẩn: đường kính 36mm, mực đỏ (chuẩn 300 DPI = ' + SEAL_STD_PX + 'px)')
}
const startStampDrag = (e: MouseEvent) => {
  const wrap = (e.currentTarget as HTMLElement).parentElement; if (!wrap) return
  const move = (ev: MouseEvent) => {
    const r = wrap.getBoundingClientRect()
    stampX.value = Math.min(0.98, Math.max(0.02, (ev.clientX - r.left) / r.width))
    stampY.value = Math.min(0.98, Math.max(0.02, (ev.clientY - r.top) / r.height))
  }
  const up = () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up) }
  document.addEventListener('mousemove', move); document.addEventListener('mouseup', up)
}
const applyStamp = async () => {
  if (applyBusy.value) return
  if (stampType.value === 'text' && !stampText.value.trim()) { message.info('Bạn nhập chữ đóng dấu trước ạ'); return }
  if (stampType.value === 'image' && !stampImageBytes) { message.info('Bạn chọn hình đóng dấu trước ạ'); return }
  const angle = -stampAngle.value // CSS quay theo chiều kim đồng hồ, PDF ngược lại
  const rad = angle * Math.PI / 180, cos = Math.cos(rad), sin = Math.sin(rad)
  const centered = (cx: number, cy: number, dx: number, dy: number) => ({ x: cx + dx * cos - dy * sin, y: cy + dx * sin + dy * cos })
  applyBusy.value = true
  try { await edit(async (doc, w) => {
    const pages = stampScope.value === 'all' ? doc.getPages() : [doc.getPages()[current.value - 1]]
    const opacity = stampOpacity.value / 100
    if (stampType.value === 'text') {
      const font = await embeddedStampFont(doc) // font đã chọn (bản đậm), nhúng subset giữ dấu tiếng Việt
      const hex = stampColor.value.replace('#', '')
      const n = parseInt(hex, 16)
      const color = w.PDFLib.rgb((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255)
      const tw = font.widthOfTextAtSize(stampText.value, stampSize.value)
      pages.forEach((p: any) => {
        const { width, height } = p.getSize()
        const pos = centered(stampX.value * width, (1 - stampY.value) * height, -tw / 2, -stampSize.value / 3)
        p.drawText(stampText.value, { x: pos.x, y: pos.y, size: stampSize.value, font, color, rotate: w.PDFLib.degrees(angle), opacity })
      })
    } else {
      const img = stampImageMime.includes('png') ? await doc.embedPng(stampImageBytes!)
        : (stampImageMime.includes('jpeg') || stampImageMime.includes('jpg')) ? await doc.embedJpg(stampImageBytes!)
        : await doc.embedPng(await imageToPngBytes(new Blob([stampImageBytes as any], { type: stampImageMime })))
      pages.forEach((p: any) => {
        const { width, height } = p.getSize()
        const iw = width * stampImageW.value / 100, ih = iw * img.height / img.width
        const pos = centered(stampX.value * width, (1 - stampY.value) * height, -iw / 2, -ih / 2)
        p.drawImage(img, { x: pos.x, y: pos.y, width: iw, height: ih, rotate: w.PDFLib.degrees(angle), opacity })
      })
    }
  }, stampScope.value === 'all' ? 'Đã đóng dấu tất cả trang — bấm Hoàn tác để khôi phục' : 'Đã đóng dấu trang ' + current.value + ' — bấm Hoàn tác để khôi phục')
  stampOpen.value = false // tắt xem trước sau áp dụng, tránh chồng dấu đôi
  } catch { message.info('Chưa áp dụng được ạ — không tải được font đóng dấu, chủ kiểm tra mạng rồi thử lại nhé.') }
  finally { applyBusy.value = false }
}
// Vẽ chữ ký/con dấu vào trang bằng content stream riêng có dấu %OTV-OBJ1:
// lớp trên = stream cuối (vẽ sau nội dung), lớp dưới = stream đầu (vẽ trước nội dung).
// Annotation ẩn OTV-OBJ ghi id/loại/lớp/rect để chọn lại kéo, đổi lớp, xóa sau khi đặt.
const objStreamInfo = (doc:any, w:any, ref:any) => {
  try { const stream:any = doc.context.lookup(ref); if (!stream?.getContents) return null
    let raw: Uint8Array; try { raw = w.PDFLib.decodePDFRawStream(stream).decode() } catch { raw = stream.getContents() }
    const head = new TextDecoder().decode(raw.slice(0,160))
    const m = head.match(/%OTV-OBJ1\s+(\S+)\s+(\S+)/); return m ? { id:m[1], res:m[2] } : null } catch { return null }
}
const removeObjStreams = (doc:any, w:any, page:any, id:string) => {
  const contentsRef = page.node.get(w.PDFLib.PDFName.of('Contents'))
  const contents:any = doc.context.lookup(contentsRef); if (!contents?.asArray) return null
  const keep:any[] = []; let res = ''
  for (const ref of contents.asArray()) { const info = objStreamInfo(doc,w,ref)
    if (info && info.id === id) res = info.res; else keep.push(ref) }
  if (res) page.node.set(w.PDFLib.PDFName.of('Contents'), doc.context.obj(keep))
  return res || null
}
const removeObjAnnots = (doc:any, w:any, page:any, id:string) => {
  const annots = page.node.Annots(); if (!annots) return
  const keep:any[] = []
  for (let i=0;i<annots.size();i++) { const ref = annots.get(i); const dict:any = doc.context.lookup(ref)
    const c = dict?.get?.(w.PDFLib.PDFName.of('Contents'))?.decodeText?.() || ''
    let drop = false
    if (String(c).startsWith('OTV-OBJ ')) { try { drop = JSON.parse(String(c).slice(8)).id === id } catch {} }
    if (!drop) keep.push(ref) }
  if (keep.length) page.node.set(w.PDFLib.PDFName.of('Annots'), doc.context.obj(keep))
  else page.node.delete(w.PDFLib.PDFName.of('Annots'))
}
const drawObjOnPage = async (doc:any, w:any, page:any, o:{id:string,kind:string,layer:string,group?:string},
    imgRect:number[], clipRect:number[]|null, opacity:number, pngBytes:Uint8Array|null, existingRes='') => {
  let resName = existingRes
  if (!resName) { const img = await doc.embedPng(pngBytes!); resName = page.node.newXObject('OTVObj', img.ref).toString().slice(1) }
  const f = (n:number) => Math.round(n*100)/100
  const [ix,iy,iw,ih] = imgRect
  let ops = `%OTV-OBJ1 ${o.id} ${resName}\nq\n`
  if (opacity < 1) { const gsRef = doc.context.register(doc.context.obj({ Type:'ExtGState', ca:opacity, CA:opacity }))
    ops += `/${page.node.newExtGState('OTVObjGs', gsRef).toString().slice(1)} gs\n` }
  if (clipRect) ops += `${f(clipRect[0])} ${f(clipRect[1])} ${f(clipRect[2]-clipRect[0])} ${f(clipRect[3]-clipRect[1])} re W n\n`
  ops += `${f(iw)} 0 0 ${f(ih)} ${f(ix)} ${f(iy)} cm /${resName} Do\nQ\n`
  const streamRef = doc.context.register(doc.context.stream(ops))
  const contentsRef = page.node.get(w.PDFLib.PDFName.of('Contents'))
  const contents:any = doc.context.lookup(contentsRef)
  const arr = contents?.asArray ? contents.asArray() : contentsRef ? [contentsRef] : []
  page.node.set(w.PDFLib.PDFName.of('Contents'), doc.context.obj(o.layer==='below' ? [streamRef, ...arr] : [...arr, streamRef]))
  const rect = clipRect || [ix, iy, ix+iw, iy+ih]
  const meta = { id:o.id, kind:o.kind, layer:o.layer, group:o.group||'', imgRect, opacity, rect, count:(o as any).count||0, side:(o as any).side||'' }
  const annot = doc.context.obj({ Type:'Annot', Subtype:'Stamp', Rect:rect, F:2, P:page.ref,
    Contents: w.PDFLib.PDFString.of('OTV-OBJ ' + JSON.stringify(meta)) })
  const annotRef = doc.context.register(annot)
  const existing = page.node.Annots()
  if (existing) existing.push(annotRef); else page.node.set(w.PDFLib.PDFName.of('Annots'), doc.context.obj([annotRef]))
}
const applySign = async () => {
  if (applyBusy.value) return
  if (!objPng.sign) { message.info('Bạn tải hình chữ ký hoặc vẽ tay ký trước ạ'); return }
  const o:any = sign.value; const wPt = objWidthPt(o), hPt = objHeightPt(o)
  applyBusy.value = true
  try { await edit(async (doc,w)=>{ const page = doc.getPages()[current.value-1]; const { width, height } = page.getSize()
      const cx = o.x*width, cy = (1-o.y)*height
      await drawObjOnPage(doc,w,page,{ id:'sign'+Date.now(), kind:'sign', layer:o.layer },
        [cx-wPt/2, cy-hPt/2, wPt, hPt], null, o.opacity/100, objPng.sign) },
    'Đã ký tên trang ' + current.value + ' — bấm vào chữ ký rồi phím Delete để xóa, kéo để di chuyển')
    sign.value.open = false
  } catch { message.info('Chưa ký được ạ — bạn thử lại nhé.') } finally { applyBusy.value = false }
}
const applySeal = async () => {
  if (applyBusy.value) return
  if (!objPng.seal) { message.info('Bạn nhập hình con dấu trước ạ'); return }
  const o:any = seal.value
  const from = Math.max(1, Math.min(pageCount.value, o.from||1)), to = Math.max(from, Math.min(pageCount.value, o.to||from))
  const n = to-from+1, wPt = objWidthPt(o), hPt = objHeightPt(o), slice = wPt/n, group = 'seal'+Date.now()
  applyBusy.value = true
  try { await edit(async (doc,w)=>{ const pages = doc.getPages()
      for (let i=0;i<n;i++) { const page = pages[from-1+i]; const { width, height } = page.getSize()
        const cy = (1-o.y)*height
        // Phần i/N ở mép: ảnh trọn đặt sao cho đúng phần thứ i nằm trong trang, phần còn lại cắt ngoài mép.
        const clipX = o.side==='right' ? width-slice : 0
        const imgX = o.side==='right' ? clipX - i*slice : clipX - (n-1-i)*slice
        await drawObjOnPage(doc,w,page,{ id:group+'-'+i, kind:'seal', layer:o.layer, group, count:n, side:o.side } as any,
          [imgX, cy-hPt/2, wPt, hPt], [clipX, cy-hPt/2, clipX+slice, cy+hPt/2], o.opacity/100, objPng.seal) } },
    `Đã đóng dấu giáp lai ${n} trang (${from}–${to}), mỗi trang một phần dấu — Hoàn tác để khôi phục`)
    seal.value.open = false
  } catch { message.info('Chưa đóng dấu giáp lai được ạ — bạn thử lại nhé.') } finally { applyBusy.value = false }
}
// Kéo đối tượng đã đặt: gỡ stream cũ, vẽ lại cùng hình ở vị trí mới (dấu giáp lai kéo dọc cả nhóm).
const startPlacedDrag = (e:MouseEvent, o:any) => {
  const wrap = (e.currentTarget as HTMLElement).parentElement; if (!wrap) return
  const r0 = wrap.getBoundingClientRect(); const sx = e.clientX, sy = e.clientY; let dx = 0, dy = 0, moved = false
  const move = (ev:MouseEvent) => { dx = (ev.clientX-sx)/r0.width*pagePtW.value; dy = -(ev.clientY-sy)/r0.height*pagePtH.value
    if (Math.hypot(ev.clientX-sx, ev.clientY-sy) > 4) moved = true }
  selectedObjId.value = o.id
  const up = async () => { document.removeEventListener('mousemove',move); document.removeEventListener('mouseup',up)
    if (!moved) { message.info('Đã chọn ' + (o.kind==='sign'?'chữ ký':'dấu giáp lai') + ' — bấm phím Delete để xóa, kéo để di chuyển'); return }
    const group = o.group || ''
    await edit(async (doc,w)=>{ const pages = doc.getPages()
      // Tìm mọi trang chứa đối tượng/nhóm này qua annotation OTV-OBJ.
      for (const page of pages) { const annots = page.node.Annots(); if (!annots) continue
        const metas:any[] = []
        for (let i=0;i<annots.size();i++) { const dict:any = doc.context.lookup(annots.get(i))
          const c = dict?.get?.(w.PDFLib.PDFName.of('Contents'))?.decodeText?.() || ''
          if (String(c).startsWith('OTV-OBJ ')) { try { const m = JSON.parse(String(c).slice(8))
            if (group ? m.group===group : m.id===o.id) metas.push(m) } catch {} } }
        for (const m of metas) { const res = removeObjStreams(doc,w,page,m.id); removeObjAnnots(doc,w,page,m.id)
          const [ix,iy,iw,ih] = m.imgRect
          const nx = m.kind==='seal' ? ix : ix+dx, ny = iy+dy
          const { width } = page.getSize(); const slice = iw / Math.max(1, sealCountForGroup(m))
          const clip = m.kind==='seal' ? [Math.max(0, Math.min(width-slice, nx + (sliceOffset(m,iw)))), ny, 0, ny+ih] : null
          if (clip) clip[2] = clip[0]+slice
          await drawObjOnPage(doc,w,page,{ id:m.id, kind:m.kind, layer:m.layer, group:m.group, count:m.count, side:m.side } as any,
            [nx, ny, iw, ih], clip, m.opacity ?? 1, null, res || '') } } },
      'Đã di chuyển ' + (o.kind==='sign' ? 'chữ ký' : 'dấu giáp lai'))
  }
  document.addEventListener('mousemove',move); document.addEventListener('mouseup',up)
}
// Phần dấu giáp lai thứ i suy từ id nhóm-i; mép suy từ vị trí ảnh so với trang.
const sealIndexOf = (m:any) => { const k = String(m.id).match(/-(\d+)$/); return k ? +k[1] : 0 }
const sealCountForGroup = (m:any) => m.count || Math.max(1, Math.round(m.imgRect[2] / Math.max(1, (m.rect ? m.rect[2]-m.rect[0] : m.imgRect[2]))))
const sliceOffset = (m:any, iw:number) => (m.side==='left' ? (sealCountForGroup(m)-1-sealIndexOf(m)) : sealIndexOf(m)) * (iw / Math.max(1, sealCountForGroup(m)))
const setObjLayer = async (layer:string) => {
  const menu = objMenu.value; objMenu.value = null; if (!menu) return
  if (menu.preview) { menu.preview.layer = layer; return }
  const o = menu.obj; if (!o || o.layer === layer) return
  const group = o.group || ''
  await edit(async (doc,w)=>{ const pages = doc.getPages()
    for (const page of pages) { const annots = page.node.Annots(); if (!annots) continue
      const metas:any[] = []
      for (let i=0;i<annots.size();i++) { const dict:any = doc.context.lookup(annots.get(i))
        const c = dict?.get?.(w.PDFLib.PDFName.of('Contents'))?.decodeText?.() || ''
        if (String(c).startsWith('OTV-OBJ ')) { try { const m = JSON.parse(String(c).slice(8))
          if (group ? m.group===group : m.id===o.id) metas.push(m) } catch {} } }
      for (const m of metas) { const res = removeObjStreams(doc,w,page,m.id); removeObjAnnots(doc,w,page,m.id)
        const [ix,iy,iw,ih] = m.imgRect; const { width } = page.getSize()
        const slice = iw / Math.max(1, sealCountForGroup(m))
        const clip = m.kind==='seal' ? [Math.max(0, Math.min(width-slice, ix + sliceOffset(m,iw))), iy, 0, iy+ih] : null
        if (clip) clip[2] = clip[0]+slice
        await drawObjOnPage(doc,w,page,{ id:m.id, kind:m.kind, layer, group:m.group, count:m.count, side:m.side } as any,
          [ix,iy,iw,ih], clip, m.opacity ?? 1, null, res || '') } } },
    'Đã chuyển ' + (o.kind==='sign'?'chữ ký':'dấu giáp lai') + (layer==='above' ? ' lên lớp trên' : ' xuống lớp dưới'))
}
const deletePlacedObj = async (target?: any) => {
  const o = target || objMenu.value?.obj; objMenu.value = null; if (!o) return
  selectedObjId.value = ''
  const group = o.group || ''
  await edit(async (doc,w)=>{ const pages = doc.getPages()
    for (const page of pages) { const annots = page.node.Annots(); if (!annots) continue
      const ids:string[] = []
      for (let i=0;i<annots.size();i++) { const dict:any = doc.context.lookup(annots.get(i))
        const c = dict?.get?.(w.PDFLib.PDFName.of('Contents'))?.decodeText?.() || ''
        if (String(c).startsWith('OTV-OBJ ')) { try { const m = JSON.parse(String(c).slice(8))
          if (group ? m.group===group : m.id===o.id) ids.push(m.id) } catch {} } }
      ids.forEach(id=>{ removeObjStreams(doc,w,page,id); removeObjAnnots(doc,w,page,id) }) } },
    'Đã xóa ' + (o.kind==='sign'?'chữ ký':'dấu giáp lai') + ' — bấm Hoàn tác để khôi phục')
}
const mergePdf = async (e: Event) => {
  const files = [...((e.target as HTMLInputElement).files || [])]; if (!files.length) return
  const w = await libs(); const out = await w.PDFLib.PDFDocument.create()
  if (bytes) { const src = await w.PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true }); (await out.copyPages(src, src.getPageIndices())).forEach((p: any) => out.addPage(p)) }
  for (const f of files) { const src = await w.PDFLib.PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true }); (await out.copyPages(src, src.getPageIndices())).forEach((p: any) => out.addPage(p)) }
  fileName.value = fileName.value || 'pdf-da-gop.pdf'; await saveBytes(out); message.success('Đã gộp PDF')
}
const splitPdf = async () => {
  if (!bytes) { message.info('Bạn mở file PDF trước ạ'); return }
  // Nhiều trang đã chọn (Shift/Ctrl+click) → 1 file PDF duy nhất chứa đúng các trang đó, giữ thứ tự.
  // Chỉ chọn 1 trang / chưa chọn → tách trang đó / trang đang xem thành 1 file. Không tải nhiều file rời.
  const chosen = [...new Set(selectedPages.value)].filter(n => n >= 1 && n <= pageCount.value).sort((a, b) => a - b)
  const pages = chosen.length ? chosen : [current.value]
  const w = await libs(); const src = await w.PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true })
  const out = await w.PDFLib.PDFDocument.create()
  ;(await out.copyPages(src, pages.map(n => n - 1))).forEach((p: any) => out.addPage(p))
  const base = (fileName.value || 'tai-lieu.pdf').replace(/\.pdf$/i, '')
  const contiguous = pages.length > 1 && pages[pages.length - 1] - pages[0] === pages.length - 1
  const suffix = pages.length === 1 ? `trang-${pages[0]}` : contiguous ? `trang-${pages[0]}-${pages[pages.length - 1]}` : `trang-${pages.join('_')}`
  downloadBytes(await out.save({ useObjectStreams: false, updateFields: false }), `${base}-${suffix}.pdf`)
  message.success(pages.length > 1 ? `Đã tách ${pages.length} trang đã chọn thành 1 file PDF` : `Đã tách trang ${pages[0]} thành 1 file PDF`)
}
const extractText = async (): Promise<string> => {
  if (!pdfDoc) { message.info('Bạn mở file PDF trước ạ'); return '' }
  let text = ''
  for (let n = 1; n <= pdfDoc.numPages; n++) {
    const page = await pdfDoc.getPage(n); const content = await page.getTextContent()
    text += content.items.map((i: any) => i.str).join(' ') + '\n'
  }
  downloadBytes(new TextEncoder().encode(text), 'noi-dung-pdf.txt')
  message.success('Đã trích xuất chữ')
  return text
}
const imagesToPdf = async (e: Event) => {
  const files = [...((e.target as HTMLInputElement).files || [])]; if (!files.length) return
  const w = await libs(); const doc = await w.PDFLib.PDFDocument.create()
  for (const f of files) {
    const data = await f.arrayBuffer()
    const img = f.type.includes('png') ? await doc.embedPng(data) : f.type.includes('jpeg') || f.type.includes('jpg') ? await doc.embedJpg(data) : await doc.embedPng(await imageToPngBytes(f))
    const page = doc.addPage([595, 842]); const scale = Math.min(535 / img.width, 782 / img.height)
    page.drawImage(img, { x: (595 - img.width * scale) / 2, y: (842 - img.height * scale) / 2, width: img.width * scale, height: img.height * scale })
  }
  ensureTabForNewFile(); fileName.value = 'anh-thanh-pdf.pdf'; current.value = 1; await saveBytes(doc); message.success('Đã tạo PDF từ ảnh')
}
const downloadBytes = (data: Uint8Array, name: string) => {
  const url = URL.createObjectURL(new Blob([data as any])); const a = document.createElement('a')
  a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url)
}
const editText = () => edit(async (doc, w) => {
  const text = prompt('Nhập nội dung text chèn vào trang', 'Nội dung mới'); if (!text) return
  const font = await doc.embedFont(w.PDFLib.StandardFonts.Helvetica)
  const page = doc.getPages()[current.value - 1]; const { height } = page.getSize()
  page.drawText(text, { x: 56, y: height - 80, size: 14, font, color: w.PDFLib.rgb(0, 0, 0) })
})
// --- Tạo link: chọn dòng/nhóm dòng, hộp điều khiển panel phải giống Đóng dấu ---
const toggleLink = () => {
  linkOpen.value = !linkOpen.value
  if (linkOpen.value) { stampOpen.value = false; numOpen.value = false; closeObjPanels(); editMode.value = false; highlightMode.value = false; frOpen.value = false; addTextMode.value = false; inlineItem.value = null; ensureNumPreviewFonts(); linkPage = current.value
    message.info('Kéo quét chọn đoạn chữ trong dòng để gắn link, hoặc bấm 1 dòng chọn cả dòng') }
}
const selectLinkSegments = (segs:any[]) => {
  linkSegs.value = segs.map((sg:any)=>({ id:sg.t.id, x1:sg.x1, x2:sg.x2, from:sg.from, to:sg.to, text:sg.text }))
  linkSelectedIds.value = [...new Set(segs.map((sg:any)=>sg.t.id))]
  linkOrigText.value = segs.map((sg:any)=>sg.text).join(' ')
  linkDisplayText.value = linkOrigText.value // ô chữ hiển thị sửa/xóa được trong hộp
  if (!segs.length) return
  const lines = segs.map((sg:any)=>sg.t)
  const segAnnots = segs.flatMap((sg:any)=>linkAnnotsOfSeg(sg.t, sg.x1, sg.x2))
  const links = [...new Set(segAnnots.map((r:any)=>r.url).filter(Boolean))]
  if (links.length === 1 && segs.every((sg:any)=>linkAnnotsOfSeg(sg.t, sg.x1, sg.x2).length)) {
    linkUrl.value = links[0]
    linkColor.value = hexOf(lines[0].color); linkBold.value = !!lines[0].bold; linkUnderline.value = !!lines[0].underline
  } else if (lines.length === 1) {
    linkBold.value = !!lines[0].bold
  }
}
const selectLinkLines = (lines:any[]) =>
  selectLinkSegments(lines.map((t:any)=>({ t, x1:t.pdfX, x2:t.pdfX+t.pdfW, from:0, to:(t.text||'').length, text:t.text })))
// Gỡ mọi annotation Link cũ chồng lấp đoạn sắp ghi (kể cả Rect cả dòng của bản cũ) trước khi ghi Rect đoạn mới.
const removeLinkAnnots = (doc:any, w:any, page:any, rects:number[][]) => {
  const annots = page.node.Annots(); if (!annots) return 0
  const num = (v:any) => { const o:any = doc.context.lookup(v); return o?.asNumber?.() ?? v?.asNumber?.() ?? Number(o?.toString?.() ?? v?.toString?.()) }
  const keep:any[] = []; let removed = 0
  for (let i=0;i<annots.size();i++) {
    const ref = annots.get(i); const dict:any = doc.context.lookup(ref)
    const sub = dict?.get?.(w.PDFLib.PDFName.of('Subtype'))?.toString()
    let drop = false
    if (sub === '/Link') {
      const r = dict.get(w.PDFLib.PDFName.of('Rect'))?.asArray?.().map(num)
      const qp = dict.get(w.PDFLib.PDFName.of('QuadPoints'))?.asArray?.().map(num)
      const boxes = [r, ...(qp && qp.length>=8 ? [[Math.min(qp[0],qp[2],qp[4],qp[6]),Math.min(qp[1],qp[3],qp[5],qp[7]),Math.max(qp[0],qp[2],qp[4],qp[6]),Math.max(qp[1],qp[3],qp[5],qp[7])]] : [])].filter((b:any)=>b && b.every((n:number)=>Number.isFinite(n)))
      if (boxes.some((b:number[])=> rects.some(q => Math.min(b[2],q[2]) > Math.max(b[0],q[0]) && Math.min(b[3],q[3]) > Math.max(b[1],q[1])))) drop = true
    }
    if (drop) removed++; else keep.push(ref)
  }
  if (keep.length) page.node.set(w.PDFLib.PDFName.of('Annots'), doc.context.obj(keep))
  else page.node.delete(w.PDFLib.PDFName.of('Annots'))
  return removed
}
// Vẽ lại đoạn chữ đúng font/cỡ gốc với màu/đậm/gạch chân đã chọn (che chữ cũ vừa khít đoạn).
const redrawSeg = async (doc:any, w:any, page:any, t:any, x1:number, x2:number, text:string, style:{color:number[],bold:boolean,underline:boolean}) => {
  const lf = lineFont({ ...t, bold: style.bold })
  const font = await embeddedChosenFont(doc, 'line-'+lf.url, lf.url)
  const tw = text ? font.widthOfTextAtSize(text,t.pdfSize) : 0
  page.drawRectangle({ x:x1-1, y:t.pdfY-t.pdfSize*0.38, width:Math.max(x2-x1,tw)+2, height:t.pdfSize*1.45, color:w.PDFLib.rgb(1,1,1) })
  const c = style.color; const col = w.PDFLib.rgb(c[0],c[1],c[2])
  if (text) page.drawText(text, { x:x1, y:t.pdfY, size:t.pdfSize, font, color:col })
  if (style.underline && text) page.drawLine({ start:{x:x1, y:t.pdfY-t.pdfSize*0.14}, end:{x:x1+tw, y:t.pdfY-t.pdfSize*0.14}, thickness:Math.max(0.6,t.pdfSize*0.06), color:col })
  return tw
}
const redrawLine = async (doc:any, w:any, page:any, t:any, style:{color:number[],bold:boolean,underline:boolean}) =>
  redrawSeg(doc,w,page,t,t.pdfX,t.pdfX+t.pdfW,t.text,style)
const segRectOf = (t:any, x1:number, x2:number) => [x1-1, t.pdfY-t.pdfSize*0.32, x2+1, t.pdfY+t.pdfSize*0.98]
const applyLink = async () => {
  if (applyBusy.value) return
  const segs = linkSegs.value.map((sg:any)=>({ ...sg, t:textItems.value.find((x:any)=>x.id===sg.id) })).filter((sg:any)=>sg.t)
  if (!segs.length) { message.info('Bạn quét chọn đoạn chữ để gắn link trước ạ'); return }
  const display = linkDisplayText.value.trim()
  if (!display) { message.info('Chữ hiển thị của link đang trống ạ — chủ nhập chữ vào ô trong hộp nhé.'); return }
  const url = linkNormalized.value
  if (!url) { message.info('Link chưa hợp lệ ạ — chủ kiểm tra lại địa chỉ nhé.'); return }
  const hex = linkColor.value.replace('#',''); const n = parseInt(hex,16)
  const color = [(n>>16&255)/255, (n>>8&255)/255, (n&255)/255]
  const edited = linkDisplayText.value !== linkOrigText.value
  applyBusy.value = true
  try { await edit(async (doc,w)=>{
    const page = doc.getPages()[current.value-1]
    removeLinkAnnots(doc,w,page,segs.map((sg:any)=>segRectOf(sg.t,sg.x1,sg.x2)))
    const refs:any[] = []
    for (let i=0;i<segs.length;i++) {
      const sg = segs[i], t = sg.t
      const orig = linkAnnotsOfSeg(t,sg.x1,sg.x2)[0]?.meta?.orig || { color:t.color||[0,0,0], bold:!!t.bold, underline:!!t.underline }
      // Chữ hiển thị đã sửa/xóa trong hộp: đoạn đầu mang chữ mới, các đoạn sau để trống.
      const text = edited ? (i===0 ? display : '') : sg.text
      const tw = await redrawSeg(doc,w,page,t,sg.x1,sg.x2,text,{ color, bold:linkBold.value, underline:linkUnderline.value })
      if (!text) continue
      // Rect đúng đoạn chữ hiển thị: chữ đã sửa ngắn lại thì Rect co theo chữ mới, không phủ phần còn lại của dòng.
      const annot = doc.context.obj({ Type:'Annot', Subtype:'Link', Rect:segRectOf(t,sg.x1,sg.x1+(edited?tw:Math.max(tw,sg.x2-sg.x1))), Border:[0,0,0],
        A:{ Type:'Action', S:'URI', URI:w.PDFLib.PDFString.of(url) },
        Contents: w.PDFLib.PDFString.of('OTV-LINK ' + JSON.stringify({ orig:{ ...orig, text:sg.text, x1:sg.x1, x2:sg.x2 } })) })
      refs.push(doc.context.register(annot))
    }
    const existing = page.node.Annots()
    if (existing) refs.forEach(r=>existing.push(r))
    else page.node.set(w.PDFLib.PDFName.of('Annots'), doc.context.obj(refs))
  }, `Đã gắn link cho đoạn chữ “${display.slice(0,40)}” — bấm vào đoạn chữ trong trình xem để mở, Hoàn tác để khôi phục`)
  linkOpen.value = false; linkSelectedIds.value = []; linkSegs.value = []; linkDisplayText.value=''; linkOrigText.value=''
  } catch { message.info('Chưa gắn được link ạ — không tải được font, chủ kiểm tra mạng rồi thử lại nhé.') }
  finally { applyBusy.value = false }
}
const deleteLink = async () => {
  if (applyBusy.value) return
  const segs = linkSegs.value.map((sg:any)=>({ ...sg, t:textItems.value.find((x:any)=>x.id===sg.id) })).filter((sg:any)=>sg.t && linkAnnotsOfSeg(sg.t,sg.x1,sg.x2).length)
  if (!segs.length) { message.info('Đoạn đã chọn chưa có link để xóa ạ'); return }
  applyBusy.value = true
  try { await edit(async (doc,w)=>{
    const page = doc.getPages()[current.value-1]
    removeLinkAnnots(doc,w,page,segs.map((sg:any)=>segRectOf(sg.t,sg.x1,sg.x2)))
    for (const sg of segs) {
      const orig = linkAnnotsOfSeg(sg.t,sg.x1,sg.x2)[0]?.meta?.orig
      if (orig) await redrawSeg(doc,w,page,sg.t,orig.x1??sg.x1,orig.x2??sg.x2,orig.text??sg.text,
        { color:orig.color||[0,0,0], bold:!!orig.bold, underline:!!orig.underline })
    }
  }, `Đã xóa link khỏi đoạn đã chọn — bấm Hoàn tác để khôi phục`)
  linkOpen.value = false; linkSelectedIds.value = []; linkSegs.value = []; linkDisplayText.value=''; linkOrigText.value=''; linkUrl.value = ''
  } catch { message.info('Chưa xóa được link ạ — bạn thử lại nhé.') }
  finally { applyBusy.value = false }
}
// Kéo chuột quét ngang chọn đoạn chữ trong dòng (như tô sáng) để gắn link đúng đoạn.
const startLinkSweep = (e: MouseEvent) => {
  const target = e.target as HTMLElement
  if (target.closest('.inline-edit,.stamp-preview,.num-preview,.obj-preview,.placed-obj,.obj-menu')) return
  e.preventDefault() // không cho trình duyệt kéo chọn text gốc làm hỏng quét đoạn
  const canvas = canvasRef.value!
  const toCanvas = (ev: MouseEvent) => { const r = canvas.getBoundingClientRect()
    return { x:(ev.clientX-r.left)*canvas.width/Math.max(1,r.width), y:(ev.clientY-r.top)*canvas.height/Math.max(1,r.height) } }
  const dispScale = () => { const r = canvas.getBoundingClientRect(); return r.width/Math.max(1,canvas.width) }
  const start = toCanvas(e); let moved = false
  const move = (ev: MouseEvent) => { const p = toCanvas(ev)
    if (Math.hypot(p.x-start.x, p.y-start.y) > 3) moved = true
    if (moved) { const ds = dispScale(); hlPreview.value = hlSegmentsFromSweep(start,p).map((sg:any)=>({ x:sg.x1*1.4*ds, y:sg.t.y*ds, w:Math.max(2,(sg.x2-sg.x1)*1.4*ds), h:sg.t.h*ds })) } }
  const up = (ev: MouseEvent) => { document.removeEventListener('mousemove',move); document.removeEventListener('mouseup',up)
    hlPreview.value = []
    const end = toCanvas(ev)
    if (!moved && Math.hypot(end.x-start.x, end.y-start.y) > 3) moved = true // kéo nhanh: tính cả lúc thả chuột
    if (!moved) return // bấm thường: clickText chọn cả dòng
    suppressTextClickUntil = Date.now() + 800
    const segs = hlSegmentsFromSweep(start, end)
    if (!segs.length) { message.info('Chưa quét trúng chữ nào ạ'); return }
    selectLinkSegments(segs)
    message.info(`Đã chọn đoạn chữ “${linkOrigText.value.slice(0,40)}” — sửa chữ trong hộp nếu muốn, nhập link rồi Áp dụng`) }
  document.addEventListener('mousemove',move); document.addEventListener('mouseup',up)
}
const dropPage = async (target: number) => {
  if (!bytes || !dragPage || dragPage === target) return
  const w = await libs(); const src = await w.PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true })
  const order = src.getPageIndices(); const [moved] = order.splice(dragPage - 1, 1); order.splice(target - 1, 0, moved)
  const out = await w.PDFLib.PDFDocument.create()
  ;(await out.copyPages(src, order)).forEach((p: any) => out.addPage(p))
  current.value = target; selectOnly(target); await saveBytes(out); message.success('Đã di chuyển trang')
}
const toggleEdit = () => { ensureNumPreviewFonts(); addTextMode.value = false; linkOpen.value = false; highlightMode.value = false; frOpen.value = false; editMode.value = !editMode.value; if (!editMode.value) inlineItem.value = null; message.info(editMode.value ? 'Bấm vào dòng text để sửa trực tiếp tại chỗ, Enter lưu, Esc hủy, kéo để di chuyển' : 'Đã tắt chỉnh sửa text') }
// Font ghi lại gần nhất với font gốc của dòng (cùng họ serif/sans/mono, đậm/nghiêng),
// giữ nguyên size gốc — font gốc trong PDF thường không nhúng lại được nên dùng bản nguồn mở cùng dáng.
const lineFont = (t:any) => {
  const wf = WRITE_FONTS[fontKind(t.fontName||'')]; const b = !!t.bold, i = !!t.italic
  return { name: wf.name + (b&&i?' Bold Italic':b?' Bold':i?' Italic':''), url: b&&i?wf.boldItal:b?wf.bold:i?wf.ital:wf.reg }
}
const applyText = async (t:any, newText:string) => {
  const lf = lineFont(t)
  const note = `Đã sửa dòng · giữ font/size/màu từng đoạn gốc (${t.fontName || 'không rõ'} ${Math.round(t.pdfSize)}pt)`
  await edit(async (doc,w)=>{
    const page = doc.getPages()[current.value-1]
    if (!t.added) page.drawRectangle({ x:(t.origX??t.pdfX)-1, y:(t.origY??t.pdfY)-t.pdfSize*0.38, width:t.pdfW+2, height:t.pdfSize*1.45, color:w.PDFLib.rgb(1,1,1) })
    // Ghi theo từng đoạn gốc: mỗi đoạn giữ font/size/màu/đậm riêng (vd tiêu đề đỏ đậm + năm đen nhỏ).
    const runs = (t.runs?.length && !t.added && !t.fontChoice) ? t.runs.map((r:any)=>({ ...r, pdfSize:r.pdfSize*(t.pdfSize/(t.origPdfSize||t.pdfSize)), color:t.colorEdited?t.color:r.color, bold:t.boldEdited?t.bold:r.bold, italic:t.italicEdited?t.italic:r.italic }))
      : [{ text:newText, pdfX:t.pdfX, pdfY:t.pdfY, pdfW:t.pdfW, pdfSize:t.pdfSize, fontName:t.fontName, bold:t.bold, italic:t.italic, color:t.color }]
    const origText = runs.map((r:any)=>r.text).join(' ')
    // Chia chữ mới theo tỉ lệ độ dài đoạn gốc, cắt tại khoảng trắng gần nhất.
    const segs: string[] = []; let rest = newText
    runs.forEach((r:any, i:number) => {
      if (i === runs.length-1) { segs.push(rest); return }
      const share = Math.max(1, Math.round(newText.length * r.text.length / Math.max(1, origText.length)))
      let cut = rest.lastIndexOf(' ', share); if (cut < share*0.5) cut = rest.indexOf(' ', share)
      if (cut <= 0) cut = Math.min(share, rest.length)
      segs.push(rest.slice(0, cut)); rest = rest.slice(cut).replace(/^ /, '')
    })
    // Đo tổng bề ngang, co/giãn size nhẹ để khớp bề ngang dòng gốc như lúc xem trước.
    const prepared: any[] = []
    for (let i=0;i<runs.length;i++) { const r = runs[i]; const seg = segs[i] || ''; if (!seg) continue
      const rlf = lineFont({ fontName:r.fontName, bold:r.bold, italic:r.italic })
      let font: any = null
      // Ưu tiên font gốc của chính dòng đó; font subset thiếu ký tự mới mới dùng font tương đương.
      if (r.fontData) { try { const w:any = window
        await loadScript('https://cdn.jsdelivr.net/npm/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js'); doc.registerFontkit(w.fontkit)
        font = await doc.embedFont(r.fontData, { subset: true }); font.widthOfTextAtSize(seg, r.pdfSize)
      } catch { font = null } }
      if (t.fontChoice) { const nf = (NUM_FONTS as any)[t.fontChoice]; font = await embeddedChosenFont(doc, 'line-'+(t.bold?nf.boldUrl:nf.url), t.bold?nf.boldUrl:nf.url) }
      else if (!font) font = await embeddedChosenFont(doc, 'line-'+rlf.url, rlf.url)
      prepared.push({ r, seg, font, w: font.widthOfTextAtSize(seg, r.pdfSize) }) }
    const totalW = prepared.reduce((s,p)=>s+p.w,0) + Math.max(0,prepared.length-1)*t.pdfSize*0.28
    const scale = (!t.added && totalW > 0) ? Math.min(1.25, Math.max(0.7, t.pdfW/totalW)) : 1
    let x = t.pdfX
    for (const p of prepared) { const c = p.r.color || t.color || [0,0,0]; const col = w.PDFLib.rgb(c[0],c[1],c[2])
      const size = p.r.pdfSize * scale
      page.drawText(p.seg, { x, y:p.r.pdfY ?? t.pdfY, size, font:p.font, color:col })
      if (t.underline) page.drawLine({ start:{x, y:t.pdfY-size*0.14}, end:{x:x+p.w*scale, y:t.pdfY-size*0.14}, thickness:Math.max(0.6,size*0.06), color:col })
      x += p.w*scale + t.pdfSize*0.28*scale }
  }, note)
}
const clickText = async (t:any, e?: MouseEvent) => {
  if (addTextMode.value || Date.now() < suppressTextClickUntil) return
  // Vị trí bấm theo tọa độ PDF, để chỉ đoạn chữ có link mới bấm được — không phải cả dòng.
  const clickPx = () => { const r = (e?.currentTarget as HTMLElement)?.getBoundingClientRect?.()
    return (e && r && r.width) ? t.pdfX + (e.clientX-r.left)/r.width*t.pdfW : null }
  if (linkOpen.value) {
    const px = clickPx()
    const hit = px==null ? null : (t.linkRects||[]).find((r:any)=> px >= r.rect[0]-1 && px <= r.rect[2]+1)
    if (hit) { // Bấm đúng đoạn đã có link: chọn đúng đoạn đó để sửa/xóa, không chọn cả dòng.
      const edges = hlCharEdges(t)
      const from = hlNearestChar(edges, Math.max(t.pdfX, hit.rect[0]+1))
      const to = Math.max(from+1, hlNearestChar(edges, Math.min(t.pdfX+t.pdfW, hit.rect[2]-1)))
      selectLinkSegments([{ t, x1:edges[from], x2:edges[to], from, to, text:(t.text||'').slice(from,to) }])
    } else selectLinkLines([t])
    return }
  if (highlightMode.value && !t.dragged) {
    // Bấm đúng đoạn đã tô: xóa riêng đoạn đó; bấm chỗ chưa tô: tô cả dòng như cũ.
    if (e && t.hlSegs?.length) { const r = (e.currentTarget as HTMLElement)?.getBoundingClientRect?.()
      if (r && r.width) { const px = t.pdfX + (e.clientX-r.left)/r.width*t.pdfW
        const seg = t.hlSegs.find((o:any)=> px >= o.rect[0]-1 && px <= o.rect[2]+1)
        if (seg) { await clearHighlightRects([seg.rect]); return } } }
    await toggleHighlightLines([t]); return }
  if (!editMode.value) { const px = clickPx()
    const hit = px==null ? null : (t.linkRects||[]).find((r:any)=> px >= r.rect[0]-1 && px <= r.rect[2]+1)
    if (hit?.url) window.open(hit.url, '_blank', 'noopener')
    return }
  if (t.dragged) return
  startInline(t)
}
const startInline = async (t:any) => {
  t.fontChoice = t.fontChoice || ''; t.origPdfSize = t.pdfSize
  inlineItem.value = t; inlineText.value = t.text
  await nextTick(); inlineInput.value?.focus(); inlineInput.value?.select()
}
const panelMouseDown = (e: MouseEvent) => {
  // Bấm nút màu/đậm ở panel không làm ô chữ mất focus rồi tự đóng
  const el = e.target as HTMLElement
  if (inlineItem.value && !el.closest('input,select,textarea')) e.preventDefault()
}
const inlineBlur = (e: FocusEvent) => {
  // Bấm sang panel phải chỉnh thông số thì không đóng ô chữ
  const to = e.relatedTarget as HTMLElement | null
  if (to?.closest?.('.pdf-panel')) return
  setTimeout(() => { if (document.activeElement?.closest?.('.pdf-panel')) return; commitInline() }, 150)
}
const cancelInline = () => { const t = inlineItem.value; inlineItem.value = null
  if (t?.added && !t.text) textItems.value = textItems.value.filter((x:any)=>x!==t) }
const commitInline = async () => {
  const t = inlineItem.value; if (!t) return
  const v = inlineText.value.trim(); inlineItem.value = null
  if (t.added && !v) { textItems.value = textItems.value.filter((x:any)=>x!==t); return }
  if (v === t.text) return
  t.text = v; t.shown = v; t.pdfW = Math.max(t.pdfW, v.length * t.pdfSize * 0.55)
  await applyText(t, v)
  if (t.added) message.info('Đã thêm text — bấm tiếp trên trang để thêm dòng nữa, bấm nút Thêm text để tắt')
}
// Thêm text: bấm nút rồi click/kéo trên trang -> ô gõ hiện trực tiếp tại chỗ,
// không hộp thoại trình duyệt. Enter/click ra ngoài lưu, Esc hủy.
// Kéo lúc đặt để chỉnh vị trí; lưu xong bật Sửa text kéo dòng chữ để di chuyển.
const addTextBox = () => {
  if(!bytes){ message.info('Bạn mở file PDF trước ạ'); return }
  addTextMode.value = !addTextMode.value
  if (addTextMode.value) { editMode.value = false; highlightMode.value = false; linkOpen.value = false; frOpen.value = false; message.info('Click hoặc kéo trên trang để đặt ô chữ, gõ trực tiếp tại chỗ, Enter lưu, Esc hủy') }
}
const pageMouseDown = (e: MouseEvent) => {
  if (drawMode.value && canvasRef.value) { startDrawSweep(e); return }
  if (redactMode.value && canvasRef.value) { startRedactSweep(e); return }
  if (linkOpen.value && canvasRef.value) { startLinkSweep(e); return }
  if (highlightMode.value && canvasRef.value) { startHighlightSweep(e); return }
  if (!addTextMode.value || !canvasRef.value) return
  const target = e.target as HTMLElement
  if (target.closest('.inline-edit,.stamp-preview,.num-preview,.obj-preview,.placed-obj,.obj-menu')) return
  e.preventDefault(); e.stopPropagation()
  const wrap = e.currentTarget as HTMLElement
  const canvas = canvasRef.value
  const toCanvas = (ev: MouseEvent) => {
    const r = wrap.getBoundingClientRect()
    const sx = canvas.width / Math.max(1, r.width), sy = canvas.height / Math.max(1, r.height)
    return { x: Math.min(Math.max(0, (ev.clientX - r.left) * sx), Math.max(0, canvas.width - 40)),
             y: Math.min(Math.max(0, (ev.clientY - r.top) * sy), Math.max(0, canvas.height - 30)) }
  }
  const pdfSize = 14, size = pdfSize * 1.4
  const pos = toCanvas(e)
  const t:any = { id:'a'+Date.now(), text:'', shown:'', x:pos.x, y:pos.y, w:240, h:size*1.25, size,
    pdfX:pos.x/1.4, pdfY:(canvas.height-pos.y-size)/1.4, pdfW:170, pdfSize,
    added:true, bold:false, italic:false, underline:false, color:[0,0,0], fontChoice:'arial', origPdfSize:pdfSize,
    cssFont:"Arial,Arimo,sans-serif", fontName:'Arial' }
  textItems.value.push(t)
  const rt = textItems.value[textItems.value.length-1] // bản reactive để kéo là ô gõ đi theo
  inlineItem.value = rt; inlineText.value = ''
  const move = (ev: MouseEvent) => { const p = toCanvas(ev); rt.x = p.x; rt.y = p.y
    rt.pdfX = p.x/1.4; rt.pdfY = (canvas.height-p.y-size)/1.4 }
  const up = async () => {
    document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up)
    // Giữ nguyên chế độ Thêm text, không tự nhảy sang Sửa text
    suppressTextClickUntil = Date.now() + 400 // click ngay sau mouseup không mở sửa dòng cũ bên dưới
    await nextTick(); inlineInput.value?.focus()
  }
  document.addEventListener('mousemove', move); document.addEventListener('mouseup', up)
}
const startDrag = (e:MouseEvent,t:any) => {
  if(!editMode.value || addTextMode.value || highlightMode.value || linkOpen.value || inlineItem.value === t) return
  const sx=e.clientX-t.x, sy=e.clientY-t.y, ox=e.clientX, oy=e.clientY; t.dragged=false; t.origX=t.pdfX; t.origY=t.pdfY
  const move=(ev:MouseEvent)=>{ if (!t.dragged && Math.hypot(ev.clientX-ox, ev.clientY-oy) < 5) return; t.x=ev.clientX-sx; t.y=ev.clientY-sy; t.dragged=true }
  const up=async()=>{ document.removeEventListener('mousemove',move); document.removeEventListener('mouseup',up)
    if(t.dragged){ const pageH=canvasRef.value?.height||0; t.pdfX=t.x/1.4; t.pdfY=(pageH-t.y-t.h)/1.4; await applyText(t,t.text); setTimeout(()=>t.dragged=false,50) } }
  document.addEventListener('mousemove',move); document.addEventListener('mouseup',up)
}
const insertPageAfter = async (n: number) => { await edit(async (doc) => { const pages=doc.getPages(); const size=pages.length?pages[Math.min(n,pages.length)-1].getSize():{width:595,height:842}; doc.insertPage(n,[size.width,size.height]); current.value=n+1 }); selectOnly(n + 1) }
const addPage = () => insertPageAfter(current.value)
const deletePageAt = (n: number) => {
  if (!bytes || n < 1 || n > pageCount.value) { message.info('Bạn mở file PDF trước ạ'); return }
  if (pageCount.value <= 1) {
    // Xóa trang cuối: về trạng thái trống nhưng giữ bản sao để Hoàn tác khôi phục.
    history.push(bytes.slice()); if (history.length > 20) history.shift(); historyCount.value = history.length
    deletedFileName = fileName.value; clearView(); snapshotTab()
    message.success('Đã xóa trang cuối — bấm Hoàn tác để khôi phục'); return
  }
  const kept = selectedPages.value.filter(x => x !== n).map(x => x > n ? x - 1 : x)
  edit(async (doc) => {
    doc.removePage(n - 1)
    if (n < current.value) current.value -= 1
    else if (n === current.value) current.value = Math.min(n, pageCount.value - 1)
  }, 'Đã xóa trang ' + n + ' — bấm Hoàn tác để khôi phục').then(() => {
    selectedPages.value = kept.length ? kept : [current.value]
    anchorPage = Math.min(Math.max(1, anchorPage > n ? anchorPage - 1 : anchorPage), Math.max(1, pageCount.value))
  })
}
const deletePage = () => deletePageAt(current.value)
const thumbMenu = (n:number) => { if (!selectedPages.value.includes(n)) selectOnly(n); current.value=n; renderPage(); const c=prompt('Trang '+n+': gõ 1 = Thêm trang, 2 = Xóa trang','1'); if(c==='1') addPage(); else if(c==='2') deletePage() }
// Chuột phải vào dòng: mở hộp Tạo link panel phải, chọn sẵn dòng đó (không hộp thoại trình duyệt).
const linkMenu = (t:any, e?: MouseEvent) => {
  if (!linkOpen.value) toggleLink()
  const r = (e?.currentTarget as HTMLElement)?.getBoundingClientRect?.()
  const px = (e && r && r.width) ? t.pdfX + (e.clientX-r.left)/r.width*t.pdfW : null
  const hit = px==null ? null : (t.linkRects||[]).find((x:any)=> px >= x.rect[0]-1 && px <= x.rect[2]+1)
  if (hit) { const edges = hlCharEdges(t)
    const from = hlNearestChar(edges, Math.max(t.pdfX, hit.rect[0]+1))
    const to = Math.max(from+1, hlNearestChar(edges, Math.min(t.pdfX+t.pdfW, hit.rect[2]-1)))
    selectLinkSegments([{ t, x1:edges[from], x2:edges[to], from, to, text:(t.text||'').slice(from,to) }])
  } else selectLinkLines([t])
}
let history: Uint8Array[] = []
const pdfToImages = async () => { if(!pdfDoc) return message.info('Bạn mở PDF trước ạ'); for(let n=1;n<=pdfDoc.numPages;n++){ const page=await pdfDoc.getPage(n); const vp=page.getViewport({scale:2}); const c=document.createElement('canvas'); c.width=vp.width; c.height=vp.height; await page.render({canvasContext:c.getContext('2d'),viewport:vp}).promise; const a=document.createElement('a'); a.href=c.toDataURL('image/png'); a.download='trang-'+n+'.png'; a.click() } }
const compressPdf = async () => {
  if (!bytes) { message.info('Bạn mở file PDF trước ạ'); return }
  history.push(bytes.slice()); if (history.length > 20) history.shift(); historyCount.value = history.length
  const before = bytes.length; const w = await libs(); const doc = await w.PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true })
  doc.setTitle(''); doc.setAuthor(''); doc.setSubject(''); doc.setKeywords([]); doc.setProducer('Office Tiếng Việt'); doc.setCreator('Office Tiếng Việt')
  const out = await doc.save({ useObjectStreams: true })
  if (out.length < before) { bytes = out; await refresh(); status.value = `Đã nén PDF: ${(before/1024).toFixed(0)} KB → ${(out.length/1024).toFixed(0)} KB`; message.success(status.value) }
  else { history.pop(); historyCount.value = history.length; status.value = `PDF đã gọn (${(before/1024).toFixed(0)} KB), nén thêm không giảm được nữa ạ.`; message.info(status.value) }
}
const blankPdf = async () => { ensureTabForNewFile(); const w=await libs(); const doc=await w.PDFLib.PDFDocument.create(); doc.addPage([595,842]); fileName.value='pdf-trang.pdf'; current.value=1; await saveBytes(doc) }
const findText = () => { searchOpen.value = !searchOpen.value }
const doSearch = async () => { const q = searchQuery.value.trim()
  if (!q) { searchStatus.value = 'Nhập chữ cần tìm trước ạ'; return }
  if (!pdfDoc) return
  for (let n=1;n<=pdfDoc.numPages;n++){ const c=await (await pdfDoc.getPage(n)).getTextContent()
    if (c.items.some((i:any)=>i.str.toLowerCase().includes(q.toLowerCase()))){ current.value=n; selectOnly(n); renderPage(); searchStatus.value='Thấy ở trang '+n; return } }
  searchStatus.value = 'Không thấy chữ này ạ' }
const printPdf = () => { if(!bytes) return; const url=URL.createObjectURL(new Blob([bytes as any],{type:'application/pdf'})); window.open(url)?.print() }
// Hoàn tác khi hộp Tìm & thay đang mở: báo trong hộp, không toast trên đầu; kết quả tìm cũ bỏ để tránh thay lệch.
const undoPdf = async () => { const prev=history.pop(); historyCount.value = history.length
  if(prev){ bytes=prev; if(!fileName.value && deletedFileName) fileName.value = deletedFileName; await refresh()
    if (frOpen.value) { frMatches.value = []; frIndex.value = -1; frSearchedKey = ''; frStatus.value = 'Đã hoàn tác ạ. Bấm Tìm để tìm lại.' }
    else message.success('Đã hoàn tác') }
  else if (frOpen.value) frStatus.value = 'Chưa có bước để hoàn tác ạ.'
  else message.info('Chưa có bước để hoàn tác ạ') }
const highlightText = () => { addTextMode.value = false; linkOpen.value = false; stampOpen.value = false; numOpen.value = false; frOpen.value = false; closeObjPanels(); highlightMode.value = !highlightMode.value; editMode.value = highlightMode.value; hlSelectedIds = []; message.info(highlightMode.value ? 'Kéo chuột quét ngang chọn đoạn chữ muốn tô, quét nhiều dòng cũng được; bấm lại đoạn đã tô để xóa tô' : 'Đã tắt tô sáng') }
// Tô sáng thật bằng annotation Highlight trong PDF: vệt vàng trong suốt, màu chữ gốc giữ nguyên,
// xóa được bằng cách gỡ annotation (không cần Ctrl+Z), Hoàn tác vẫn qua history như thường.
const hlRectOf = (t:any) => [t.pdfX-1, t.pdfY-t.pdfSize*0.32, t.pdfX+t.pdfW+1, t.pdfY+t.pdfSize*0.98]
const hlOverlap = (r:number[], q:number[]) => Math.min(r[2],q[2]) > Math.max(r[0],q[0]) && Math.min(r[3],q[3]) > Math.max(r[1],q[1])
const hexRgb = (hex:string) => { const n = parseInt(hex.replace('#',''),16); return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255] }
// Gỡ annotation Highlight chồng lấp các rect (kể cả bản cũ dạng stream pdf.js không đọc được).
const removeHighlightAnnots = (doc:any, w:any, page:any, rects:number[][] | null) => {
  const annots = page.node.Annots(); if (!annots) return 0
  const keep:any[] = []; let removed = 0
  for (let i=0;i<annots.size();i++) {
    const ref = annots.get(i); const dict:any = doc.context.lookup(ref)
    const sub = dict?.get?.(w.PDFLib.PDFName.of('Subtype'))?.toString()
    let drop = false
    if (sub === '/Highlight') {
      if (!rects) drop = true
      else {
        const r = dict.get(w.PDFLib.PDFName.of('Rect'))?.asArray?.().map((v:any)=>doc.context.lookup(v)?.asNumber?.() ?? v.asNumber())
        if (r && rects.some(q => hlOverlap(r,q))) drop = true
      }
    }
    if (drop) removed++; else keep.push(ref)
  }
  if (keep.length) page.node.set(w.PDFLib.PDFName.of('Annots'), doc.context.obj(keep))
  else page.node.delete(w.PDFLib.PDFName.of('Annots'))
  return removed
}
// Vệt tô vẽ vào content stream ĐẦU TIÊN của trang (trước nội dung gốc) nên nằm DƯỚI chữ:
// chữ gốc vẽ sau, luôn rõ trên cùng, kể cả khi tải PDF mở lại ở trình đọc khác.
// Mỗi dòng 1 stream riêng có dấu %OTV-HL1 để gỡ/đổi màu đúng dòng, không chồng lớp.
const hlStreamInfo = (doc:any, w:any, ref:any) => {
  try {
    const stream:any = doc.context.lookup(ref)
    if (!stream?.getContents) return null
    let raw: Uint8Array
    try { raw = w.PDFLib.decodePDFRawStream(stream).decode() } catch { raw = stream.getContents() }
    const head = new TextDecoder().decode(raw.slice(0,120))
    const m2 = head.match(/%OTV-HL2\s+(#[0-9a-fA-F]{6})\s+([\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)/)
    if (m2) return { color:m2[1].toLowerCase(), opacity:+m2[2], rect:[+m2[3],+m2[4],+m2[5],+m2[6]] }
    const m = head.match(/%OTV-HL1\s+(#[0-9a-fA-F]{6})\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)/)
    if (!m) return null
    return { color:m[1].toLowerCase(), opacity:55, rect:[+m[2],+m[3],+m[4],+m[5]] }
  } catch { return null }
}
const removeHighlightUnderlays = (doc:any, w:any, page:any, rects:number[][] | null, collect?: any[]) => {
  const contentsRef = page.node.get(w.PDFLib.PDFName.of('Contents'))
  const contents:any = doc.context.lookup(contentsRef)
  if (!contents?.asArray) return 0
  const keep:any[] = []; let removed = 0
  for (const ref of contents.asArray()) {
    const info = hlStreamInfo(doc,w,ref)
    if (info && (!rects || rects.some(q => hlOverlap(info.rect,q)))) { removed++; collect?.push(info) }
    else keep.push(ref)
  }
  if (removed) page.node.set(w.PDFLib.PDFName.of('Contents'), doc.context.obj(keep))
  return removed
}
// Đoạn tô: rect riêng cho đoạn chữ đã chọn (không nhất thiết cả dòng).
const hlSegRect = (t:any, x1:number, x2:number) => [x1-1, t.pdfY-t.pdfSize*0.32, x2+1, t.pdfY+t.pdfSize*0.98]
// Gỡ vệt chồng lấp các rect đích, trả lại phần vệt cũ nằm NGOÀI vùng đích
// (tô/xóa một đoạn giữa dòng không làm mất phần tô còn lại của dòng).
const subtractHighlights = (doc:any, w:any, page:any, rects:number[][]) => {
  removeHighlightAnnots(doc,w,page,rects)
  const removed:any[] = []
  removeHighlightUnderlays(doc,w,page,rects,removed)
  const leftovers:any[] = []
  for (const info of removed) {
    let intervals: number[][] = [[info.rect[0], info.rect[2]]]
    for (const q of rects) {
      if (!(Math.min(info.rect[3],q[3]) > Math.max(info.rect[1],q[1]))) continue
      const next:number[][] = []
      for (const [a,b] of intervals) {
        if (q[2] <= a || q[0] >= b) { next.push([a,b]); continue }
        if (q[0] > a) next.push([a, Math.min(q[0],b)])
        if (q[2] < b) next.push([Math.max(q[2],a), b])
      }
      intervals = next
    }
    for (const [a,b] of intervals) if (b-a > 1) leftovers.push({ rect:[a,info.rect[1],b,info.rect[3]], color:info.color, opacity:info.opacity ?? 55 })
  }
  return leftovers
}
const addHighlightSegs = (doc:any, w:any, page:any, segs:any[]) => {
  if (!segs.length) return
  const f = (n:number) => Math.round(n*100)/100
  const gsCache = new Map<number,string>()
  const gsFor = (opacity:number) => {
    const alpha = Math.min(0.9, Math.max(0.15, (opacity ?? 55)/100))
    if (!gsCache.has(alpha)) {
      const gsRef = doc.context.register(doc.context.obj({ Type:'ExtGState', ca:alpha, CA:alpha }))
      gsCache.set(alpha, page.node.newExtGState('OTVHl', gsRef).toString().slice(1))
    }
    return gsCache.get(alpha)!
  }
  const refs = segs.map((sg:any)=>{
    const [x1,y1,x2,y2] = sg.rect; const [r,g,b] = hexRgb(sg.color)
    const ops = `%OTV-HL2 ${sg.color} ${sg.opacity ?? 55} ${f(x1)} ${f(y1)} ${f(x2)} ${f(y2)}\nq /${gsFor(sg.opacity)} gs ${f(r)} ${f(g)} ${f(b)} rg ${f(x1)} ${f(y1)} ${f(x2-x1)} ${f(y2-y1)} re f Q\n`
    return doc.context.register(doc.context.stream(ops))
  })
  const contentsRef = page.node.get(w.PDFLib.PDFName.of('Contents'))
  const contents:any = doc.context.lookup(contentsRef)
  if (contents?.asArray) {
    const arr = doc.context.obj([...refs, ...contents.asArray()])
    page.node.set(w.PDFLib.PDFName.of('Contents'), arr)
  } else if (contentsRef) {
    page.node.set(w.PDFLib.PDFName.of('Contents'), doc.context.obj([...refs, contentsRef]))
  } else {
    page.node.set(w.PDFLib.PDFName.of('Contents'), doc.context.obj(refs))
  }
  // Annotation Highlight dạng dict (pdf.js đọc lại được) làm dấu nhận diện đoạn đã tô + màu;
  // F:2 (hidden) + CA:0 nên không vẽ thêm lớp nào trên chữ, vệt thật nằm dưới chữ ở trên.
  const annotRefs = segs.map((sg:any)=>{
    const [x1,y1,x2,y2] = sg.rect; const [r,g,b] = hexRgb(sg.color)
    const annot = doc.context.obj({ Type:'Annot', Subtype:'Highlight', Rect:[x1,y1,x2,y2],
      QuadPoints:[x1,y2,x2,y2,x1,y1,x2,y1], C:[r,g,b], CA:0, F:2, P:page.ref,
      Contents: w.PDFLib.PDFString.of(`OTV-HL ${sg.color} ${sg.opacity ?? 55}`) })
    return doc.context.register(annot)
  })
  const existing = page.node.Annots()
  if (existing) annotRefs.forEach((r:any)=>existing.push(r))
  else page.node.set(w.PDFLib.PDFName.of('Annots'), doc.context.obj(annotRefs))
}
const addHighlightUnderlays = (doc:any, w:any, page:any, lines:any[], colorHex:string) =>
  addHighlightSegs(doc,w,page,lines.map((t:any)=>({ rect:hlRectOf(t), color:colorHex, opacity:hlOpacity.value })))
// Vị trí từng chữ trong dòng: đo bề rộng chữ bằng canvas theo font gần nhất,
// co giãn khớp bề rộng thật của từng đoạn (run) pdf.js trả về.
let hlMeasureCtx: any = null
const hlCharEdges = (t:any): number[] => {
  const text = t.text || ''
  if (!hlMeasureCtx) hlMeasureCtx = document.createElement('canvas').getContext('2d')
  const measureRun = (runText:string, pdfW:number, pdfSize:number) => {
    hlMeasureCtx.font = `${t.italic?'italic ':''}${t.bold?'700 ':''}${pdfSize}px ${t.cssFont || 'sans-serif'}`
    const widths = [...runText].map(ch => Math.max(0.1, hlMeasureCtx.measureText(ch).width))
    const total = widths.reduce((a:number,b:number)=>a+b,0) || 1
    return widths.map((wd:number)=> wd/total*pdfW)
  }
  const edges:number[] = []
  if (t.runs?.length) {
    let ti = 0
    t.runs.forEach((r:any, ri:number)=>{
      if (ri>0) { const prev=t.runs[ri-1]; const gap=r.pdfX-(prev.pdfX+prev.pdfW)
        if (gap > r.pdfSize*0.22 && ti>0 && !/\s$/.test(text.slice(0,ti)) && !/^\s/.test(r.text)) {
          if (!edges.length) edges.push(prev.pdfX+prev.pdfW)
          edges.push(r.pdfX); ti++ // dấu cách chèn giữa hai đoạn
        } }
      const widths = measureRun(r.text, r.pdfW, r.pdfSize || t.pdfSize)
      let x = r.pdfX
      if (!edges.length) edges.push(x)
      else edges[edges.length-1] = x
      widths.forEach((wd:number)=>{ x += wd; edges.push(x) })
      ti += r.text.length
    })
  }
  if (edges.length !== text.length+1) { // dòng thêm/sửa tay: chia đều theo bề rộng dòng
    const w = t.pdfW/Math.max(1,text.length)
    return Array.from({length:text.length+1},(_,i)=> t.pdfX + i*w)
  }
  return edges
}
const hlNearestChar = (edges:number[], pdfX:number) => {
  let best=0, bd=Infinity
  edges.forEach((x,i)=>{ const d=Math.abs(x-pdfX); if (d<bd){bd=d;best=i} })
  return best
}
// Đoạn tô theo lựa chọn quét chuột: dòng đầu từ điểm bắt đầu, dòng giữa trọn,
// dòng cuối tới điểm kết thúc; đầu/cuối bắt theo mép chữ gần nhất.
const hlSegmentsFromSweep = (start:any, end:any) => {
  const items = textItems.value
  if (!items.length) return []
  const lineAt = (pt:any) => {
    let best=0, bd=Infinity
    items.forEach((t:any,i:number)=>{ const cy=t.y+t.h/2; const d=Math.abs(cy-pt.y); if (d<bd){bd=d;best=i} })
    return best
  }
  let a = { line:lineAt(start), x:start.x/1.4 }, b = { line:lineAt(end), x:end.x/1.4 }
  if (a.line > b.line || (a.line===b.line && a.x > b.x)) [a,b] = [b,a]
  const segs:any[] = []
  for (let i=a.line;i<=b.line;i++) {
    const t = items[i]; const edges = hlCharEdges(t)
    let from = i===a.line ? hlNearestChar(edges,a.x) : 0
    let to = i===b.line ? hlNearestChar(edges,b.x) : (t.text||'').length
    if (a.line===b.line && from===to) { // quét ngắn trong 1 chữ: tô chữ đó
      if (to < (t.text||'').length) to++; else if (from>0) from--
    }
    if (a.line===b.line) { // kéo trong dòng: đầu/cuối đoạn không được nở ra mép dòng nếu điểm kéo ở giữa dòng
      const len=(t.text||'').length
      if (from===0 && a.x > edges[0] + (edges[1]-edges[0])) from = Math.min(1, Math.max(0, hlNearestChar(edges,a.x)))
      if (to===len && b.x < edges[len] - (edges[len]-edges[len-1])) to = Math.max(from+1, Math.min(len, hlNearestChar(edges,b.x)))
    }
    from=Math.max(0,Math.min(from,(t.text||'').length)); to=Math.max(0,Math.min(to,(t.text||'').length))
    if (to>from) segs.push({ t, x1:edges[from], x2:edges[to], from, to, text:(t.text||'').slice(from,to) })
  }
  return segs
}
// Tô/xóa/đổi màu các đoạn đã chọn: đoạn đã tô hết cùng màu+độ mờ đang chọn thì xóa,
// còn lại tô màu đang chọn; luôn gỡ vệt cũ chồng lấp trước (phần ngoài đoạn giữ nguyên),
// mỗi đoạn tối đa 1 vệt duy nhất dưới chữ, tuyệt đối không chồng lớp.
const toggleHighlightSegments = async (segs:any[]) => {
  if (!segs.length || hlBusy) return
  const color = hlColor.value.toLowerCase()
  const rects = segs.map((sg:any)=> hlSegRect(sg.t, sg.x1, sg.x2))
  const covered = (sg:any) => (sg.t.hlSegs||[]).some((o:any)=>
    (o.color||'').toLowerCase()===color && (o.opacity??55)===hlOpacity.value &&
    o.rect[0] <= sg.x1+1 && o.rect[2] >= sg.x2-1)
  const allSame = segs.every(covered)
  const recolor = segs.some((sg:any)=> (sg.t.hlSegs||[]).some((o:any)=> o.rect[2] > sg.x1 && o.rect[0] < sg.x2))
  hlSelectedRects = rects
  hlBusy = true
  try {
    await edit(async (doc,w)=>{ const page=doc.getPages()[current.value-1]
      const leftovers = subtractHighlights(doc,w,page,rects)
      const add = allSame ? leftovers
        : [...leftovers, ...rects.map((rect:number[])=>({ rect, color, opacity:hlOpacity.value }))]
      addHighlightSegs(doc,w,page,add) },
      allSame ? `Đã xóa tô sáng đoạn đã chọn`
        : recolor ? `Đã đổi màu tô đoạn đã chọn, vẫn 1 lớp dưới chữ`
        : `Đã tô sáng đoạn đã chọn, vệt nằm dưới chữ, màu chữ giữ nguyên`)
  } finally { hlBusy = false }
}
const toggleHighlightLines = async (lines:any[]) =>
  toggleHighlightSegments(lines.map((t:any)=>({ t, x1:t.pdfX, x2:t.pdfX+t.pdfW, text:t.text })))
// Xóa tô đúng các rect (đoạn đã tô), phần vệt ngoài rect giữ nguyên.
const clearHighlightRects = async (rects:number[][]) => {
  if (!rects.length || hlBusy) return
  hlBusy = true
  try {
    await edit(async (doc,w)=>{ const page=doc.getPages()[current.value-1]
      addHighlightSegs(doc,w,page,subtractHighlights(doc,w,page,rects)) },
      'Đã xóa tô sáng đoạn đã chọn')
  } finally { hlBusy = false }
}
// Nút Xóa tô: xóa nhóm vừa quét chọn, chưa chọn nhóm thì xóa mọi vệt tô trên trang này.
const clearHighlights = async (mode?: string) => {
  if (hlBusy) return
  if (mode!=='page' && hlSelectedRects.length) { await clearHighlightRects(hlSelectedRects); hlSelectedRects=[]; hlSelectedIds=[]; return }
  if (mode==='group') { message.info('Chưa quét chọn đoạn đã tô nào ạ — kéo chuột quét đoạn rồi bấm Xóa tô nhóm nhé.'); return }
  hlBusy = true
  try {
    let removed = 0
    await edit(async (doc,w)=>{ const page=doc.getPages()[current.value-1]
      removed = removeHighlightAnnots(doc,w,page,null) + removeHighlightUnderlays(doc,w,page,null) },
      'Đã xóa mọi vệt tô sáng trên trang này')
    if (!removed) message.info('Trang này chưa có vệt tô sáng nào để xóa ạ')
  } finally { hlBusy = false }
  hlSelectedIds = []; hlSelectedRects = []
}
// Kéo chuột quét ngang chọn đoạn chữ (nhiều dòng: đầu từ điểm bắt đầu, giữa trọn,
// cuối tới điểm kết thúc) để tô/xóa/đổi màu một lượt; xem trước đúng đoạn sẽ tô.
const startHighlightSweep = (e: MouseEvent) => {
  const target = e.target as HTMLElement
  if (target.closest('.inline-edit,.stamp-preview,.num-preview,.obj-preview,.placed-obj,.obj-menu')) return
  e.preventDefault() // không cho trình duyệt kéo chọn text gốc làm hỏng quét đoạn
  const canvas = canvasRef.value!
  const toCanvas = (ev: MouseEvent) => { const r = canvas.getBoundingClientRect()
    return { x:(ev.clientX-r.left)*canvas.width/Math.max(1,r.width), y:(ev.clientY-r.top)*canvas.height/Math.max(1,r.height) } }
  const dispScale = () => { const r = canvas.getBoundingClientRect(); return r.width/Math.max(1,canvas.width) }
  const start = toCanvas(e); let moved = false
  const move = (ev: MouseEvent) => { const p = toCanvas(ev)
    if (Math.hypot(p.x-start.x, p.y-start.y) > 3) moved = true
    if (moved) { const ds = dispScale(); hlPreview.value = hlSegmentsFromSweep(start,p).map((sg:any)=>({ x:sg.x1*1.4*ds, y:sg.t.y*ds, w:Math.max(2,(sg.x2-sg.x1)*1.4*ds), h:sg.t.h*ds })) } }
  const up = async (ev: MouseEvent) => { document.removeEventListener('mousemove',move); document.removeEventListener('mouseup',up)
    hlPreview.value = []
    const end = toCanvas(ev)
    if (!moved && Math.hypot(end.x-start.x, end.y-start.y) > 3) moved = true // kéo nhanh: tính cả lúc thả chuột
    if (!moved) return // bấm thường: clickText tự xử lý
    suppressTextClickUntil = Date.now() + 800
    const segs = hlSegmentsFromSweep(start, end)
    if (!segs.length) { message.info('Chưa quét trúng chữ nào ạ'); return }
    hlSelectedIds = segs.map((sg:any)=>sg.t.id)
    await toggleHighlightSegments(segs) }
  document.addEventListener('mousemove',move); document.addEventListener('mouseup',up)
}
// --- Tìm & thay: hộp panel phải giống Đóng dấu, không toast/hộp thoại trình duyệt ---
const toggleFindReplace = async () => {
  frOpen.value = !frOpen.value
  if (!frOpen.value) return
  stampOpen.value = false; numOpen.value = false; linkOpen.value = false; highlightMode.value = false
  editMode.value = false; addTextMode.value = false; inlineItem.value = null; closeObjPanels(); ensureNumPreviewFonts()
  await nextTick(); frFindInput.value?.focus(); frFindInput.value?.select()
}
// Gộp đoạn text cùng dòng như renderPage, để tìm được cả cụm chữ bị PDF tách thành nhiều đoạn.
const frLinesOfPage = (page:any, content:any, viewportHeight:number) => {
  const raw = content.items.filter((i:any)=>i.str.trim()).map((i:any)=>{
    const tr = i.transform; const pdfSize = Math.hypot(tr[2],tr[3])
    let realName = ''
    try { const co:any = page.commonObjs; if (co?.has?.(i.fontName)) { const fo = co.get(i.fontName); realName = fo?.name || fo?.fallbackName || '' } } catch {}
    const fontName = (realName || content.styles?.[i.fontName]?.fontFamily || i.fontName || '') as string
    return { text:i.str, pdfX:tr[4], pdfY:tr[5], pdfW:i.width, pdfSize, fontName }
  }).sort((a:any,b:any)=> (Math.abs(b.pdfY-a.pdfY) > Math.max(2, Math.max(a.pdfSize,b.pdfSize)*0.3) ? b.pdfY-a.pdfY : a.pdfX-b.pdfX))
  const grouped: any[] = []
  for (const it of raw) {
    const line = grouped[grouped.length-1]; const prev = line?.runs[line.runs.length-1]
    const gap = prev ? it.pdfX - (prev.pdfX + prev.pdfW) : 0
    if (line && Math.abs(it.pdfY - line.pdfY) <= Math.max(2, Math.max(it.pdfSize, line.pdfSize)*0.3) && gap >= -it.pdfSize && gap <= Math.max(it.pdfSize, line.pdfSize)*3) line.runs.push(it)
    else grouped.push({ runs:[it], pdfY:it.pdfY, pdfSize:it.pdfSize })
  }
  return grouped.map((line:any)=>{
    let text = ''
    line.runs.forEach((r:any,i:number)=>{
      if (i>0) { const p=line.runs[i-1]; const gap=r.pdfX-(p.pdfX+p.pdfW)
        if (gap > r.pdfSize*0.22 && !/\s$/.test(text) && !/^\s/.test(r.text)) text += ' ' }
      text += r.text
    })
    text = text.normalize('NFC')
    const main = [...line.runs].sort((a:any,b:any)=>b.text.length-a.text.length)[0]
    const pdfX = Math.min(...line.runs.map((r:any)=>r.pdfX))
    const pdfW = Math.max(...line.runs.map((r:any)=>r.pdfX+r.pdfW)) - pdfX
    const size = main.pdfSize * 1.4; const f = (main.fontName||'').toLowerCase()
    return { text, runs:line.runs, pdfX, pdfY:main.pdfY, pdfW, pdfSize:main.pdfSize, fontName:main.fontName,
      x:pdfX*1.4, y:viewportHeight - main.pdfY*1.4 - size, w:Math.max(pdfW*1.4,20), h:size*1.25, size,
      bold:/bold|black|heavy|semibold|demi|extrabold/.test(f), italic:/italic|oblique|boldit|[^a-z]it$/.test(f),
      underline:/underline/.test(f), color:[0,0,0], added:false }
  })
}
// styled=true: vẽ trang ra canvas phụ để lấy màu chữ + gạch chân gốc trước khi thay.
const frExtractPage = async (pageNo:number, styled:boolean) => {
  const page = await pdfDoc.getPage(pageNo)
  const viewport = page.getViewport({ scale: 1.4 })
  let canvas: HTMLCanvasElement | null = null
  if (styled) {
    canvas = document.createElement('canvas'); canvas.width = viewport.width; canvas.height = viewport.height
    await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise
  }
  const lines = frLinesOfPage(page, await page.getTextContent(), viewport.height)
  if (styled && canvas) {
    const ctx = canvas.getContext('2d')!
    const sampleColor = (x:number,y:number,w:number,h:number) => {
      try {
        const img = ctx.getImageData(Math.max(0,Math.floor(x)), Math.max(0,Math.floor(y)), Math.max(1,Math.min(canvas!.width-Math.floor(x),Math.ceil(w))), Math.max(1,Math.min(canvas!.height-Math.floor(y),Math.ceil(h))))
        const buckets = new Map<string,{n:number,r:number,g:number,b:number}>()
        for (let p=0;p<img.data.length;p+=8) {
          const r=img.data[p], g=img.data[p+1], b=img.data[p+2]
          const lum = 0.299*r+0.587*g+0.114*b, sat = Math.max(r,g,b)-Math.min(r,g,b)
          if (lum > 205 && sat < 60) continue
          const k = `${r>>5},${g>>5},${b>>5}`; const cur = buckets.get(k) || {n:0,r:0,g:0,b:0}
          cur.n++; cur.r+=r; cur.g+=g; cur.b+=b; buckets.set(k,cur)
        }
        const best = [...buckets.values()].sort((a,b)=>b.n-a.n)[0]
        return best ? [best.r/best.n/255, best.g/best.n/255, best.b/best.n/255] : [0,0,0]
      } catch { return [0,0,0] }
    }
    const hasUnderline = (x:number, baselineY:number, w:number, size:number) => {
      try {
        const y0 = Math.floor(baselineY + size*0.06), y1 = Math.ceil(baselineY + size*0.3)
        const img = ctx.getImageData(Math.max(0,Math.floor(x)), Math.max(0,y0), Math.max(1,Math.min(canvas!.width-Math.floor(x),Math.ceil(w))), Math.max(1,y1-y0))
        for (let row=0; row<img.height; row++) { let dark=0
          for (let col=0; col<img.width; col++) { const p=(row*img.width+col)*4
            if (0.299*img.data[p]+0.587*img.data[p+1]+0.114*img.data[p+2] < 205) dark++ }
          if (dark > img.width*0.45) return true }
      } catch {}
      return false
    }
    for (const line of lines) {
      line.color = sampleColor(line.x, line.y, line.pdfW*1.4, line.size*1.25)
      if (!line.underline) line.underline = hasUnderline(line.x, line.y+line.size, line.pdfW*1.4, line.size)
    }
  }
  return lines
}
const frKey = () => frFind.value.normalize('NFC') + '|' + (frCase.value ? '1' : '0')
// Tìm mọi chỗ trong toàn bộ tài liệu (không chồng lấp), đếm số chỗ thật.
const frCollect = async () => {
  const q = frFind.value.normalize('NFC')
  const matches:any[] = []
  if (pdfDoc && q) {
    const needle = frCase.value ? q : q.toLowerCase()
    for (let n=1;n<=pdfDoc.numPages;n++) {
      const lines = await frExtractPage(n, false)
      lines.forEach((line:any,lineIdx:number)=>{
        const hay = frCase.value ? line.text : line.text.toLowerCase()
        let pos = 0
        while (true) {
          const at = hay.indexOf(needle, pos); if (at < 0) break
          matches.push({ page:n, line, lineIdx, start:at, end:at+q.length })
          pos = at + Math.max(1, q.length)
        }
      })
    }
  }
  frMatches.value = matches; frSearchedKey = frKey()
  return matches
}
const frGoToMatch = async (idx:number) => {
  const len = frMatches.value.length; if (!len) { frIndex.value = -1; return }
  frIndex.value = ((idx % len) + len) % len
  const m = frMatches.value[frIndex.value]
  if (current.value !== m.page) { current.value = m.page; selectOnly(m.page); await renderPage() }
  await nextTick()
  document.querySelector('.fr-current')?.scrollIntoView({ block:'center', inline:'center', behavior:'smooth' })
}
const frFindNext = async () => {
  if (frBusy.value || !frFind.value || !pdfDoc) return
  frBusy.value = true
  try {
    if (frKey() !== frSearchedKey) {
      const matches = await frCollect()
      if (!matches.length) { frIndex.value = -1; frStatus.value = `Không thấy “${frFind.value}” trong tài liệu ạ.`; return }
      const first = matches.findIndex((m:any)=>m.page >= current.value)
      await frGoToMatch(first >= 0 ? first : 0)
    } else if (!frMatches.value.length) {
      frStatus.value = `Không thấy “${frFind.value}” trong tài liệu ạ.`; return
    } else {
      await frGoToMatch(frIndex.value + 1) // bấm Tìm nữa: tới chỗ tiếp theo, hết thì quay vòng
    }
    frStatus.value = `Tìm thấy ${frMatches.value.length} chỗ ạ. Bấm Tìm nữa để tới chỗ tiếp theo.`
  } catch { frStatus.value = 'Chưa tìm được ạ — bạn thử lại nhé.' }
  finally { frBusy.value = false }
}
// Thay thật các chỗ đã chọn: vẽ lại cả dòng chứa chỗ thay, giữ font/cỡ/màu/đậm/nghiêng/gạch chân gốc.
// Ghi trong 1 bước duy nhất nên Hoàn tác khôi phục cả lượt thay; không toast, kết quả hiện trong hộp.
const frApplyReplacements = async (targets:any[]) => {
  const byPage = new Map<number, Map<number, any[]>>()
  for (const m of targets) {
    if (!byPage.has(m.page)) byPage.set(m.page, new Map())
    const byLine = byPage.get(m.page)!
    if (!byLine.has(m.lineIdx)) byLine.set(m.lineIdx, [])
    byLine.get(m.lineIdx)!.push(m)
  }
  const jobs:any[] = []; let applied = 0
  for (const [pageNo, byLine] of byPage) {
    const styled = await frExtractPage(pageNo, true) // lấy font thật + màu + gạch chân của trang này
    for (const [lineIdx, ms] of byLine) {
      const line = styled[lineIdx]; if (!line) continue
      let text = line.text
      for (const m of [...ms].sort((a:any,b:any)=>b.start-a.start))
        text = text.slice(0, m.start) + frReplace.value + text.slice(m.end)
      jobs.push({ pageNo, line, newText:text }); applied += ms.length
    }
  }
  if (!jobs.length || !bytes) return 0
  history.push(bytes.slice()); if (history.length > 20) history.shift(); historyCount.value = history.length
  try {
    const w = await libs(); const doc = await w.PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true })
    for (const job of jobs) {
      const page = doc.getPages()[job.pageNo-1]; if (!page) continue
      await redrawSeg(doc, w, page, job.line, job.line.pdfX, job.line.pdfX+job.line.pdfW, job.newText,
        { color:job.line.color || [0,0,0], bold:!!job.line.bold, underline:!!job.line.underline })
    }
    await saveBytes(doc)
  } catch (e) {
    history.pop(); historyCount.value = history.length
    throw e
  }
  return applied
}
const frReplaceThis = async () => {
  if (frBusy.value || !frFind.value || !pdfDoc) return
  frBusy.value = true
  try {
    if (frKey() !== frSearchedKey || frIndex.value < 0 || !frMatches.value.length) {
      const matches = await frCollect()
      if (!matches.length) { frIndex.value = -1; frStatus.value = `Không thấy “${frFind.value}” để thay ạ.`; return }
      const first = matches.findIndex((m:any)=>m.page >= current.value)
      frIndex.value = first >= 0 ? first : 0
    }
    const oldIndex = frIndex.value
    const n = await frApplyReplacements([frMatches.value[oldIndex]])
    if (!n) { frStatus.value = 'Chưa thay được chỗ này ạ — bạn bấm Tìm rồi thử lại nhé.'; return }
    const rest = await frCollect()
    if (rest.length) {
      await frGoToMatch(Math.min(oldIndex, rest.length-1))
      frStatus.value = `Đã thay 1 chỗ. Còn ${rest.length} chỗ ạ.`
    } else {
      frIndex.value = -1
      frStatus.value = 'Đã thay 1 chỗ. Không còn chỗ nào nữa ạ.'
    }
  } catch { frStatus.value = 'Chưa thay được ạ — không tải được font hoặc file có vấn đề, bạn thử lại nhé.' }
  finally { frBusy.value = false }
}
const frReplaceAll = async () => {
  if (frBusy.value || !frFind.value || !pdfDoc) return
  frBusy.value = true
  try {
    const targets = await frCollect() // tìm lại tươi trước khi thay, tránh chỗ cũ đã lệch
    if (!targets.length) { frIndex.value = -1; frStatus.value = `Không thấy “${frFind.value}” để thay ạ.`; return }
    const n = await frApplyReplacements(targets)
    if (!n) { frStatus.value = 'Chưa thay được ạ — bạn bấm Tìm rồi thử lại nhé.'; return }
    const rest = await frCollect()
    if (rest.length) { // nội dung thay thế vẫn chứa chữ cần tìm
      await frGoToMatch(0)
      frStatus.value = `Đã thay tất cả ${n} chỗ. Nội dung thay thế vẫn còn ${rest.length} chỗ chứa chữ cần tìm ạ.`
    } else {
      frIndex.value = -1
      frStatus.value = `Đã thay tất cả ${n} chỗ ạ. Bấm Hoàn tác để khôi phục.`
    }
  } catch { frStatus.value = 'Chưa thay được ạ — không tải được font hoặc file có vấn đề, bạn thử lại nhé.' }
  finally { frBusy.value = false }
}
const cropPage = () => edit(async(doc)=>{ const page=doc.getPages()[current.value-1]; const {width,height}=page.getSize(); page.setCropBox(28,28,width-56,height-56) })
const aiSummary = () => { aiPrompt.value='Tóm tắt tài liệu này'; askAi() }
// --- Điền form AcroForm ---
let formSavePending: Promise<any> | null = null
const toggleForm = async () => {
  if (formSavePending) await formSavePending
  formMode.value = !formMode.value
  if (!formMode.value) { formFields.value = []; return }
  drawMode.value = false; redactMode.value = false; highlightMode.value = false; editMode.value = false
  await loadFormFields()
  message.info(formFields.value.length ? `Trang này có ${formFields.value.length} ô form — điền trực tiếp, rời ô là lưu vào PDF` : 'Trang này không có ô form nào ạ')
}
const loadFormFields = async () => {
  formFields.value = []
  if (!pdfDoc) return
  const page = await pdfDoc.getPage(current.value)
  const vp = page.getViewport({ scale: 1.4 })
  const annots = await page.getAnnotations()
  const fields: any[] = []
  for (const a of annots) {
    if (a.subtype !== 'Widget' || a.readOnly) continue
    const [vx1, vy1, vx2, vy2] = vp.convertToViewportRectangle(a.rect)
    const style = { left: Math.min(vx1,vx2) + 'px', top: Math.min(vy1,vy2) + 'px', width: Math.abs(vx2-vx1) + 'px', height: Math.abs(vy2-vy1) + 'px' }
    if (a.fieldType === 'Tx') fields.push({ id: a.id, name: a.fieldName, type: 'text', value: a.fieldValue || '', style })
    else if (a.fieldType === 'Btn' && a.checkBox) fields.push({ id: a.id, name: a.fieldName, type: 'checkbox', checked: !!a.fieldValue && a.fieldValue !== 'Off', style })
    else if (a.fieldType === 'Ch') fields.push({ id: a.id, name: a.fieldName, type: 'dropdown', value: Array.isArray(a.fieldValue) ? a.fieldValue[0] : a.fieldValue || '', options: (a.options || []).map((o:any) => o.displayValue || o.exportValue), style })
  }
  formFields.value = fields
}
const setFormField = async (f: any, value: any) => {
  formSavePending = edit(async (doc:any) => {
    const form = doc.getForm()
    if (f.type === 'text') form.getTextField(f.name).setText(String(value))
    else if (f.type === 'checkbox') { const cb = form.getCheckBox(f.name); value ? cb.check() : cb.uncheck() }
    else if (f.type === 'dropdown') form.getDropdown(f.name).select(String(value))
    // Font nhúng tiếng Việt vẽ lại ô form: giữ dấu, giá trị bền khi mở lại
    const ff = await embeddedChosenFont(doc, 'form-arimo', 'https://cdn.jsdelivr.net/gh/googlefonts/arimo@main/fonts/ttf/Arimo-Regular.ttf')
    form.updateFieldAppearances(ff)
  }, 'Đã điền ô form ' + f.name)
  await formSavePending; formSavePending = null
  if (formMode.value) await loadFormFields()
}
// --- Vẽ & ghi chú ---
const toggleDraw = () => {
  drawMode.value = !drawMode.value
  if (drawMode.value) { formMode.value = false; redactMode.value = false; highlightMode.value = false; editMode.value = false; addTextMode.value = false }
  message.info(drawMode.value ? 'Kéo trên trang để vẽ, chọn công cụ ở panel phải' : 'Đã tắt vẽ/ghi chú')
}
const startDrawSweep = (e: MouseEvent) => {
  const target = e.target as HTMLElement
  if (target.closest('.inline-edit,.stamp-preview,.num-preview,.obj-preview,.placed-obj,.obj-menu,.form-field,.form-check')) return
  e.preventDefault(); e.stopPropagation()
  const canvas = canvasRef.value!
  const toPdf = (ev: MouseEvent) => { const r = canvas.getBoundingClientRect()
    const cx = (ev.clientX - r.left) * canvas.width / Math.max(1, r.width)
    const cy = (ev.clientY - r.top) * canvas.height / Math.max(1, r.height)
    return { x: cx / 1.4, y: (canvas.height - cy) / 1.4, cx, cy } }
  const start = toPdf(e); const points = [{ x: start.x, y: start.y }]
  const ctx = canvas.getContext('2d')!
  const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const move = (ev: MouseEvent) => { const p = toPdf(ev); points.push({ x: p.x, y: p.y })
    ctx.putImageData(snapshot, 0, 0); ctx.strokeStyle = drawColor.value; ctx.lineWidth = drawWidth.value * 1.4; ctx.lineCap = 'round'
    ctx.beginPath()
    if (drawTool.value === 'pen') { points.forEach((pt, i) => { const px = pt.x * 1.4, py = canvas.height - pt.y * 1.4; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py) }) }
    else if (drawTool.value === 'rect') ctx.rect(start.cx, start.cy, p.cx - start.cx, p.cy - start.cy)
    else if (drawTool.value === 'ellipse') ctx.ellipse((start.cx + p.cx) / 2, (start.cy + p.cy) / 2, Math.abs(p.cx - start.cx) / 2, Math.abs(p.cy - start.cy) / 2, 0, 0, Math.PI * 2)
    else { ctx.moveTo(start.cx, start.cy); ctx.lineTo(p.cx, p.cy) }
    ctx.stroke() }
  const up = async (ev: MouseEvent) => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up)
    const end = toPdf(ev); const [r, g, b] = hexRgb(drawColor.value)
    suppressTextClickUntil = Date.now() + 800
    if (drawTool.value === 'note') {
      const text = noteText.value.trim(); if (!text) { message.info('Nhập nội dung comment ở panel phải trước ạ'); await renderPage(); return }
      await edit(async (doc:any, w:any) => { const page = doc.getPages()[current.value - 1]
        const annot = doc.context.obj({ Type: 'Annot', Subtype: 'Text', Rect: [end.x, end.y, end.x + 20, end.y + 20], Contents: w.PDFLib.PDFString.of(text), Open: true, C: [1, 0.85, 0] })
        const ref = doc.context.register(annot); const existing = page.node.Annots()
        if (existing) existing.push(ref); else page.node.set(w.PDFLib.PDFName.of('Annots'), doc.context.obj([ref])) }, 'Đã thêm comment')
      return
    }
    if (Math.hypot(end.x - start.x, end.y - start.y) < 3 && drawTool.value !== 'pen') { await renderPage(); return }
    await edit(async (doc:any, w:any) => { const page = doc.getPages()[current.value - 1]
      const color = w.PDFLib.rgb(r, g, b); const thickness = drawWidth.value
      if (drawTool.value === 'pen') {
        for (let i = 1; i < points.length; i++) page.drawLine({ start: points[i-1], end: points[i], thickness, color })
      } else if (drawTool.value === 'rect') {
        page.drawRectangle({ x: Math.min(start.x, end.x), y: Math.min(start.y, end.y), width: Math.abs(end.x - start.x), height: Math.abs(end.y - start.y), borderColor: color, borderWidth: thickness })
      } else if (drawTool.value === 'ellipse') {
        page.drawEllipse({ x: (start.x + end.x) / 2, y: (start.y + end.y) / 2, xScale: Math.abs(end.x - start.x) / 2, yScale: Math.abs(end.y - start.y) / 2, borderColor: color, borderWidth: thickness })
      } else {
        page.drawLine({ start: { x: start.x, y: start.y }, end: { x: end.x, y: end.y }, thickness, color })
        const ang = Math.atan2(end.y - start.y, end.x - start.x); const len = 12
        for (const da of [2.6, -2.6]) page.drawLine({ start: { x: end.x, y: end.y }, end: { x: end.x + len * Math.cos(ang + da), y: end.y + len * Math.sin(ang + da) }, thickness, color })
      } }, 'Đã vẽ lên trang ' + current.value)
  }
  document.addEventListener('mousemove', move); document.addEventListener('mouseup', up)
}
// --- Mục lục ---
const toggleOutline = async () => {
  outlineOpen.value = !outlineOpen.value
  if (!outlineOpen.value || !pdfDoc) return
  const outline = await pdfDoc.getOutline()
  const items: any[] = []
  const walk = async (nodes: any[], level: number) => {
    for (const n of nodes || []) {
      let page = 0
      try { const dest = typeof n.dest === 'string' ? await pdfDoc.getDestination(n.dest) : n.dest
        if (dest?.[0]) page = (await pdfDoc.getPageIndex(dest[0])) + 1 } catch {}
      items.push({ title: n.title, level, page })
      if (n.items?.length) await walk(n.items, level + 1)
    }
  }
  await walk(outline || [], 0)
  outlineItems.value = items
}
const goOutline = (o: any) => { if (o.page) { current.value = o.page; selectOnly(o.page); renderPage(); if (formMode.value) loadFormFields() } }

// --- OCR tiếng Việt trang đang xem ---
const ocrPage = async () => {
  if (!canvasRef.value || ocrBusy.value) return
  ocrBusy.value = true; message.info('Đang OCR tiếng Việt trang ' + current.value + ', lần đầu tải bộ nhận diện hơi lâu…')
  try {
    await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js')
    const Tesseract = (window as any).Tesseract
    const { data } = await Tesseract.recognize(canvasRef.value, 'vie+eng')
    const text = (data?.text || '').trim()
    aiResult.value = text || 'Không nhận diện được chữ ở trang này ạ.'
    if (text) downloadBytes(new TextEncoder().encode(text), 'ocr-trang-' + current.value + '.txt')
    message.success('OCR xong trang ' + current.value)
  } catch { message.info('OCR chưa chạy được — kiểm tra mạng rồi thử lại ạ') } finally { ocrBusy.value = false }
}
// --- Bảo mật & thông tin file ---
const applyMeta = async () => {
  await edit(async (doc:any) => { doc.setTitle(metaTitle.value); doc.setAuthor(metaAuthor.value); doc.setProducer('Office Tiếng Việt'); doc.setCreator('Office Tiếng Việt') }, 'Đã lưu thông tin file')
}
const downloadWithPassword = async () => {
  if (!bytes || !exportPw.value) return
  try {
    await loadScript('https://cdn.jsdelivr.net/npm/@cantoo/pdf-lib@2.11.1/dist/pdf-lib.min.js')
    const Lib = (window as any).PDFLib
    const doc = await Lib.PDFDocument.load(bytes, { ignoreEncryption: true })
    const out = await doc.save({ userPassword: exportPw.value, ownerPassword: exportPw.value })
    downloadBytes(out, (fileName.value || 'tai-lieu.pdf').replace(/\.pdf$/i, '') + '-mat-khau.pdf')
    message.success('Đã tải PDF có mật khẩu')
  } catch { message.info('Chưa đặt được mật khẩu ạ — thử lại nhé') }
}
// --- So sánh 2 PDF theo dòng chữ ---
const comparePdf = async (e: Event) => {
  const input = e.target as HTMLInputElement; const f = input.files?.[0]; input.value = ''
  if (!f || !pdfDoc) return
  message.info('Đang so sánh với ' + f.name + '…')
  try {
    const w = await libs()
    const other = await w.pdfjsLib.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise
    const linesOf = async (doc:any) => { const lines: string[] = []
      for (let n = 1; n <= doc.numPages; n++) { const page = await doc.getPage(n); const c = await page.getTextContent()
        lines.push(...c.items.map((i:any) => i.str.trim()).filter(Boolean)) } return lines }
    const a = await linesOf(pdfDoc); const b = await linesOf(other)
    const setB = new Map<string, number>(); b.forEach(l => setB.set(l, (setB.get(l) || 0) + 1))
    const onlyA: string[] = []
    for (const l of a) { const n = setB.get(l) || 0; if (n) setB.set(l, n - 1); else onlyA.push(l) }
    const onlyB: string[] = []; setB.forEach((n, l) => { for (let i = 0; i < n; i++) onlyB.push(l) })
    aiResult.value = (!onlyA.length && !onlyB.length)
      ? 'Hai file giống nhau về nội dung chữ.'
      : `Khác nhau: ${onlyA.length} đoạn chỉ có ở file đang mở, ${onlyB.length} đoạn chỉ có ở ${f.name}.\n\n— Chỉ ở file đang mở:\n` + onlyA.slice(0, 40).join('\n') + '\n\n— Chỉ ở file kia:\n' + onlyB.slice(0, 40).join('\n')
    message.success('So sánh xong')
  } catch { message.info('Không so sánh được — file kia có mật khẩu hoặc hỏng ạ') }
}

// Che nhạy cảm trực tiếp trên trang: không hộp thoại nhập chữ.
// Bấm nút -> kéo khoanh vùng cần che (hộp đen), hoặc bấm vào dòng chữ để che cả dòng.
const redactText = () => {
  if (!bytes) { message.info('Bạn mở file PDF trước ạ'); return }
  redactMode.value = !redactMode.value
  if (redactMode.value) { highlightMode.value = false; linkOpen.value = false; frOpen.value = false; addTextMode.value = false; editMode.value = false; inlineItem.value = null; closeObjPanels() }
  message.info(redactMode.value ? 'Kéo chuột khoanh vùng cần che ngay trên trang, hoặc bấm vào dòng chữ để che cả dòng. Bấm lại nút Che nhạy cảm để tắt.' : 'Đã tắt che nhạy cảm')
}
// Chụp vùng trang đang hiển thị rồi làm vỡ hạt / mờ nhòe như che mặt trong phim,
// xuất PNG để dán đè lên đúng vùng đó trong PDF.
const redactEffectPng = (x:number, y:number, w:number, h:number): Promise<Uint8Array> => new Promise((resolve, reject) => {
  const canvas = canvasRef.value!
  const out = document.createElement('canvas'); out.width = Math.max(2, Math.round(w)); out.height = Math.max(2, Math.round(h))
  const ctx = out.getContext('2d')!
  const strength = redactStrength.value / 100
  if (redactStyle.value === 'pixel') {
    const cell = Math.max(4, Math.round(4 + strength * 26))
    const small = document.createElement('canvas')
    small.width = Math.max(1, Math.round(w / cell)); small.height = Math.max(1, Math.round(h / cell))
    small.getContext('2d')!.drawImage(canvas, x, y, w, h, 0, 0, small.width, small.height)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(small, 0, 0, small.width, small.height, 0, 0, out.width, out.height)
  } else {
    ctx.filter = `blur(${Math.max(2, Math.round(2 + strength * 14))}px)`
    ctx.drawImage(canvas, x, y, w, h, -8, -8, out.width + 16, out.height + 16)
  }
  out.toBlob(async (blob) => { if (!blob) { reject(new Error('Không tạo được ảnh che')); return } resolve(new Uint8Array(await blob.arrayBuffer())) }, 'image/png')
})
const applyRedactRect = async (x:number, y:number, w:number, h:number) => {
  // Tọa độ canvas (scale 1.4) -> điểm PDF, gốc dưới-trái.
  const canvas = canvasRef.value!
  const pdfX = x / 1.4, pdfW = w / 1.4, pdfH = h / 1.4
  const pdfY = (canvas.height - y - h) / 1.4
  const opacity = redactOpacity.value / 100
  if (redactStyle.value === 'solid') {
    const [r, g, b] = hexRgb(redactColor.value)
    await edit((doc:any, lib:any) => {
      const page = doc.getPage(current.value - 1)
      page.drawRectangle({ x: pdfX, y: pdfY, width: pdfW, height: pdfH, color: lib.PDFLib.rgb(r, g, b), opacity })
    }, 'Đã che vùng nhạy cảm')
    return
  }
  const png = await redactEffectPng(x, y, w, h)
  await edit(async (doc:any) => {
    const img = await doc.embedPng(png)
    const page = doc.getPage(current.value - 1)
    page.drawImage(img, { x: pdfX, y: pdfY, width: pdfW, height: pdfH, opacity })
  }, redactStyle.value === 'pixel' ? 'Đã che vỡ hạt vùng nhạy cảm' : 'Đã làm mờ vùng nhạy cảm')
}
const startRedactSweep = (e: MouseEvent) => {
  const target = e.target as HTMLElement
  if (target.closest('.inline-edit,.stamp-preview,.num-preview,.obj-preview,.placed-obj,.obj-menu')) return
  e.preventDefault(); e.stopPropagation()
  const canvas = canvasRef.value!
  const toCanvas = (ev: MouseEvent) => { const r = canvas.getBoundingClientRect()
    return { x:(ev.clientX-r.left)*canvas.width/Math.max(1,r.width), y:(ev.clientY-r.top)*canvas.height/Math.max(1,r.height) } }
  const dispScale = () => { const r = canvas.getBoundingClientRect(); return r.width/Math.max(1,canvas.width) }
  const start = toCanvas(e); let moved = false
  const move = (ev: MouseEvent) => { const p = toCanvas(ev)
    if (Math.hypot(p.x-start.x, p.y-start.y) > 3) moved = true
    if (moved) { const ds = dispScale()
      redactSelect.value = { x:Math.min(start.x,p.x)*ds, y:Math.min(start.y,p.y)*ds, w:Math.abs(p.x-start.x)*ds, h:Math.abs(p.y-start.y)*ds } } }
  const up = async (ev: MouseEvent) => { document.removeEventListener('mousemove',move); document.removeEventListener('mouseup',up)
    redactSelect.value = null
    const end = toCanvas(ev)
    if (!moved && Math.hypot(end.x-start.x, end.y-start.y) > 3) moved = true
    suppressTextClickUntil = Date.now() + 800
    if (moved) {
      const x = Math.min(start.x,end.x), y = Math.min(start.y,end.y)
      const w = Math.abs(end.x-start.x), h = Math.abs(end.y-start.y)
      if (w >= 4 && h >= 4) await applyRedactRect(x, y, w, h)
      return
    }
    // Bấm thường: che cả dòng chữ dưới con trỏ.
    const t = textItems.value.find((it:any) => end.x >= it.x && end.x <= it.x + it.w && end.y >= it.y && end.y <= it.y + it.h)
    if (t) await applyRedactRect(t.x - 2, t.y - 2, t.w + 4, t.h + 4)
    else message.info('Kéo chuột khoanh vùng cần che, hoặc bấm đúng vào dòng chữ ạ')
  }
  document.addEventListener('mousemove',move); document.addEventListener('mouseup',up)
}
// --- Word (.docx) → PDF: đọc OOXML bằng JSZip, vẽ bằng pdf-lib + font Roboto nhúng (giữ dấu tiếng Việt) ---
const FONT_URLS = {
  regular: 'https://cdn.jsdelivr.net/gh/googlefonts/roboto@main/src/hinted/Roboto-Regular.ttf',
  bold: 'https://cdn.jsdelivr.net/gh/googlefonts/roboto@main/src/hinted/Roboto-Bold.ttf',
  italic: 'https://cdn.jsdelivr.net/gh/googlefonts/roboto@main/src/hinted/Roboto-Italic.ttf',
  boldItalic: 'https://cdn.jsdelivr.net/gh/googlefonts/roboto@main/src/hinted/Roboto-BoldItalic.ttf',
}
const fontCache: Record<string, ArrayBuffer> = {}
const embeddedFonts = async (doc: any) => {
  const w = window as any
  await loadScript('https://cdn.jsdelivr.net/npm/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js')
  if (!w.fontkit) throw new Error('không tải được bộ nhúng font')
  doc.registerFontkit(w.fontkit)
  const out: Record<string, any> = {}
  for (const [k, url] of Object.entries(FONT_URLS)) {
    if (!fontCache[k]) {
      const res = await fetch(url)
      if (!res.ok) throw new Error('không tải được font tiếng Việt từ CDN')
      fontCache[k] = await res.arrayBuffer()
    }
    out[k] = await doc.embedFont(fontCache[k], { subset: true })
  }
  return out
}
// Nhúng đúng font đã chọn (bản nguồn mở tương đương, xem NUM_FONTS): Đánh số dùng bản thường, Đóng dấu bản đậm.
const embeddedChosenFont = async (doc: any, key: string, url: string) => {
  const w = window as any
  await loadScript('https://cdn.jsdelivr.net/npm/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js')
  if (!w.fontkit) throw new Error('không tải được bộ nhúng font')
  doc.registerFontkit(w.fontkit)
  if (!fontCache[key]) {
    const res = await fetch(url)
    if (!res.ok) throw new Error('không tải được font từ CDN')
    fontCache[key] = await res.arrayBuffer()
  }
  return doc.embedFont(fontCache[key], { subset: true })
}
const embeddedNumFont = (doc: any) => embeddedChosenFont(doc, 'num-' + numFont.value, NUM_FONTS[numFont.value].url)
const embeddedStampFont = (doc: any) => embeddedChosenFont(doc, 'stamp-' + stampFont.value, NUM_FONTS[stampFont.value].boldUrl)
const imageToPngBytes = async (blob: Blob): Promise<Uint8Array> => {
  const bmp = await createImageBitmap(blob)
  const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height
  c.getContext('2d')!.drawImage(bmp, 0, 0)
  const b = await new Promise<Blob | null>(r => c.toBlob(r, 'image/png'))
  if (!b) throw new Error('không chuyển được ảnh')
  return new Uint8Array(await b.arrayBuffer())
}
const wordToPdf = async (e: Event) => {
  const input = e.target as HTMLInputElement; const file = input.files?.[0]; input.value = ''
  if (!file) return
  if (/\.doc$/i.test(file.name)) { message.info('File .doc cũ chưa hỗ trợ ạ. Bạn lưu lại thành .docx rồi chuyển nhé.'); return }
  wordBusy.value = true; status.value = `Đang chuyển ${file.name} sang PDF…`
  try {
    const buf = await file.arrayBuffer(); const head = new Uint8Array(buf.slice(0, 4))
    if (head[0] === 0xd0 && head[1] === 0xcf) throw new Error('file .doc cũ hoặc DOCX có mật khẩu chưa hỗ trợ')
    const { default: JSZip } = await import('jszip')
    let zip: any
    try { zip = await JSZip.loadAsync(buf) } catch { throw new Error('không đọc được file — DOCX có mật khẩu hoặc file hỏng chưa hỗ trợ') }
    if (zip.file('EncryptionInfo')) throw new Error('DOCX có mật khẩu chưa hỗ trợ')
    const docFile = zip.file('word/document.xml')
    if (!docFile) throw new Error('không thấy word/document.xml — file không phải DOCX chuẩn')
    const xml = new DOMParser().parseFromString(await docFile.async('string'), 'application/xml')
    if (xml.querySelector('parsererror')) throw new Error('XML trong DOCX bị lỗi')
    const rels = new Map<string, string>()
    const relFile = zip.file('word/_rels/document.xml.rels')
    if (relFile) {
      const relXml = new DOMParser().parseFromString(await relFile.async('string'), 'application/xml')
      Array.from(relXml.getElementsByTagName('*')).filter((n: any) => n.localName === 'Relationship')
        .forEach((n: any) => { const id = n.getAttribute('Id'), t = n.getAttribute('Target'); if (id && t) rels.set(id, t) })
    }
    const child = (n: Element, name: string) => Array.from(n.children).find(c => c.localName === name)
    const attr = (n: Element, name: string) => n.getAttribute('w:' + name) || n.getAttribute(name) || ''
    const desc = (n: Element, name: string) => Array.from(n.getElementsByTagName('*')).filter(c => c.localName === name)

    // Khổ trang + lề từ sectPr (twips → pt)
    let pageW = 595, pageH = 842, mT = 56, mB = 56, mL = 64, mR = 56
    const sect = desc(xml.documentElement, 'sectPr').pop()
    if (sect) {
      const pgSz = child(sect, 'pgSz'), pgMar = child(sect, 'pgMar')
      if (pgSz) { pageW = Number(attr(pgSz, 'w')) / 20 || pageW; pageH = Number(attr(pgSz, 'h')) / 20 || pageH }
      if (pgMar) { mT = Number(attr(pgMar, 'top')) / 20 || mT; mB = Number(attr(pgMar, 'bottom')) / 20 || mB; mL = Number(attr(pgMar, 'left')) / 20 || mL; mR = Number(attr(pgMar, 'right')) / 20 || mR }
    }
    const contentW = pageW - mL - mR

    const w = await libs(); const doc = await w.PDFLib.PDFDocument.create()
    let fonts: any
    try { fonts = await embeddedFonts(doc) }
    catch { throw new Error('không tải được font tiếng Việt từ CDN nên chưa xuất PDF để tránh mất dấu — chủ kiểm tra mạng rồi thử lại') }
    const fontOf = (r: any) => r.b && r.i ? fonts.boldItalic : r.b ? fonts.bold : r.i ? fonts.italic : fonts.regular
    const rgbOf = (hex: string) => {
      const m = /^([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return w.PDFLib.rgb(0, 0, 0)
      const n = parseInt(m[1], 16); return w.PDFLib.rgb((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255)
    }
    let page = doc.addPage([pageW, pageH]); let y = pageH - mT
    const newPage = () => { page = doc.addPage([pageW, pageH]); y = pageH - mT }
    const ensure = (h: number) => { if (y - h < mB) newPage() }

    const parseRun = (r: Element, baseSize: number, baseBold: boolean) => {
      const rPr = child(r, 'rPr')
      const has = (name: string) => !!rPr && !!child(rPr, name) && attr(child(rPr, name)!, 'val') !== 'false' && attr(child(rPr, name)!, 'val') !== '0'
      const sz = rPr && child(rPr, 'sz') ? Number(attr(child(rPr, 'sz')!, 'val')) / 2 : 0
      const color = rPr && child(rPr, 'color') ? attr(child(rPr, 'color')!, 'val') : ''
      return { b: baseBold || has('b'), i: has('i'), u: has('u'), size: sz || baseSize, color: color === 'auto' ? '' : color }
    }
    // Đoạn văn → các khối chữ/ảnh theo thứ tự
    const paraBlocks = async (p: Element): Promise<any[]> => {
      const pPr = child(p, 'pPr')
      const styleId = pPr && child(pPr, 'pStyle') ? attr(child(pPr, 'pStyle')!, 'val') : ''
      const heading = /heading1|title/i.test(styleId) ? 1 : /heading2/i.test(styleId) ? 2 : /heading3/i.test(styleId) ? 3 : 0
      const baseSize = heading === 1 ? 22 : heading === 2 ? 18 : heading === 3 ? 15 : 12
      const jc = pPr && child(pPr, 'jc') ? attr(child(pPr, 'jc')!, 'val') : ''
      const align = jc === 'center' ? 'center' : jc === 'right' || jc === 'end' ? 'right' : jc === 'both' || jc === 'justify' ? 'justify' : 'left'
      const isList = !!(pPr && child(pPr, 'numPr'))
      const spacing = pPr ? child(pPr, 'spacing') : undefined
      const spaceAfter = spacing ? Number(attr(spacing, 'after')) / 20 : NaN
      const blocks: any[] = []; let runs: any[] = isList ? [{ text: '• ', b: false, i: false, u: false, size: baseSize, color: '' }] : []
      const flush = () => { if (runs.length) blocks.push({ kind: 'p', runs, align, heading, indent: isList ? 14 : 0, spaceAfter: isNaN(spaceAfter) ? (heading ? 8 : 6) : spaceAfter }); runs = [] }
      const addRun = async (r: Element) => {
        const st = parseRun(r, baseSize, heading > 0)
        for (const node of Array.from(r.children)) {
          if (node.localName === 't' || node.localName === 'instrText') runs.push({ ...st, text: node.textContent || '' })
          else if (node.localName === 'tab') runs.push({ ...st, text: '    ' })
          else if (node.localName === 'br') { if (attr(node, 'type') === 'page') { flush(); blocks.push({ kind: 'pagebreak' }) } else runs.push({ ...st, text: '\n' }) }
          else if (node.localName === 'drawing' || node.localName === 'pict') {
            const blip = desc(node, 'blip')[0]; const embed = blip?.getAttribute('r:embed') || blip?.getAttribute('embed') || ''
            let target = (rels.get(embed) || '').replace(/^\//, '')
            const path = target.startsWith('word/') ? target : 'word/' + target.replace(/^\.\//, '')
            const mf = target ? (zip.file(path) || zip.file(decodeURIComponent(path))) : null
            if (mf) {
              const ext = (path.split('.').pop() || 'png').toLowerCase()
              const data = new Uint8Array(await mf.async('arraybuffer'))
              const extent = desc(node, 'extent')[0]
              const iw = Number(extent?.getAttribute('cx') || 0) / 12700, ih = Number(extent?.getAttribute('cy') || 0) / 12700
              flush(); blocks.push({ kind: 'img', data, ext, w: iw, h: ih })
            }
          }
        }
      }
      for (const node of Array.from(p.children)) {
        if (node.localName === 'r') await addRun(node)
        else if (node.localName === 'hyperlink') for (const r of Array.from(node.children).filter(c => c.localName === 'r')) await addRun(r)
      }
      flush()
      if (!blocks.length) blocks.push({ kind: 'p', runs: [], align, heading, indent: 0, spaceAfter: 6 })
      return blocks
    }
    const wrapRuns = (runs: any[], maxW: number) => {
      const lines: any[][] = []; let line: any[] = [], lineW = 0
      const pushWord = (tok: any) => {
        if (lineW + tok.w > maxW && line.length) { lines.push(line); line = []; lineW = 0; if (!tok.text.trim()) return }
        line.push(tok); lineW += tok.w
      }
      for (const r of runs) {
        const font = fontOf(r)
        const parts = String(r.text).split('\n')
        parts.forEach((part: string, pi: number) => {
          if (pi > 0) { lines.push(line); line = []; lineW = 0 }
          if (!part) return
          for (const word of part.split(/(\s+)/).filter(Boolean)) {
            let text = word
            while (font.widthOfTextAtSize(text, r.size) > maxW && text.length > 1) {
              let cut = text.length - 1
              while (cut > 1 && font.widthOfTextAtSize(text.slice(0, cut), r.size) > maxW) cut--
              pushWord({ ...r, text: text.slice(0, cut), w: font.widthOfTextAtSize(text.slice(0, cut), r.size) }); text = text.slice(cut)
            }
            pushWord({ ...r, text, w: font.widthOfTextAtSize(text, r.size) })
          }
        })
      }
      if (line.length || !lines.length) lines.push(line)
      return lines
    }
    const drawPara = (b: any, x0 = mL, maxW = contentW, dryRun = false) => {
      const avail = maxW - (b.indent || 0)
      const lines = wrapRuns(b.runs, avail)
      let used = 0
      lines.forEach((line: any[], li: number) => {
        const size = Math.max(10, ...line.map((t: any) => t.size), b.heading ? 16 : 12)
        const lh = size * 1.35; used += lh
        if (dryRun) return
        ensure(lh)
        const lineW = line.reduce((a: number, t: any) => a + t.w, 0)
        let x = x0 + (b.indent || 0)
        if (b.align === 'center') x += (avail - lineW) / 2
        else if (b.align === 'right') x += avail - lineW
        const gaps = line.filter((t: any) => t.text.trim()).length - 1
        const extra = b.align === 'justify' && li < lines.length - 1 && gaps > 0 ? (avail - lineW) / gaps : 0
        for (const t of line) {
          if (t.text.trim() || extra === 0) {
            page.drawText(t.text, { x, y: y - size, size: t.size, font: fontOf(t), color: rgbOf(t.color) })
            if (t.u) page.drawLine({ start: { x, y: y - size - 2 }, end: { x: x + t.w, y: y - size - 2 }, thickness: 0.7, color: rgbOf(t.color) })
          }
          x += t.w + (t.text.trim() ? extra : 0)
        }
        y -= lh
      })
      if (!dryRun) y -= b.spaceAfter ?? 6
      return used + (b.spaceAfter ?? 6)
    }
    const drawImage = async (b: any) => {
      let img: any
      try { img = b.ext === 'png' ? await doc.embedPng(b.data) : (b.ext === 'jpg' || b.ext === 'jpeg') ? await doc.embedJpg(b.data) : await doc.embedPng(await imageToPngBytes(new Blob([b.data as any]))) }
      catch { status.value = 'Có ảnh trong Word không đọc được, đã bỏ qua ảnh đó ạ.'; return }
      let iw = b.w || img.width * 0.75, ih = b.h || img.height * 0.75
      const scale = Math.min(1, contentW / iw, (pageH - mT - mB) / ih); iw *= scale; ih *= scale
      ensure(ih + 6)
      page.drawImage(img, { x: mL + (contentW - iw) / 2, y: y - ih, width: iw, height: ih })
      y -= ih + 8
    }
    const drawTable = async (tbl: Element) => {
      const grid = child(tbl, 'tblGrid')
      let cols = grid ? Array.from(grid.children).filter(c => c.localName === 'gridCol').map(c => Number(attr(c, 'w')) / 20) : []
      const rows = Array.from(tbl.children).filter(c => c.localName === 'tr')
      const nCol = Math.max(1, ...rows.map(tr => Array.from(tr.children).filter(c => c.localName === 'tc').length))
      if (cols.length !== nCol || cols.some(c => !c)) cols = Array(nCol).fill(contentW / nCol)
      const total = cols.reduce((a, b) => a + b, 0); cols = cols.map(c => c / total * contentW)
      for (const tr of rows) {
        const cells = Array.from(tr.children).filter(c => c.localName === 'tc')
        const cellBlocks: any[][] = []
        for (const tc of cells) {
          const bs: any[] = []
          for (const node of Array.from(tc.children)) {
            if (node.localName === 'p') bs.push(...await paraBlocks(node))
            else if (node.localName === 'tbl') for (const p of desc(node, 'p')) bs.push(...await paraBlocks(p))
          }
          cellBlocks.push(bs.length ? bs : [{ kind: 'p', runs: [], align: 'left', heading: 0, indent: 0, spaceAfter: 2 }])
        }
        const heights = cellBlocks.map((bs, i) => bs.reduce((a, b) => a + (b.kind === 'p' ? drawPara(b, 0, cols[i] - 10, true) : 0), 0))
        const rowH = Math.max(20, ...heights) + 8
        ensure(Math.min(rowH, pageH - mT - mB))
        const top = y; let x = mL
        cells.forEach((tc, i) => {
          const tcPr = child(tc, 'tcPr'); const shd = tcPr ? child(tcPr, 'shd') : undefined
          const fill = shd ? attr(shd, 'fill') : ''
          if (fill && fill !== 'auto') page.drawRectangle({ x, y: top - rowH, width: cols[i], height: rowH, color: rgbOf(fill) })
          page.drawRectangle({ x, y: top - rowH, width: cols[i], height: rowH, borderColor: w.PDFLib.rgb(0.6, 0.65, 0.72), borderWidth: 0.7 })
          const savedY = y; y = top - 4
          for (const b of cellBlocks[i]) if (b.kind === 'p') drawPara({ ...b, spaceAfter: 2 }, x + 5, cols[i] - 10)
          y = savedY; x += cols[i]
        })
        y = top - rowH
      }
      y -= 8
    }
    const body = desc(xml.documentElement, 'body')[0]
    if (!body) throw new Error('DOCX thiếu phần body')
    for (const node of Array.from(body.children)) {
      if (node.localName === 'p') for (const b of await paraBlocks(node)) {
        if (b.kind === 'p') drawPara(b); else if (b.kind === 'img') await drawImage(b); else if (b.kind === 'pagebreak') newPage()
      }
      else if (node.localName === 'tbl') await drawTable(node)
    }
    doc.setTitle(file.name.replace(/\.docx$/i, '')); doc.setAuthor('Office Tiếng Việt')
    ensureTabForNewFile()
    const outBytes = await doc.save({ useObjectStreams: false, updateFields: false })
    bytes = outBytes
    fileName.value = file.name.replace(/\.docx$/i, '') + '.pdf'; current.value = 1
    await refresh()
    status.value = `Đã chuyển ${file.name} → ${fileName.value} (${pageCount.value} trang)`
    downloadBytes(outBytes, fileName.value)
    message.success(status.value)
  } catch (err) {
    status.value = 'Chưa chuyển được Word sang PDF: ' + (err instanceof Error ? err.message : 'lỗi không rõ') + ' ạ.'
    message.info(status.value)
  } finally { wordBusy.value = false }
}
const download = () => { if (bytes) downloadBytes(bytes, fileName.value || 'tai-lieu.pdf') }
const askAi = async () => {
  if (!pdfDoc) { message.info('Bạn mở file PDF trước ạ'); return }
  if (!aiPrompt.value.trim()) { message.info('Nhập câu hỏi trước ạ'); return }
  aiBusy.value = true
  try {
    let text = ''
    for (let n = 1; n <= pdfDoc.numPages; n++) { const page = await pdfDoc.getPage(n); const c = await page.getTextContent(); text += c.items.map((i: any) => i.str).join(' ') + '\n' }
    aiResult.value = await askAiText(`Nội dung PDF:
${text.slice(0, 8000)}

Câu hỏi: ${aiPrompt.value || 'Tóm tắt tài liệu này'}`, { system: 'Trả lời tiếng Việt ngắn gọn dựa trên nội dung PDF, không markdown.' })
  } catch (e: any) { aiResult.value = e?.message || 'AI chưa trả lời được, bạn thử lại sau ạ.' }
  aiBusy.value = false
}

// Phím tắt: Ctrl/Cmd+Z hoàn tác, Ctrl/Cmd+S tải PDF, Ctrl/Cmd+F tìm kiếm.
// Đang gõ trong ô nhập thì để trình duyệt xử lý như thường.
const onPdfKeydown = (e: KeyboardEvent) => {
  const el = e.target as HTMLElement | null
  if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)) return
  if ((e.key === 'Delete' || e.key === 'Backspace') && selectedObjId.value) {
    const o = placedObjs.value.find((x:any) => x.id === selectedObjId.value)
    if (o) { e.preventDefault(); deletePlacedObj(o); return }
  }
  if (!(e.ctrlKey || e.metaKey) || e.altKey) return
  const k = e.key.toLowerCase()
  if (k === 'z' && !e.shiftKey) { e.preventDefault(); undoPdf() }
  else if (k === 's') { e.preventDefault(); if (pageCount.value) download() }
  else if (k === 'f') { e.preventDefault(); if (pageCount.value) findText() }
}
onMounted(() => document.addEventListener('keydown', onPdfKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onPdfKeydown))
</script>

<style lang="scss" scoped>
.pdf-app{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;background:#eef1f6}
.pdf-bar{display:flex;align-items:center;gap:14px;height:40px;padding:0 12px;background:#fff;border-bottom:1px solid #e2e8f0;box-sizing:border-box}
.icon-btn{border:0;background:transparent;font-size:18px;color:#64748b;cursor:pointer;height:30px;padding:0 10px;border-radius:6px}
.pdf-title{font-size:14px;font-weight:500;color:#334155}.spacer{flex:1}
.btn{border:1px solid #cbd5e1;background:#fff;color:#334155;font-weight:600;height:30px;padding:0 14px;border-radius:6px;cursor:pointer;font-size:13px;display:inline-flex;align-items:center}
.btn.primary{background:#dc2626;color:#fff;border-color:#dc2626;gap:6px}.btn .ms{font-size:18px}.pdf-tabs .plus{cursor:pointer}.btn:disabled{opacity:.5;cursor:not-allowed}
.pdf-tabs{display:flex;gap:8px;background:#f8fafc;border-bottom:1px solid #e2e8f0;padding:0 14px;font-size:13px}
.pdf-tabs .tab{display:inline-flex;align-items:center;gap:6px;max-width:240px;padding:6px 8px 6px 14px;background:#eef2f7;border-top:2px solid transparent;cursor:pointer;color:#475569}
.pdf-tabs .tab.active{background:#fff;border-top-color:#dc2626;font-weight:600;color:#0f172a}
.pdf-tabs .tab-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pdf-tabs .tab-close{border:0;background:transparent;cursor:pointer;font-size:15px;line-height:1;padding:2px 5px;border-radius:4px;color:#64748b}
.pdf-tabs .tab-close:hover{background:#fee2e2;color:#dc2626}
.pdf-tabs .plus{padding:8px;color:#64748b}
.ms{font-family:'Material Symbols Outlined';font-weight:400;font-style:normal;font-size:20px;line-height:1;letter-spacing:normal;text-transform:none;display:inline-block;white-space:nowrap;word-wrap:normal;direction:ltr;-webkit-font-smoothing:antialiased;font-variation-settings:'FILL' 0,'wght' 450,'GRAD' 0,'opsz' 24}
.pdf-ribbon{display:flex;flex-wrap:wrap;gap:2px 0;background:linear-gradient(#fff,#f8fafc);border-bottom:1px solid #d7dee8;padding:6px 8px 4px;overflow:visible}
.rgroup{display:flex;flex-direction:column;padding:0 6px;border-right:1px solid #e2e8f0}
.rgroup:first-child{padding-left:2px}.rgroup:last-child{border-right:0}
.rbtns{display:grid;grid-template-rows:repeat(2,30px);grid-auto-flow:column;gap:2px 2px}
.rbtn{border:1px solid transparent;background:transparent;height:29px;padding:0 5px;border-radius:7px;cursor:pointer;font-size:12px;color:#334155;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;font-family:inherit}
.rbtn .ms{font-size:17px;color:#475569}
.rbtn:hover:not(:disabled){background:#fee2e2;color:#991b1b}.rbtn:hover:not(:disabled) .ms{color:#dc2626}
.rbtn.active{background:#dc2626;color:#fff}.rbtn.active .ms{color:#fff}
.rbtn:disabled{opacity:.38;cursor:not-allowed}
.rlabel{text-align:center;font-size:10px;color:#94a3b8;margin-top:3px;letter-spacing:.02em}
.empty-ic{font-size:54px;color:#dc2626}
.pdf-main{flex:1;display:flex;min-height:0}
.pdf-pages{width:150px;background:#fff;border-right:1px solid #e2e8f0;padding:12px;overflow:auto}
.pages-title{font-size:12px;font-weight:700;letter-spacing:.08em;color:#64748b;margin-bottom:4px}
.sel-count{color:#2563eb;letter-spacing:0}
.sel-hint{font-size:11px;line-height:1.5;color:#94a3b8;margin:0 0 10px}
.thumb{position:relative;cursor:grab;border:2px solid #e2e8f0;border-radius:8px;padding:6px;margin-bottom:2px;text-align:center;cursor:pointer;font-size:12px;color:#64748b;user-select:none}
.thumb.selected{background:#eff6ff;border-color:#3b82f6;color:#1d4ed8;font-weight:700}
.thumb.active{border-color:#dc2626;box-shadow:0 0 0 1px #dc2626}.thumb canvas{max-width:100%}
.thumb-check{position:absolute;left:4px;top:4px;z-index:1;display:flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;background:#2563eb;color:#fff;font-size:12px;font-weight:700;line-height:1}
.thumb-delete{position:absolute;right:4px;bottom:4px;display:flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:1px solid #e2e8f0;border-radius:6px;background:rgba(255,255,255,.92);color:#94a3b8;cursor:pointer;opacity:.55;transition:opacity .15s,background .15s,color .15s,border-color .15s}
.thumb-delete .ms{font-size:16px}
.thumb:hover .thumb-delete,.thumb-delete:focus-visible{opacity:1}
.thumb-delete:hover,.thumb-delete:focus-visible{background:#dc2626;border-color:#dc2626;color:#fff;outline:none}
.thumb-insert{display:flex;align-items:center;justify-content:center;width:24px;height:24px;margin:4px auto;padding:0;border:1px solid #e2e8f0;border-radius:50%;background:rgba(255,255,255,.92);color:#94a3b8;font-size:16px;font-weight:600;line-height:1;cursor:pointer;opacity:.55;transition:opacity .15s,background .15s,color .15s,border-color .15s}
.thumb-insert:hover,.thumb-insert:focus-visible{opacity:1;background:#f1f5f9;border-color:#cbd5e1;color:#64748b;outline:none}
.hint{font-size:12px;color:#94a3b8}
.pdf-view{flex:1;overflow:auto;display:flex;flex-direction:column;align-items:center;padding:24px}
.page-wrap{position:relative;display:inline-block}.page-wrap.placing{cursor:crosshair}.page-wrap.placing canvas{cursor:crosshair}.inline-edit{position:absolute;z-index:6;background:#fff;border:0;outline:2px solid #dc2626;border-radius:2px;padding:0 2px;line-height:1.15;box-sizing:border-box}.text-box{position:absolute;color:transparent;white-space:nowrap;overflow:hidden}.text-box.editing{outline:1px dashed rgba(220,38,38,.55);cursor:move;background:transparent;color:transparent}
.text-box.editing:hover{outline:1.5px solid rgba(220,38,38,.9);background:rgba(254,226,226,.18)}
.text-box.editing.dragging{color:#111;background:#fff;outline:1.5px solid #dc2626;z-index:8;box-shadow:0 2px 10px rgba(0,0,0,.18)}.text-box.hl{background:transparent;outline:1px dashed rgba(202,138,4,.0)}.hl-select{position:absolute;z-index:5;border:1.5px solid #eab308;background:rgba(255,235,90,.28);pointer-events:none}
.hl-swatches{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:2px 0 4px}.hl-bar{display:flex;align-items:center;gap:8px;padding:6px 14px;background:#fffbeb;border-bottom:1px solid #fde68a;flex-wrap:wrap}.hl-bar-label{font-size:13px;font-weight:600;color:#92400e}.hl-swatch{width:26px;height:26px;border-radius:50%;border:2px solid #d6d3d1;cursor:pointer;padding:0}.hl-swatch.active{border-color:#dc2626;box-shadow:0 0 0 2px #fecaca}.hl-custom{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:#44403c;cursor:pointer}.hl-custom input[type=color]{width:34px;height:26px;border:1px solid #d6d3d1;border-radius:6px;padding:1px;background:#fff;cursor:pointer}.hl-bar-hint{font-size:12.5px;color:#78716c}
.link-select{position:absolute;z-index:5;border:1.5px solid #2563eb;background:rgba(37,99,235,.16);pointer-events:none}
.text-box.linkmode{outline:1px dashed rgba(37,99,235,.55);cursor:pointer}
.text-box.linksel{outline:1.5px solid #2563eb;z-index:4}
.text-box.haslink{cursor:pointer}
.link-seg-preview{position:absolute;background:#fff;white-space:nowrap;overflow:visible;pointer-events:none;z-index:3;line-height:1.25}
.link-display{resize:vertical;font-family:inherit}
.fr-current{position:absolute;z-index:5;border:2px solid #dc2626;background:rgba(254,240,138,.55);pointer-events:none;border-radius:2px}
.fr-status{font-size:12.5px;color:#475569;background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;padding:8px 10px;line-height:1.5;margin:10px 0 4px}
.fr-actions{display:flex;gap:8px}.fr-actions .stamp-cancel{flex:1}
.panel-btn:disabled,.stamp-cancel:disabled{opacity:.45;cursor:not-allowed}
.link-selinfo{font-size:12.5px;color:#1d4ed8;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:8px 10px;line-height:1.5;word-break:break-word}
.link-error{font-size:12px;color:#dc2626;margin:6px 0 0}
.link-delete{color:#dc2626;border-color:#fecaca}
.link-delete:hover{background:#fee2e2}.pdf-view canvas{background:#fff;box-shadow:0 8px 30px rgba(15,23,42,.18);max-width:100%}
.empty{text-align:center;color:#64748b;font-size:20px;line-height:1.7;margin-top:15vh}
.empty small{font-size:13px}
.pager{display:flex;gap:14px;align-items:center;margin-top:14px;background:#fff;border:1px solid #e2e8f0;border-radius:999px;padding:6px 14px}
.pager button{border:0;background:transparent;font-size:18px;cursor:pointer}
.pdf-panel{width:270px;background:#fff;border-left:1px solid #e2e8f0;padding:16px;overflow:auto}
.panel-tabs{display:flex;gap:18px;border-bottom:1px solid #e2e8f0;padding-bottom:10px;font-size:14px}
.panel-tabs .active{color:#dc2626;font-weight:700;border-bottom:2px solid #dc2626;padding-bottom:8px}
.pdf-panel h4{font-size:12px;letter-spacing:.08em;margin:20px 0 8px}
.pdf-panel p{font-size:13px;color:#64748b;line-height:1.55}
.pdf-panel textarea{width:100%;border:1px solid #cbd5e1;border-radius:8px;padding:9px;font:inherit;font-size:13px;box-sizing:border-box;resize:vertical}
.panel-btn{width:100%;margin-top:8px;border:0;background:linear-gradient(90deg,#dc2626,#f97316);color:#fff;font-weight:700;padding:11px;border-radius:8px;cursor:pointer}
.stamp-preview{position:absolute;z-index:5;cursor:move;user-select:none;font-weight:700;white-space:nowrap;line-height:1.1;outline:1px dashed rgba(100,116,139,.6);outline-offset:4px}
.stamp-preview img{width:100%;display:block;pointer-events:none}
.stamp-head{display:flex;align-items:center;justify-content:space-between}
.stamp-head h4{margin:4px 0 8px;color:#dc2626}
.stamp-close{border:0;background:transparent;font-size:20px;cursor:pointer;color:#64748b;padding:2px 8px;border-radius:6px}
.stamp-close:hover{background:#fee2e2;color:#dc2626}
.stamp-seg{display:flex;border:1px solid #cbd5e1;border-radius:8px;overflow:hidden;margin-bottom:6px}
.stamp-seg button{flex:1;border:0;background:#fff;padding:8px;font:inherit;font-size:13px;font-weight:600;color:#475569;cursor:pointer}
.stamp-seg button.active{background:#dc2626;color:#fff}
.stamp-label{display:block;font-size:12px;font-weight:600;color:#475569;margin:12px 0 5px}
.stamp-input{width:100%;border:1px solid #cbd5e1;border-radius:8px;padding:9px;font:inherit;font-size:13px;box-sizing:border-box}
.stamp-range{width:100%;accent-color:#dc2626}
.stamp-color{width:100%;height:36px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;cursor:pointer;padding:2px}
.stamp-file{display:block;border:1px dashed #cbd5e1;border-radius:8px;padding:10px;font-size:13px;color:#475569;text-align:center;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stamp-file:hover{border-color:#dc2626;color:#dc2626}
.stamp-thumb{max-width:100%;max-height:120px;display:block;margin:8px auto;border:1px solid #e2e8f0;border-radius:8px}
.stamp-hint{font-size:12px;color:#94a3b8;margin:10px 0 4px}
.stamp-radio{display:flex;gap:7px;align-items:center;font-size:13px;color:#334155;margin:7px 0;cursor:pointer}
.stamp-cancel{width:100%;margin-top:8px;border:1px solid #cbd5e1;background:#fff;color:#475569;font-weight:600;padding:10px;border-radius:8px;cursor:pointer}
.num-preview{position:absolute;z-index:5;display:flex;align-items:center;gap:5px;cursor:move;user-select:none;white-space:nowrap;line-height:1.1;outline:1px dashed rgba(100,116,139,.6);outline-offset:4px}
.num-preview img{display:block;pointer-events:none}
.num-icons{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}
.num-icons button{width:38px;height:38px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#475569;cursor:pointer;display:flex;align-items:center;justify-content:center}
.num-icons button:hover{border-color:#dc2626;color:#dc2626}
.num-icons button.active{background:#dc2626;border-color:#dc2626;color:#fff}
.obj-preview{position:absolute;cursor:move;user-select:none;outline:1px dashed rgba(100,116,139,.6);outline-offset:3px}
.obj-preview img{width:100%;display:block;pointer-events:none}
.obj-preview.seal-slice{overflow:hidden}
.obj-thumb{background:repeating-conic-gradient(#f1f5f9 0% 25%,#fff 0% 50%) 0 0/14px 14px}
.sign-pad{width:100%;height:110px;border:1px dashed #cbd5e1;border-radius:8px;background:#fff;touch-action:none;cursor:crosshair;box-sizing:border-box}
.seal-range{display:flex;align-items:center;gap:8px}.seal-range input{text-align:center}
.seal-check{border:1px solid #bbf7d0;background:#f0fdf4;border-radius:8px;padding:10px;margin:10px 0;font-size:12.5px;color:#334155}
.seal-check.warn{border-color:#fecaca;background:#fef2f2}
.seal-check p{margin:5px 0;line-height:1.45}
.seal-swatch{display:inline-block;width:12px;height:12px;border-radius:3px;border:1px solid #cbd5e1;vertical-align:-1px;margin-right:5px}
.seal-warn-text{color:#b91c1c;font-weight:600}
.seal-fix{border-color:#dc2626!important;color:#dc2626!important;font-weight:700}
.placed-obj{position:absolute;cursor:move;outline:1px dashed rgba(220,38,38,.35);outline-offset:2px;z-index:6}.placed-obj:hover{outline-color:rgba(220,38,38,.8)}.placed-obj.selected{outline:2px solid #dc2626;background:rgba(220,38,38,.08)}
.obj-menu{position:fixed;z-index:9999;background:#fff;border:1px solid #e2e8f0;border-radius:10px;box-shadow:0 12px 32px rgba(15,23,42,.22);padding:6px;display:flex;flex-direction:column;min-width:230px}
.obj-menu button{border:0;background:transparent;text-align:left;padding:9px 10px;border-radius:7px;font:inherit;font-size:13px;color:#334155;cursor:pointer}
.obj-menu button:hover{background:#fee2e2;color:#991b1b}.obj-menu button.danger{color:#dc2626}
.ai-result{margin-top:9px;background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;padding:10px;font-size:13px;line-height:1.6;white-space:pre-wrap;color:#7c2d12}

/* Icon Trang chủ đồng nhất toàn Office: nút xanh nổi bật, cùng icon nhà/cỡ/màu/vị trí đầu thanh trên */
.home-btn.icon-btn{width:31px;height:31px;flex:none;display:grid;place-items:center;padding:0;border:1px solid #1559b8;border-radius:9px;background:#1559b8;color:#fff;cursor:pointer;box-shadow:none}
.home-btn.icon-btn:hover{background:#0f47a0;border-color:#0f47a0;color:#fff}
.home-btn.icon-btn .ms{font-family:'Material Symbols Outlined';font-weight:400;font-style:normal;font-size:22px;line-height:1;letter-spacing:normal;text-transform:none;display:inline-block;white-space:nowrap;direction:ltr;-webkit-font-smoothing:antialiased;font-variation-settings:'FILL' 1,'wght' 500,'GRAD' 0,'opsz' 24}
/* Header đồng bộ chiều cao 48px như trang PPT/Slide */
.pdf-bar{height:48px;min-height:48px;box-sizing:border-box;align-items:center}

.empty{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:48px 24px;color:#475569}
.empty-title{font-size:20px;font-weight:700;color:#0f172a;margin:4px 0 0}
.empty-sub{max-width:460px;line-height:1.6;margin:0}
.empty-actions{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin:10px 0 4px}
.empty-btn{display:inline-flex;align-items:center;gap:6px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-weight:600;padding:10px 16px;border-radius:9px;cursor:pointer;font-size:14px;font-family:inherit}
.empty-btn:hover{border-color:#dc2626;color:#991b1b}
.empty-btn.primary{background:#dc2626;border-color:#dc2626;color:#fff}
.empty-btn.primary:hover{background:#b91c1c;color:#fff}
.pdf-busy{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(238,241,246,.82);color:#334155;font-weight:600;z-index:20}
.pdf-spinner{width:38px;height:38px;border-radius:50%;border:4px solid #fecaca;border-top-color:#dc2626;animation:pdf-spin .8s linear infinite}
@keyframes pdf-spin{to{transform:rotate(360deg)}}
.pdf-view{position:relative}
.form-field{position:absolute;z-index:9;background:rgba(219,234,254,.65);border:1.5px solid #2563eb;border-radius:3px;padding:1px 4px;font:inherit;box-sizing:border-box}.form-check{position:absolute;z-index:9;width:18px;height:18px;accent-color:#2563eb}.outline-item{display:block;width:100%;text-align:left;border:0;background:transparent;padding:6px 8px;cursor:pointer;font:inherit;border-radius:6px}.outline-item:hover{background:#fee2e2}
.redact-styles{display:grid;gap:6px;margin-bottom:8px}.redact-styles button{padding:8px 10px;border:1px solid #d8dee9;border-radius:8px;background:#fff;cursor:pointer;text-align:left;font:inherit}.redact-styles button.active{border-color:#dc2626;background:#fef2f2;color:#b91c1c;font-weight:600}
.redact-select{position:absolute;border:2px solid #dc2626;background:rgba(0,0,0,.55);z-index:15;pointer-events:none}
.rlabel{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#94a3b8;text-align:center;padding-top:3px}
/* Tên file cạnh icon home đồng bộ font/màu/size như trang PPT: Segoe UI 14px, đậm 600, màu #333 */
.pdf-title{font-family:'Segoe UI',Arial,sans-serif;font-size:14px;font-weight:600;color:#333}
</style>
