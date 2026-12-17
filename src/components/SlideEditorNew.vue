<template>
  <div class="app">
    <header class="topbar">
      <button class="icon-btn home-btn" title="Trang chủ" @click="$emit('home')"><span class="ms">home</span></button>
      <button class="icon-btn" :class="{on:openMenu==='main'}" aria-haspopup="menu" :aria-expanded="openMenu==='main'" @click.stop="toggleMenu('main')" title="Menu chính"><span class="ms">menu</span></button>
      <input class="deck-title" v-model="deckTitle" aria-label="Tên bài thuyết trình" />
      <span class="saved">{{ savedAt ? 'Đã lưu ' + savedAt : 'Đã lưu' }} · {{ driveStatus }}</span>
      <span class="spacer"></span>
      <button class="icon-btn" @click="startPresent" title="Trình chiếu"><span class="ms">slideshow</span></button>
      <button class="ai-text" @click="showAi = !showAi" title="AI tạo slide">AI</button>
      <button class="icon-btn" @click="designFix" title="AI sửa thiết kế một chạm"><span class="ms">auto_fix_high</span></button>
      <button class="icon-btn" :class="{on:openMenu==='export'}" aria-haspopup="menu" :aria-expanded="openMenu==='export'" @click.stop="toggleMenu('export')" title="Xuất file"><span class="ms">download</span></button>
      <button class="icon-btn" @click="dialog='history'" title="Lịch sử phiên bản"><span class="ms">history</span></button>
    </header>
    <div class="tabrow">
      <div v-for="d in deckTabs" :key="d.id" class="deck-tab" :class="{on:d.id===activeDeckId}" @click="switchDeck(d.id)"><span>{{ d.id===activeDeckId ? deckTitle : d.title }}</span><button title="Đóng bài này" @click.stop="closeDeck(d.id)">×</button></div>
      <button class="tab-add" title="Bài mới" @click="newDeck">+</button>
    </div>
    <div class="toolbar">
      <div class="tb-left">
      <span v-if="masterMode" class="tb-master-title">Slide Master</span>
      <span v-else class="tb-addsplit"><button class="tb-add" @click="addSlide()" title="Thêm slide mới">+ Thêm slide</button><button class="tb-add-caret" :class="{on:openMenu==='addslide'}" aria-haspopup="menu" :aria-expanded="openMenu==='addslide'" @click.stop="toggleMenu('addslide')" title="Chọn kiểu slide"><svg class="tb-caret" viewBox="0 0 10 6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M1 1l4 4 4-4"/></svg></button></span>
      <button class="tb-btn" :disabled="!undoStack.length" @click="undo" title="Hoàn tác"><svg class="tb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg></button>
      <button class="tb-btn" :disabled="!redoStack.length" @click="redo" title="Làm lại"><svg class="tb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/></svg></button>
        <span class="tb-gap"></span>
      <button class="tb-btn" @click="focusNotes" title="Ghi chú thuyết trình"><svg class="tb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 8h8M8 12h5"/></svg></button>
      <button class="tb-btn" @click="dialog='selection'" title="Ngăn chọn"><svg class="tb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 3l7 18 2.5-7.5L21 11z"/><path d="M13.5 13.5 20 20"/></svg></button>
      <button class="tb-btn" @click="dialog='find'" title="Tìm & thay"><svg class="tb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg></button>
      </div>
      <div class="tb-center">
      <button class="tb-btn" :class="{on:openMenu==='text'}" title="Thêm chữ" @click.stop="toggleMenu('text')"><span class="tb-letter">T</span><svg class="tb-caret" viewBox="0 0 10 6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M1 1l4 4 4-4"/></svg></button>
      <button class="tb-btn" :class="{on:['shapebar','shape'].includes(openMenu)||!!drawKind}" title="Thêm hình" @click.stop="toggleMenu('shapebar')"><svg class="tb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="13" height="13" rx="1"/><path d="M8 21h13V8"/></svg><svg class="tb-caret" viewBox="0 0 10 6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M1 1l4 4 4-4"/></svg></button>
      <button class="tb-btn" @click="cropSelected" title="Cắt ảnh / khung"><svg class="tb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M2 6h14a2 2 0 0 1 2 2v14"/></svg></button>
      <button class="tb-btn" :class="{on:openMenu==='image'}" title="Thêm ảnh" @click.stop="toggleMenu('image')"><svg class="tb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-4.5-4.5L6 21"/></svg><svg class="tb-caret" viewBox="0 0 10 6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M1 1l4 4 4-4"/></svg></button>
      <button class="tb-btn" :class="{on:openMenu==='line'}" title="Thêm đường kẻ" @click.stop="toggleMenu('line')"><svg class="tb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20 20 4"/><path d="M14 4h6v6"/></svg><svg class="tb-caret" viewBox="0 0 10 6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M1 1l4 4 4-4"/></svg></button>
      <button class="tb-btn" :class="{on:openMenu==='chart'}" title="Thêm biểu đồ" @click.stop="toggleMenu('chart')"><svg class="tb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 2.5A9 9 0 0 1 21.5 9H15z"/></svg></button>
      <button class="tb-btn" :class="{on:openMenu==='table'}" title="Thêm bảng" @click.stop="toggleMenu('table')"><svg class="tb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg></button>
      <button class="tb-btn" :class="{on:openMenu==='formula'}" title="Thêm công thức" @click.stop="toggleMenu('formula')"><span class="tb-letter sigma">Σ</span></button>
      <button class="tb-btn" :class="{on:openMenu==='media'}" title="Video / âm thanh" @click.stop="toggleMenu('media')"><svg class="tb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/></svg></button>
      <button class="tb-btn" :class="{on:openMenu==='symbol'}" title="Ký tự đặc biệt" @click.stop="toggleMenu('symbol')"><span class="tb-letter omega">Ω</span></button>
      <button class="tb-btn" :class="{on:openMenu==='mergebar'}" @click.stop="toggleMenu('mergebar')" title="Hợp nhất hình dạng"><svg class="tb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/></svg></button>
      <button class="tb-btn" :class="{on:openMenu==='effect'}" @click.stop="toggleMenu('effect')" title="Hiệu ứng"><svg class="tb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h4l2-7 4 14 3-10 2 3h5"/></svg></button>
      </div>
      <div class="tb-actions">
        <button class="tb-action" :class="{on:openMenu==='transition'}" @click.stop="toggleMenu('transition')" title="Hiệu ứng chuyển slide"><svg class="tb-ico sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="13" height="14" rx="1"/><path d="M18 5h3a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-3"/></svg>Chuyển slide</button>
        <button class="tb-action" :class="{on:openMenu==='effect'}" @click.stop="toggleMenu('effect')" title="Hiệu ứng phần tử"><svg class="tb-ico sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>Hiệu ứng</button>
        <span class="tb-zoom"><button @click="zoom=Math.max(40,zoom-10)" title="Thu nhỏ">−</button><button class="zoom-val" @click="zoom=84" title="Đặt lại 84%">{{ zoom }}%</button><button @click="zoom=Math.min(150,zoom+10)" title="Phóng to">+</button></span>
        <button class="tb-btn" @click="toggleFullscreen" title="Toàn màn hình"><svg class="tb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"/></svg></button>
      </div>
      <div class="panel-tabs tb-tabs"><button :class="{on:panelTab==='design'}" @click="panelTab='design';showPanel=true">Thiết kế</button><button :class="{on:panelTab==='style'}" @click="panelTab='style';showPanel=true">Kiểu</button><button :class="{on:panelTab==='position'}" @click="panelTab='position';showPanel=true">Vị trí</button><button :class="{on:panelTab==='layout'}" @click="panelTab='layout';showPanel=true">Layout</button></div>
    </div>

    <div v-if="openMenu" class="menu-backdrop" @click="openMenu=''"></div>
    <div v-if="openMenu==='shapebar'" class="sub-ribbon" @click.stop>
      <span class="tr-label">Chèn hình</span><span class="tr-sep"></span>
      <button class="sub-btn" @click="openMenu='shape'"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="13" height="13" rx="1"/><path d="M8 21h13V8"/></svg>Hình có sẵn</button>
      <button class="sub-btn" @click="openMenu='line'"><svg viewBox="0 0 24 24"><path d="M4 20 20 4"/><path d="M14 4h6v6"/></svg>Vẽ đường</button>
      <button class="sub-btn" @click="startFreeDraw"><svg viewBox="0 0 24 24"><path d="m12 20 7-7 3 3-7 7-4 1z"/><path d="m18 13-3-3"/></svg>Vẽ tự do</button>
      <button class="tr-btn tr-close" title="Đóng" @click="openMenu=''">×</button>
    </div>
    <div v-else-if="openMenu==='mergebar'" class="sub-ribbon" @click.stop>
      <span class="tr-label">Hợp nhất hình dạng</span><span class="tr-sep"></span>
      <button class="sub-btn" @click="openMenu='';mergeShapes()"><svg viewBox="0 0 24 24"><path d="m12 2 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/></svg>Hợp nhất</button>
      <button class="sub-btn" :disabled="!(selected?.shape==='merged'&&selected?.parts?.length)" @click="openMenu='';unmergeShapes()"><svg viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="1"/><path d="M4 16V5a1 1 0 0 1 1-1h11"/></svg>Chia nhỏ</button>
      <button class="tr-btn tr-close" title="Đóng" @click="openMenu=''">×</button>
    </div>
    <div v-else-if="openMenu==='shape'" class="tool-menu shape-menu sub-menu-left" @click.stop>
      <template v-for="g in shapeGroups" :key="g.name">
        <div class="menu-head">{{ g.name }}</div>
        <div class="shape-grid">
          <button v-for="sh in g.items" :key="sh.k" :title="sh.label" @click="addShapeKind(sh.k)"><svg class="shape-icon" viewBox="0 0 100 100" aria-hidden="true"><rect v-if="sh.k==='rect'" x="8" y="8" width="84" height="84"/><rect v-else-if="sh.k==='round'" x="8" y="8" width="84" height="84" rx="24"/><circle v-else-if="['circle','smiley'].includes(sh.k)" cx="50" cy="50" r="42"/><ellipse v-else-if="['ellipse','oval'].includes(sh.k)" cx="50" cy="50" rx="44" ry="36"/><polygon v-else :points="shapeIconPoints(sh.k)"/><template v-if="sh.k==='smiley'"><circle cx="35" cy="40" r="3" class="shape-dot"/><circle cx="65" cy="40" r="3" class="shape-dot"/><path d="M30 62 Q50 80 70 62"/></template></svg></button>
        </div>
      </template>
    </div>
    <div v-else-if="openMenu==='text'" class="text-ribbon" @click.stop>
      <span class="tr-label">Chèn chữ</span>
      <button class="tr-btn" :class="{on:fmtTarget?.dir==='vertical'}" title="Hướng chữ dọc/ngang" @click="toggleTextDir"><svg viewBox="0 0 24 24"><path d="M5 4h14M12 4v13M8 13l4 4 4-4"/></svg></button>
      <button class="tr-btn" :class="{on:fmtTarget?.list==='bullet'}" title="Danh sách dấu đầu dòng" @click="toggleTextList('bullet')"><svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg></button>
      <button class="tr-btn" :class="{on:fmtTarget?.list==='number'}" title="Danh sách đánh số" @click="toggleTextList('number')"><svg viewBox="0 0 24 24"><path d="M10 6h10M10 12h10M10 18h10M4 4v4M3 6h2M3 11h2l-2 3h2M3 17h2l-2 3h2"/></svg></button>
      <span class="tr-sep"></span>
      <select class="tr-font" :value="fmtTarget?.fontFamily||'Segoe UI'" @change="setTextFont(($event.target as HTMLSelectElement).value)" title="Font chữ">
        <option value="Segoe UI">Font mặc định</option><option>Arial</option><option>Times New Roman</option><option>Georgia</option><option>Verdana</option><option>Tahoma</option><option>Calibri</option>
      </select>
      <select class="tr-size" :value="fmtTarget?.fontSize||16" @change="setTextSize(Number(($event.target as HTMLSelectElement).value))" title="Cỡ chữ">
        <option v-for="n in [12,14,16,18,20,24,28,32,36,40,48,60,72]" :key="n" :value="n">{{ n }}px</option>
      </select>
      <span class="tr-sep"></span>
      <button class="tr-btn tr-b" :class="{on:fmtTarget?.bold}" title="Đậm" @click="toggleTextFmt('bold')">B</button>
      <button class="tr-btn tr-i" :class="{on:fmtTarget?.italic}" title="Nghiêng" @click="toggleTextFmt('italic')">I</button>
      <button class="tr-btn tr-u" :class="{on:fmtTarget?.underline}" title="Gạch chân" @click="toggleTextFmt('underline')">U</button>
      <button class="tr-btn tr-s" :class="{on:fmtTarget?.strike}" title="Gạch ngang" @click="toggleTextFmt('strike')">S</button>
      <span class="tr-sep"></span>
      <button class="tr-btn tr-case" title="CHỮ HOA" @click="setTextCase(true)">AA</button>
      <button class="tr-btn tr-case small" title="chữ thường" @click="setTextCase(false)">aa</button>
      <span class="tr-sep"></span>
      <label class="tr-color" title="Màu chữ"><span class="tr-a">A</span><input type="color" :value="fmtTarget?.color||'#1a1b23'" @input="setTextColor(($event.target as HTMLInputElement).value)" /></label>
      <label class="tr-color hl" title="Tô sáng chữ"><span class="tr-a">A</span><input type="color" :value="fmtTarget?.highlight||'#fff59d'" @input="setTextHighlight(($event.target as HTMLInputElement).value)" /></label>
      <span class="tr-sep"></span>
      <button v-for="a in (['left','center','right','justify'] as const)" :key="a" class="tr-btn" :class="{on:(fmtTarget?.align||'left')===a}" :title="{left:'Căn trái',center:'Căn giữa',right:'Căn phải',justify:'Căn đều'}[a]" @click="setTextAlign(a)"><svg viewBox="0 0 24 24"><path :d="a==='left'?'M4 6h16M4 12h10M4 18h14':a==='center'?'M4 6h16M7 12h10M5 18h14':a==='right'?'M4 6h16M10 12h10M6 18h14':'M4 6h16M4 12h16M4 18h16'"/></svg></button>
      <span class="tr-sep"></span>
      <button class="tr-insert" @click="insertFormattedText">+ Chèn hộp chữ</button>
      <button class="tr-btn tr-close" title="Đóng thanh Chèn chữ" @click="openMenu=''">×</button>
    </div>
    <div v-else-if="openMenu==='image'" class="tool-menu list-menu" @click.stop>
      <div class="menu-head">Ảnh</div>
      <label class="menu-item">Tải ảnh từ máy<input type="file" accept="image/*" hidden @change="addImageFile($event);openMenu=''" /></label>
      <button @click="openMenu='';addImageUrl()">Ảnh từ link…</button><button @click="openMenu='';dialog='library'">Thư viện ảnh…</button>
      <label class="menu-item">Đặt ảnh nền slide<input type="file" accept="image/*" hidden @change="setBgImage($event);openMenu=''" /></label>
    </div>
    <div v-else-if="openMenu==='line'" class="tool-menu list-menu sub-menu-left" @click.stop>
      <div class="menu-head">Đường kẻ</div>
      <button v-for="l in lineItems" :key="l.k" @click="addLineKind(l.k)"><span class="line-preview" :class="'line-'+l.k"></span>{{ l.label }}</button>
    </div>
    <div v-else-if="openMenu==='table'" class="tool-menu list-menu" @click.stop>
      <div class="menu-head">Bảng {{ tableHover.r }} × {{ tableHover.c }}</div>
      <div class="table-grid"><button v-for="i in 100" :key="i" :class="{on:Math.ceil(i/10)<=tableHover.r && ((i-1)%10)+1<=tableHover.c}" @mouseenter="tableHover={r:Math.ceil(i/10),c:((i-1)%10)+1}" @click="addTableSize(tableHover.r,tableHover.c)"></button></div>
      <button v-for="t in tableSizes" :key="t.label" @click="addTableSize(t.r,t.c)"><span class="ms">table_chart</span> {{ t.label }}</button>
    </div>
    <div v-else-if="openMenu==='chart'" class="tool-menu list-menu" @click.stop>
      <div class="menu-head">Biểu đồ</div>
      <button v-for="c in chartItems" :key="c.k" @click="addChartPreset(c.k)"><span class="ms">{{ c.icon }}</span> {{ c.label }}</button>
    </div>
    <div v-else-if="openMenu==='formula'" class="tool-menu list-menu" @click.stop>
      <div class="menu-head">Công thức</div>
      <button @click="openMenu='';addLatex()">LaTeX… nhập công thức</button><button v-for="f in formulaItems" :key="f" @click="addFormula(f)"><i>{{ f }}</i></button>
    </div>
    <div v-else-if="openMenu==='symbol'" class="tool-menu symbol-menu" @click.stop>
      <div class="menu-head">Ký tự đặc biệt</div>
      <div class="symbol-grid"><button v-for="ch in symbolItems" :key="ch" :title="ch" @click="addSymbol(ch)">{{ ch }}</button></div>
    </div>


    <div v-if="openMenu==='addslide'" class="tool-menu list-menu addslide-menu" @click.stop>
      <div class="menu-head">Thêm slide</div>
      <button @click="openMenu='';addSlide()">+ Slide mới</button>
      <button @click="openMenu='';duplicateSlide()">⧉ Nhân bản slide hiện tại</button>
      <button @click="openMenu='';addSlide();applyLayout('title')">Trang bìa</button>
      <button @click="openMenu='';addSlide();applyLayout('bullets')">Tiêu đề + ý chính</button>
      <button @click="openMenu='';addSlide();applyLayout('two')">Hai cột</button>
      <button @click="openMenu='';addSlide();applyLayout('blank')">Slide trống</button>
    </div>
    <div v-else-if="openMenu==='transition'" class="tool-menu list-menu transition-menu" @click.stop>
      <div class="menu-head">Chuyển slide</div>
      <button v-for="t in transitions" :key="t.value" :class="{sel:slide.transition===t.value}" @click="slide.transition=t.value;openMenu=''"><span class="menu-check">{{ slide.transition===t.value ? '✓' : '' }}</span>{{ t.label }}</button>
      <hr><button @click="slides.forEach(x=>x.transition=slide.transition);openMenu=''">Áp dụng cho tất cả slide</button>
    </div>
    <div v-else-if="openMenu==='effect'" class="tool-menu list-menu effect-menu" @click.stop>
      <div class="menu-head">Hiệu ứng phần tử</div>
      <p v-if="!selected" class="menu-hint">Chọn một phần tử trên slide trước, rồi chọn hiệu ứng.</p>
      <button v-for="a in animations" :key="a.value" :disabled="!selected" :class="{sel:selected?.anim===a.value}" @click="setAnim(a.value);openMenu=''"><span class="menu-check">{{ selected?.anim===a.value ? '✓' : '' }}</span>{{ a.label }}</button>
    </div>
    <div v-if="openMenu==='main'" class="tool-menu main-menu" @click.stop>
      <div class="menu-head">Nhập file</div>
      <div class="import-grid">
        <label class="import-card"><span class="file-ic ppt">P</span><b>PPTX</b><input type="file" accept=".pptx" hidden @change="openPptx($event);openMenu=''" /></label>
        <label class="import-card"><span class="file-ic json">J</span><b>JSON</b><small>(Chỉ để thử nghiệm)</small><input type="file" accept=".json" hidden @change="importJson($event);openMenu=''" /></label>
        <label class="import-card"><span class="file-ic pptist">≡</span><b>PPTIST</b><small>(Định dạng riêng)</small><input type="file" accept=".pptist,.json" hidden @change="importJson($event);openMenu=''" /></label>
        <label class="import-card"><span class="file-ic word">W</span><b>Word</b><small>(.docx)</small><input type="file" accept=".docx" hidden @change="importWord($event);openMenu=''" /></label>
      </div>
      <button class="menu-col-btn" @click="openMenu='';toggleMenu('export')"><span class="ms">download</span>Xuất file</button>
      <button class="menu-col-btn" @click="openMenu='';checkDeck()"><span class="ms">check_circle</span>Kiểm tra lỗi</button>
      <button class="menu-col-btn" @click="openMenu='';grayImages()"><span class="ms">grid_view</span>Đổi hình → khối xám</button>
      <button class="menu-col-btn" :class="{on:driveAuto}" @click="driveToggleAuto"><span class="ms">{{ driveAuto ? 'check' : 'cloud_upload' }}</span>Tự lưu lên Drive{{ driveEmail ? " ("+driveEmail+")" : "" }}</button>
      <button class="menu-col-btn" @click="openMenu='';driveSave()"><span class="ms">upload</span>Lưu lên Drive ngay</button>
      <button class="menu-col-btn" @click="openMenu='';driveOpen()"><span class="ms">folder_open</span>Mở từ Drive</button>
      <hr>
      <button class="menu-col-btn" @click="openMenu='';translateDeck('ja')"><span class="ms">translate</span>Việt → Nhật</button>
      <button class="menu-col-btn" @click="openMenu='';translateDeck('vi')"><span class="ms">translate</span>Nhật → Việt</button>
      <button class="menu-col-btn" @click="openMenu='';imageToLayout()"><span class="ms">image</span>Ảnh → Layout</button>
      <hr>
      <button class="menu-col-btn" @click="openMenu='';resetSlide()"><span class="ms">restart_alt</span>Đặt lại slide</button>
      <button class="menu-col-btn" @click="openMasterEdit()"><span class="ms">dashboard</span>Slide Master</button>
      <button class="menu-col-btn" @click="openMenu='';newDeck()"><span class="ms">add</span>Bài mới</button>
      <button class="menu-col-btn" @click="openMenu='';dialog='tag'"><span class="ms">flag</span>Gắn nhãn loại slide</button>
      <button class="menu-col-btn" @click="openMenu='';dialog='shortcuts'"><span class="ms">keyboard_command_key</span>Thao tác nhanh</button>
    </div>
    <div v-else-if="openMenu==='export'" class="tool-menu list-menu export-menu" @click.stop>
      <div class="menu-head">Xuất file</div>
      <button :disabled="pptxBusy" @click="openMenu='';exportPptx()">Xuất PPTX</button>
      <button @click="openMenu='';exportPptist()">Xuất PPTIST</button>
      <button @click="openMenu='';exportImage('png')">Xuất ảnh PNG</button>
      <button @click="openMenu='';exportImage('jpeg')">Xuất ảnh JPG</button>
      <button @click="openMenu='';exportJson()">Xuất JSON</button>
      <button @click="openMenu='';printPdf()">In / PDF</button>
    </div>
    <div v-else-if="openMenu==='media'" class="tool-menu list-menu" @click.stop>
      <div class="menu-head">Video / âm thanh</div>
      <label class="menu-item">Chèn video từ máy<input type="file" accept="video/*" hidden @change="addMediaFile($event,'video');openMenu=''" /></label>
      <label class="menu-item">Chèn âm thanh từ máy<input type="file" accept="audio/*" hidden @change="addMediaFile($event,'audio');openMenu=''" /></label>
      <button @click="openMenu='';addMediaUrl()">Video/âm thanh từ link…</button>
    </div>

    <main>
      <!-- Cột trái: thumbnail thật, thu nhỏ đúng nội dung từng slide -->
      <aside class="slides" :class="{ 'master-slides': masterMode }">
        <template v-if="masterMode">
          <div class="master-tree">
          <template v-for="m in masters" :key="m.id">
            <div class="master-row" :class="{ on: m.id === editingMasterId && !editingLayoutId }" @click="switchMaster(m.id)" @contextmenu.prevent.stop="openMasterCtx($event, m.id, null)">
              <span class="master-caret">▾</span>
              <input v-if="renamingId === m.id" class="master-name-input" :value="m.name" aria-label="Tên master" autofocus @click.stop @change="renameMaster(m, $event); renamingId = ''" @blur="renamingId = ''" @keydown.enter="($event.target as HTMLInputElement).blur()" />
              <span v-else class="master-row-name">{{ m.name }}</span>
              <span v-if="m.layouts.some(l => l.id === defaultLayoutId)" class="master-badge">Mặc định</span>
            </div>
            <div v-for="l in m.layouts" :key="l.id" class="master-row layout-row" :class="{ on: l.id === editingLayoutId }" @click="switchLayout(m.id, l.id)" @contextmenu.prevent.stop="openMasterCtx($event, m.id, l.id)">
              <input v-if="renamingId === l.id" class="master-name-input" :value="l.name" aria-label="Tên bố cục" autofocus @click.stop @change="renameLayout(l, $event); renamingId = ''" @blur="renamingId = ''" @keydown.enter="($event.target as HTMLInputElement).blur()" />
              <span v-else class="master-row-name">{{ l.name }}</span>
              <span v-if="l.id === defaultLayoutId" class="master-badge">Mặc định</span>
            </div>
          </template>
          <div class="master-tree-add">
            <button class="btn wide" @click="addMaster">+ Master mới</button>
            <button class="btn wide" @click="addLayout()">+ Layout mới</button>
          </div>
          <div class="master-library">
            <div class="master-library-head">Thư viện chung</div>
            <p v-if="!masterLibrary.length" class="master-library-empty">Chưa có master nào — master bạn tạo hoặc nhập vào sẽ tự lưu vào đây để dùng cho mọi bài.</p>
            <div v-for="lib in masterLibrary" :key="lib.id" class="master-library-row" title="Bấm để áp dụng vào bài hiện tại" @click="applyLibraryMaster(lib.id)">
              <span class="master-row-name">{{ lib.name }}</span>
              <button class="master-lib-del" title="Xóa khỏi thư viện chung" @click.stop="deleteLibraryMaster(lib.id)">×</button>
            </div>
          </div>
          </div>
          <div class="slides-foot">{{ masterTargetName }}</div>
        </template>
        <template v-else v-for="(s, i) in slides" :key="s.id">
        <div v-if="s.section" class="section-row" title="Tên mục — bấm để đổi">
          <input :value="s.section" aria-label="Tên mục" @click.stop @change="renameSection(s, $event)" @keydown.enter="($event.target as HTMLInputElement).blur()" />
        </div>
        <div class="thumb-row" :class="{ on: i === cur, multi: selectedSlideIds.length > 1 && selectedSlideIds.includes(s.id), 'dragging-slide': dragSlideIdx === i, 'drop-before-slide': dropSlideIdx === i && dropSlideBefore, 'drop-after-slide': dropSlideIdx === i && !dropSlideBefore }" draggable="true" title="Kéo để đổi thứ tự slide" @dragstart="slideDragStart(i, $event)" @dragover.prevent="slideDragOver(i, $event)" @dragleave="slideDragLeave" @drop.prevent="slideDrop(i, $event)" @dragend="slideDragEnd">
          <span class="thumb-num">{{ String(i + 1).padStart(2, '0') }}</span>
          <div class="thumb" @click="handleThumbClick($event, i)" @contextmenu.prevent="openThumbCtx($event, i)" :title="s.title">
            <div class="thumb-canvas" :style="slideStyle(s)">
              <div v-for="e in masterElsFor(s, i)" :key="'m'+e.id" class="mini-el master-el" :style="elStyle(e)">
                <div v-if="e.type === 'text'" class="text-el" :style="textStyle(e)">{{ e.text }}</div>
                <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="shapeStyle(e)"><div v-for="part in e.parts || []" :key="part.id" class="merged-part" :style="partStyle(part)"></div></div>
                <img v-else-if="e.type === 'image'" class="img-el" :style="imgStyle(e)" :src="e.src" alt="" draggable="false" />
                <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }"><tbody><tr v-for="(row, r) in e.rows" :key="r"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0 }" :style="r === 0 ? { background: e.fill, color: '#fff' } : {}">{{ cell }}</td></tr></tbody></table>
                <div v-else-if="e.type === 'chart'" class="chart-el" v-html="chartSvg(e)"></div>
              </div>
              <div v-for="e in s.els" :key="e.id" class="mini-el" :style="elStyle(e)">
                <div v-if="e.type === 'text'" class="text-el" :style="textStyle(e)">{{ e.text }}</div>
                <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="shapeStyle(e)"><svg v-if="e.shape==='freehand'" class="freehand-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline :points="freehandPoints(e)" fill="none" :stroke="e.fill" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg><div v-for="part in e.parts || []" :key="part.id" class="merged-part" :style="partStyle(part)"></div></div>
                <img v-else-if="e.type === 'image'" class="img-el" :style="imgStyle(e)" :src="e.src" alt="" draggable="false" />
                <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }">
                  <tbody><tr v-for="(row, r) in e.rows" :key="r"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0 }" :style="r === 0 ? { background: e.fill, color: '#fff' } : {}">{{ cell }}</td></tr></tbody>
                </table>
                <div v-else-if="e.type === 'chart'" class="chart-el" v-html="chartSvg(e)"></div>
              </div>
            </div>
            
          </div>
        </div>
        </template>
        <div v-if="!masterMode" class="slides-foot">Slide {{ cur + 1 }} / {{ slides.length }}</div>
      </aside>

      <!-- Canvas giữa lớn -->
      <section class="stage" @pointerdown.self="selId = ''; thumbFocus = false">
        <!-- Thông báo vàng nằm trong khung canvas: giữa cột slide trái và panel phải,
             ngay dưới thanh công cụ, trên slide. Luôn giữ sẵn chiều cao để layout không nhảy. -->
    <div v-if="showAi" class="ai-bar">
          <span class="ms ai-spark">auto_awesome</span>
          <select v-model="aiMode"><option value="topic">Chủ đề</option><option value="long">Văn bản dài</option></select><input v-if="aiMode==='topic'" v-model="aiPrompt" placeholder="Nhập chủ đề, ví dụ: Báo cáo tăng trưởng doanh thu quý IV" @keydown.enter="aiCreate" /><textarea v-else v-model="aiLong" placeholder="Dán văn bản dài, AI tự chia slide…" rows="2"></textarea>
          <select v-model="aiStyle" title="Phong cách bài AI"><option value="xanh">Phong cách Xanh dương</option><option value="sang">Sáng tối giản</option><option value="cam">Cam năng lượng</option><option value="tim">Tím sáng tạo</option><option value="la">Xanh lá</option><option value="vang">Tối sang vàng</option></select><select v-model.number="aiCount"><option :value="5">5 slide</option><option :value="8">8 slide</option><option :value="10">10 slide</option></select>
          <button class="btn primary" :disabled="aiBusy" @click="aiMode==='long'?aiFromLong():aiCreate()">{{ aiBusy ? 'Đang tạo…' : 'Tạo bài mới' }}</button>
          <button class="btn primary" :disabled="aiBusy || pptxBusy" title="Nhập chủ đề, một cú nhấp: AI tạo slide rồi xuất file PowerPoint luôn" @click="aiOneClickPptx">✨ Tạo PowerPoint 1 cú nhấp</button>
          <small>AI dùng cài đặt chung gắn ở trang chủ. Nếu dịch vụ bận, app tự dựng dàn ý mẫu để bạn sửa tiếp.</small>
        </div>
        <div class="notice-slot"><p v-if="notice" class="notice">{{ notice }}</p></div>
        <div v-if="masterMode" class="master-banner">
          <span class="master-banner-text">{{ editingLayout ? 'Đang sửa Layout: ' + editingLayout.name : 'Đang sửa Master: ' + (editingMaster?.name || 'Master') }}</span>
          <button class="master-pill" @click="insertMasterField('page')">+ Số trang</button>
          <button class="master-pill" @click="insertMasterField('date')">+ Ngày tháng</button>
          <span class="spacer"></span>
          <button class="master-save" @click="saveMasterToLibrary">Save</button>
          <button class="master-close" @click="closeMasterEdit">Đóng Master</button>
        </div>
        <div class="canvas-wrap"><div class="canvas-zoom" :style="{ width: zoom + '%' }">
          <div ref="canvasRef" class="canvas" :class="{drawing:!!drawKind}" :style="slideStyle(slide)" @pointerdown.capture="onCanvasPointerDown" @contextmenu.prevent="openCtx($event, null)">
            <div v-for="e in masterMode ? parentLayerEls : masterElsFor(realSlide, cur)" :key="'m'+e.id" class="mini-el master-el" :style="elStyle(e)">
                <div v-if="e.type === 'text'" class="text-el" :style="textStyle(e)">{{ e.text }}</div>
                <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="shapeStyle(e)"><div v-for="part in e.parts || []" :key="part.id" class="merged-part" :style="partStyle(part)"></div></div>
                <img v-else-if="e.type === 'image'" class="img-el" :style="imgStyle(e)" :src="e.src" alt="" draggable="false" />
                <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }"><tbody><tr v-for="(row, r) in e.rows" :key="r"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0 }" :style="r === 0 ? { background: e.fill, color: '#fff' } : {}">{{ cell }}</td></tr></tbody></table>
                <div v-else-if="e.type === 'chart'" class="chart-el" v-html="chartSvg(e)"></div>
              </div>
              <div v-for="e in slide.els" :key="e.id" class="el" :class="{ selected: selIds.includes(e.id) || allSel, locked: e.locked }"
              :style="elStyle(e)" @pointerdown.stop="startDrag($event, e)" @dblclick.stop="editElement(e, $event)" @contextmenu.prevent.stop="openCtx($event, e)">
              <div v-if="e.type === 'text'" class="text-el" :class="{ editing: editingId === e.id }" :data-el-id="e.id" :style="textStyle(e)" :contenteditable="editingId === e.id" spellcheck="false" @pointerdown="onInlinePointerDown($event, e)" @keydown="onInlineKeydown($event, e)" @paste="onInlinePaste" @blur="commitInlineEdit(e, $event)">{{ e.text }}</div>
              <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="shapeStyle(e)"><svg v-if="e.shape==='freehand'" class="freehand-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline :points="freehandPoints(e)" fill="none" :stroke="e.fill" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg><div v-for="part in e.parts || []" :key="part.id" class="merged-part" :style="partStyle(part)"></div></div>
              <img v-else-if="e.type === 'image'" class="img-el" :style="imgStyle(e)" :src="e.src" alt="Ảnh trong slide" draggable="false" /><video v-else-if="e.type==='media' && e.shape==='video'" class="img-el" :data-el-id="e.id" :src="e.src" controls @play="applyMediaVolume(e, $event)"></video><audio v-else-if="e.type==='media'" class="img-el" :data-el-id="e.id" :src="e.src" controls @play="applyMediaVolume(e, $event)"></audio>
              <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }">
                <tbody><tr v-for="(row, r) in e.rows" :key="r"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0, editing: editingId === e.id }" :style="r === 0 ? { background: e.fill, color: '#fff' } : {}" :contenteditable="editingId === e.id" spellcheck="false" @pointerdown="onInlinePointerDown($event, e)" @keydown="onInlineCellKeydown($event, e, r, c)" @paste="onInlinePaste" @blur="commitInlineCell(e, r, c, $event)">{{ cell }}</td></tr></tbody>
              </table>
              <div v-else-if="e.type === 'chart'" class="chart-el" v-html="chartSvg(e)"></div>
              <input v-if="e.type === 'chart' && editingId === e.id" class="chart-title-editor" :data-el-id="e.id" :value="e.text" :style="{ color: e.color, fontFamily: e.fontFamily }" aria-label="Tiêu đề biểu đồ" @pointerdown.stop @dblclick.stop @keydown="onChartTitleKeydown($event, e)" @blur="commitChartTitle(e, $event)" />
              <template v-if="e.id === selId">
                <span v-if="e.locked" class="lock-badge" title="Phần tử đang khóa">🔒</span>
                <template v-else>
                  <span class="rotate-stem"></span>
                  <span class="rotate-handle" title="Kéo để xoay (giữ Shift: từng 15°)" @pointerdown.stop="startRotate($event, e)">↻</span>
                  <span v-for="hd in handles" :key="hd" class="node" :class="'node-' + hd" :title="'Kéo để đổi cỡ'" @pointerdown.stop="startResize($event, e, hd)"></span>
                </template>
              </template>
            </div>
            <p v-if="!slide.els.length" class="empty">{{ masterMode ? 'Master trống — thêm chữ, hình, ảnh ở thanh công cụ, mọi slide dùng bố cục này sẽ hiện theo.' : 'Slide trống — thêm chữ, hình, ảnh, bảng hoặc biểu đồ ở thanh công cụ.' }}</p>
          </div>
        </div></div>
        <div v-if="!masterMode" class="notes-area"><div class="notes-head"><b>Ghi chú thuyết trình</b><span class="spacer"></span><button class="btn notes-ai" @click="showAi=!showAi">AI viết ghi chú</button></div><textarea ref="notesRef" v-model="slide.notes" placeholder="Bấm để nhập ghi chú của người thuyết trình"></textarea></div>
        <div class="statusbar">
          <span>{{ masterMode ? 'Slide Master · ' + masterTargetName : 'Slide ' + (cur + 1) + ' / ' + slides.length }}</span>
          <span class="status-sep">·</span><span>{{ deckRatio }}</span>
          <span class="status-sep">·</span>
          <span class="status-sel">{{ selIds.length > 1 ? 'Đang chọn ' + selIds.length + ' phần tử (Shift+click chọn thêm)' : selected ? 'Đang chọn: ' + typeName(selected.type) : 'Chưa chọn phần tử' }}</span>
          <span class="align-tools" role="toolbar" aria-label="Căn chỉnh phần tử">
            <button title="Canh trái" aria-label="Canh trái" :disabled="!selIds.length" @click="alignElement('left')"><svg viewBox="0 0 20 20"><path d="M3 2v16M6 5h9M6 10h6M6 15h11" /></svg></button>
            <button title="Canh giữa ngang" aria-label="Canh giữa ngang" :disabled="!selIds.length" @click="alignElement('centerH')"><svg viewBox="0 0 20 20"><path d="M10 2v16M4 5h12M6 10h8M3 15h14" /></svg></button>
            <button title="Canh phải" aria-label="Canh phải" :disabled="!selIds.length" @click="alignElement('right')"><svg viewBox="0 0 20 20"><path d="M17 2v16M5 5h9M8 10h6M3 15h11" /></svg></button>
            <button title="Canh trên" aria-label="Canh trên" :disabled="!selIds.length" @click="alignElement('top')"><svg viewBox="0 0 20 20"><path d="M2 3h16M5 6v9M10 6v6M15 6v11" /></svg></button>
            <button title="Canh giữa dọc" aria-label="Canh giữa dọc" :disabled="!selIds.length" @click="alignElement('middle')"><svg viewBox="0 0 20 20"><path d="M2 10h16M5 4v12M10 6v8M15 3v14" /></svg></button>
            <button title="Canh dưới" aria-label="Canh dưới" :disabled="!selIds.length" @click="alignElement('bottom')"><svg viewBox="0 0 20 20"><path d="M2 17h16M5 5v9M10 8v6M15 3v11" /></svg></button>
            <button title="Cách đều theo ngang (Shift+chọn từ 3 phần tử)" aria-label="Cách đều theo ngang" :disabled="selIds.length < 3" @click="alignElement('distH')"><svg viewBox="0 0 20 20"><path d="M3 4v12M10 4v12M17 4v12M3 10h14" /></svg></button>
            <button title="Cách đều theo dọc (Shift+chọn từ 3 phần tử)" aria-label="Cách đều theo dọc" :disabled="selIds.length < 3" @click="alignElement('distV')"><svg viewBox="0 0 20 20"><path d="M4 3h12M4 10h12M4 17h12M10 3v14" /></svg></button>
          </span>
          <span class="spacer"></span>
          <span class="status-hint">Kéo node để đổi cỡ · ↻ xoay · chuột phải mở menu · bấm đúp sửa chữ</span>
          <button class="btn panel-toggle" @click="showPanel = !showPanel"><span class="ms">tune</span> Định dạng</button>
        </div>
      </section>

      <!-- Panel phải định dạng -->
      <aside class="panel" :class="{ open: showPanel }">
        <div class="panel-body">
        <div v-show="panelTab==='layout'" class="layer-panel">
          <h3 class="sec">Danh sách lớp</h3>
          <p class="hint">Lớp trên cùng nằm đầu danh sách. Cầm kéo lớp lên/xuống để đổi thứ tự.</p>
          <div v-if="slide.els.length" class="layer-list">
            <div v-for="(e,i) in [...slide.els].reverse()" :key="e.id" class="layer-row" :class="{on:e.id===selId,dragging:dragLayerId===e.id,'drop-before':dropLayerId===e.id&&dropLayerBefore,'drop-after':dropLayerId===e.id&&!dropLayerBefore}" :data-layer-id="e.id" title="Cầm cả hàng kéo lên/xuống để đổi thứ tự lớp" @click="selId=e.id" @pointerdown="layerPointerDown(e.id,$event)">
              <span class="layer-grip" aria-hidden="true">⋮⋮</span>
              <span class="layer-index">{{ slide.els.length-i }}</span>
              <span class="layer-main"><b>{{ typeName(e.type) }}</b><small>{{ e.text ? e.text.slice(0,36) : (e.type==='shape' ? e.shape : e.type==='image' ? 'Ảnh' : '') }}</small></span>
              <span v-if="e.locked" class="layer-lock" title="Đang khóa">🔒</span>
              <button class="layer-btn" title="Đưa lớp lên" :disabled="i===0" @click.stop="selId=e.id;layer(1)">↑</button>
              <button class="layer-btn" title="Đưa lớp xuống" :disabled="i===slide.els.length-1" @click.stop="selId=e.id;layer(-1)">↓</button>
            </div>
          </div>
          <p v-else class="hint">Slide chưa có phần tử nào.</p>
        </div>
        <div v-show="panelTab==='design'">
        <p class="master-note">{{ currentLayoutNote }}</p>
        <h3 class="sec">Bố cục slide</h3>
        <label><select @change="applyLayout(($event.target as HTMLSelectElement).value)"><option value="">Gợi ý bố cục</option><option value="title">Trang bìa</option><option value="bullets">Tiêu đề + ý chính</option><option value="two">Hai cột</option><option value="quote">Câu trích dẫn lớn</option><option value="blank">Trống</option></select></label>
        <h3 class="sec">Đoạn văn giả</h3>
        <div class="row"><select v-model="loremLang"><option value="vi">Tiếng Việt</option><option value="ja">Tiếng Nhật</option></select><select v-model.number="loremCount"><option :value="1">1 đoạn</option><option :value="2">2 đoạn</option><option :value="3">3 đoạn</option><option :value="5">5 đoạn</option></select></div>
        <button class="btn wide" @click="addLorem(loremLang,loremCount)">＋ Chèn đoạn văn giả</button>
        <h3 class="sec">Tô nền</h3>
        <div class="bg-row"><select v-model="bgMode"><option value="color">Màu</option><option value="image">Ảnh</option></select><input type="color" v-model="slide.bg" /></div>
        <label v-if="bgMode==='image'" class="btn wide file-btn">Nền ảnh từ máy<input type="file" accept="image/*" hidden @change="setBgImage" /></label>
        <button v-if="slide.bgImage" class="btn wide" @click="slide.bgImage=''">Bỏ nền ảnh</button>
        <label class="check-row"><input type="checkbox" v-model="bgAll" /> Áp dụng nền cho tất cả</label>
        <button v-if="bgAll" class="btn wide" @click="applyBgAll">Áp nền này cho mọi slide</button>
        <div class="ratio-row"><select v-model="deckRatio"><option value="16:9">Màn rộng 16 : 9</option><option value="4:3">4 : 3</option><option value="16:10">16 : 10</option><option value="1:1">1 : 1</option></select><span>{{ ratioSize }}</span></div>
        <h3 class="sec">Slide Master &amp; bố cục</h3>
        <label>Bố cục của slide này<select :value="realSlide.layoutId || defaultLayoutId" @change="applyMasterLayout(($event.target as HTMLSelectElement).value, [cur])">
          <optgroup v-for="m in masters" :key="m.id" :label="m.name">
            <option v-for="l in m.layouts" :key="l.id" :value="l.id">{{ l.name }}{{ l.id === defaultLayoutId ? ' · Mặc định' : '' }}</option>
          </optgroup>
        </select></label>
        <label class="check-row"><input type="checkbox" :checked="!!realSlide.hideMaster" @change="pushHistory(); realSlide.hideMaster = ($event.target as HTMLInputElement).checked" /> Ẩn Slide Master ở slide này</label>
        <button class="btn wide" @click="openMasterEdit()">▦ Sửa Slide Master</button>
        <button class="btn wide" @click="setDefaultLayout(realSlide.layoutId || defaultLayoutId)">★ Đặt bố cục này làm mặc định</button>
        <label>Tên slide<input v-model="slide.title" /></label>
        <h3 class="sec">Chủ đề toàn cục <button class="sec-more" @click="panelTab='style'">Thêm ›</button></h3>
        <label>Font chữ:<select v-model="globalFont"><option v-for="f in fonts" :key="f" :value="f">{{ f === 'Segoe UI' ? 'Font mặc định' : f }}</option></select></label>
        <label class="color-row">Màu chữ: <input type="color" v-model="globalText" /></label>
        <label class="color-row">Màu nền: <input type="color" v-model="globalBg" /></label>
        <div class="color-row theme-colors"><span>Màu chủ đề:</span><div class="theme-sw"><button v-for="t in themes" :key="t.name" :title="t.name" :style="{ background: t.accent }" @click="applyTheme(t)"></button></div></div>
        <button class="btn wide" @click="applyGlobal">✓ Áp dụng chủ đề cho tất cả</button>
        <button class="btn wide" @click="unifyFont">✓ Đồng nhất font chữ toàn cục</button>
        <button class="btn wide" @click="applyGlobal">✓ Đổi font &amp; màu toàn bài</button>
        <h3 class="sec">Đổi màu đồng loạt</h3>
        <label class="color-row">Màu cũ: <input type="color" v-model="oldColor" /></label>
        <label class="color-row">Màu mới: <input type="color" v-model="newColor" /></label>
        <button class="btn wide" @click="swapColors">✓ Đổi đồng loạt</button>
        <h3 class="sec">Chuyển slide &amp; hiệu ứng</h3>
        <label>Hiệu ứng chuyển slide<select v-model="slide.transition"><option v-for="t in transitions" :key="t.value" :value="t.value">{{ t.label }}</option></select></label>
        <button class="btn wide" @click="applyTransitionAll">Áp hiệu ứng cho toàn bài</button>
        <label>Hiệu ứng phần tử<select :disabled="!selected" :value="selected?.anim || 'none'" @change="setAnim(($event.target as HTMLSelectElement).value)"><option v-for="a in animations" :key="a.value" :value="a.value">{{ a.label }}</option></select></label>
        <button class="btn wide" @click="checkDeck()">Kiểm tra lỗi slide</button>
        <div v-if="issues.length" class="issues"><b>{{ issues.length }} điểm cần xem:</b><ul><li v-for="(it,i) in issues" :key="i" @click="cur=it.slide">{{ it.text }}</li></ul></div>
        <p v-else-if="checked" class="hint">Không phát hiện lỗi rõ ràng.</p>
        </div>
        <template v-if="selected && (panelTab==='style' || panelTab==='position')">
          <h3>{{ panelTab==='style' ? 'Kiểu' : 'Vị trí' }} — {{ typeName(selected.type) }}</h3>
          <div v-if="panelTab==='position'" class="row"><button class="btn" :class="{ on: selected.locked }" @click="toggleLock">{{ selected.locked ? '🔓 Mở khóa phần tử' : '🔒 Khóa phần tử' }}</button></div>
          <div :class="{ 'locked-panel': selected.locked }">
          <template v-if="panelTab==='style'">
          <label v-if="selected.type === 'text' || selected.type === 'chart'">Nội dung<textarea v-model="selected.text" rows="3"></textarea></label>
          <label v-if="selected.type === 'table'">Dữ liệu bảng (mỗi dòng một hàng, cách nhau dấu |)<textarea :value="tableText" rows="5" @change="setTableText(($event.target as HTMLTextAreaElement).value)"></textarea></label>
          <label v-if="selected.type === 'chart'">Loại biểu đồ<select :value="chartKind(selected)" @change="setChartKind(($event.target as HTMLSelectElement).value)"><option v-for="c in chartItems" :key="c.k" :value="c.k">{{ c.label }}</option></select></label>
          <label v-if="selected.type === 'chart'">Dữ liệu biểu đồ (Nhãn: số, mỗi dòng một cột)<textarea :value="chartText" rows="5" @change="setChartText(($event.target as HTMLTextAreaElement).value)"></textarea></label>
          <template v-if="selected.type === 'image'">
            <h3>Cắt ảnh (%)</h3>
            <label>Cắt trên {{ Math.round(selected.cropTop || 0) }}%<input type="range" min="0" max="90" :value="selected.cropTop || 0" @input="setCrop('cropTop', $event)" /></label>
            <label>Cắt dưới {{ Math.round(selected.cropBottom || 0) }}%<input type="range" min="0" max="90" :value="selected.cropBottom || 0" @input="setCrop('cropBottom', $event)" /></label>
            <label>Cắt trái {{ Math.round(selected.cropLeft || 0) }}%<input type="range" min="0" max="90" :value="selected.cropLeft || 0" @input="setCrop('cropLeft', $event)" /></label>
            <label>Cắt phải {{ Math.round(selected.cropRight || 0) }}%<input type="range" min="0" max="90" :value="selected.cropRight || 0" @input="setCrop('cropRight', $event)" /></label>
            <button class="btn wide" @click="resetCrop">Đặt lại cắt ảnh (0%)</button>
          </template>
          <template v-if="selected.type === 'media'">
            <h3>Âm lượng clip</h3>
            <label>Âm lượng {{ selected.volume ?? 100 }}%<input type="range" min="0" max="300" step="5" :value="selected.volume ?? 100" @input="setMediaVolume(Number(($event.target as HTMLInputElement).value))" /></label>
            <div class="row">
              <button class="btn" @click="setMediaVolume(100)">100%</button>
              <button class="btn" @click="setMediaVolume(150)">150%</button>
              <button class="btn" @click="setMediaVolume(200)">200%</button>
              <button class="btn" @click="setMediaVolume(300)">300%</button>
            </div>
            <p class="hint">Trên 100% là khuếch đại như CapCut. Chuột phải vào clip → Lưu clip về PC sẽ xuất clip với âm lượng này (xuất chạy theo thời lượng clip).</p>
            <button v-if="selected.shape === 'video'" class="btn wide" @click="saveElementClip">Lưu clip về PC (âm lượng {{ selected.volume ?? 100 }}%)</button>
          </template>
          <label>Hiệu ứng phần tử<select :value="selected.anim || 'none'" @change="setAnim(($event.target as HTMLSelectElement).value)"><option v-for="a in animations" :key="a.value" :value="a.value">{{ a.label }}</option></select></label>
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
          </template>
          <template v-else>
          <label>Xoay {{ selected.rotate }}°<input type="range" min="-180" max="180" v-model.number="selected.rotate" /></label>
          <div class="grid2">
            <label>Rộng<input type="number" v-model.number="selected.w" /></label>
            <label>Cao<input type="number" v-model.number="selected.h" /></label>
            <label>X<input type="number" v-model.number="selected.x" /></label>
            <label>Y<input type="number" v-model.number="selected.y" /></label>
          </div>
          </template>
          <template v-if="panelTab==='style'">
          <h3>Viền &amp; bóng</h3>
          <label class="color-row">Màu viền <input type="color" v-model="selected.borderColor" /></label>
          <label>Độ dày viền {{ selected.borderWidth }}px<input type="range" min="0" max="12" step="0.5" v-model.number="selected.borderWidth" /></label>
          <label>Kiểu viền<select v-model="selected.borderStyle"><option value="solid">Liền</option><option value="dashed">Đứt nét</option><option value="dotted">Chấm</option><option value="double">Đôi</option></select></label>
          <div class="row"><button class="btn" :class="{ on: selected.shadow }" @click="selected.shadow = !selected.shadow">{{ selected.shadow ? '✓ Bóng đổ đang bật' : 'Bật bóng đổ' }}</button></div>
          </template>
          <template v-if="panelTab==='position'">
          <h3>Căn hàng trên slide</h3>
          <div class="align-grid">
            <button class="btn" title="Căn trái" @click="alignElement('left')">⇤ Trái</button>
            <button class="btn" title="Căn giữa ngang" @click="alignElement('centerH')">↔ Giữa</button>
            <button class="btn" title="Căn phải" @click="alignElement('right')">⇥ Phải</button>
            <button class="btn" title="Căn trên" @click="alignElement('top')">⤒ Trên</button>
            <button class="btn" title="Căn giữa dọc" @click="alignElement('middle')">↕ Giữa dọc</button>
            <button class="btn" title="Căn dưới" @click="alignElement('bottom')">⤓ Dưới</button>
          </div>
          <h3>Lớp &amp; thao tác</h3>
          <div class="row wrap">
            <button class="btn" @click="duplicateElement">⧉ Nhân bản</button>
            <button class="btn" @click="copyElement()">Sao chép</button>
            <button class="btn" @click="layer(1)">Đưa lên lớp</button>
            <button class="btn" @click="layer(-1)">Đưa xuống lớp</button>
            <button class="btn" @click="layerTo(1)">Lên trên cùng</button>
            <button class="btn" @click="layerTo(-1)">Xuống dưới cùng</button>
            <button class="btn danger" @click="deleteElement">🗑 Xóa phần tử</button>
          </div>
          </template>
          </div>
        </template>
        <p v-else-if="panelTab==='style'" class="hint">Bấm vào một phần tử trên slide để đổi font, màu, viền và bóng.</p>
        <p v-else-if="panelTab==='position'" class="hint">Bấm vào một phần tử trên slide để đổi vị trí, kích thước, góc xoay và thứ tự lớp.</p>
      </div></aside>
    </main>


    <div v-if="dialog" class="dialog-backdrop" @click.self="dialog=''"><div class="dialog">
      <button class="dialog-x" @click="dialog=''">×</button>
      <template v-if="dialog==='drive'"><h3>Mở từ Google Drive</h3><p v-if="!driveFiles.length" class="drive-empty">Chưa có file bài thuyết trình nào trên Drive.</p><div class="drive-list"><button v-for="f in driveFiles" :key="f.id" class="drive-row" @click="driveLoad(f)"><span class="file-ic ppt">P</span><span class="drive-meta"><b>{{ f.name }}</b><small>{{ f.modifiedTime }}</small></span><span class="ms drive-open">open_in_new</span></button></div></template>
      <template v-else-if="dialog==='history'"><h3>Lịch sử phiên bản</h3>
        <button class="btn wide" @click="saveVersion">+ Lưu phiên bản hiện tại</button>
        <div v-for="(v,i) in versions" :key="i" class="version-row"><span>{{ v.at }} · {{ v.title }}</span><button class="btn" @click="restoreVersion(i)">Khôi phục</button></div>
        <p v-if="!versions.length" class="hint">Chưa có phiên bản nào.</p></template>
      <template v-else-if="dialog==='find'"><h3>Tìm &amp; thay</h3>
        <label>Tìm<input v-model="findText" /></label><label>Thay bằng<input v-model="replaceText" /></label>
        <button class="btn primary wide" @click="findReplace">Thay tất cả trong bài</button></template>
      <template v-else-if="dialog==='selection'"><h3>Ngăn chọn — phần tử slide {{ cur+1 }}</h3>
        <div v-for="(e,i) in [...slide.els].reverse()" :key="e.id" class="version-row"><button class="btn wide" :class="{on:e.id===selId}" @click="selId=e.id">{{ slide.els.length-i }}. {{ typeName(e.type) }} {{ e.text.slice(0,28) }}</button></div></template>
      <template v-else-if="dialog==='tag'"><h3>Gắn nhãn loại slide</h3>
        <label>Nhãn<select v-model="slideTag"><option>Trang bìa</option><option>Nội dung</option><option>Biểu đồ</option><option>Bảng</option><option>Trích dẫn</option><option>Kết luận</option></select></label>
        <button class="btn primary wide" @click="tagSlide">Gắn nhãn</button></template>
      <template v-else-if="dialog==='shortcuts'"><h3>Thao tác nhanh / phím tắt</h3>
        <p class="hint shortcuts">Ctrl+Z/Y hoàn tác/làm lại · Ctrl+S lưu · Ctrl+D nhân bản · Ctrl+C/X/V chép/cắt/dán · Ctrl+M slide mới · Ctrl+F tìm &amp; thay · Ctrl+A chọn phần tử đầu · Delete xóa · PageUp/Down chuyển slide · F5 trình chiếu · Esc đóng</p></template>
      <template v-else-if="dialog==='imageUrl'"><h3>Ảnh từ link</h3>
        <form @submit.prevent="submitImageUrl"><label>Link ảnh<input v-model="urlInput" type="url" placeholder="https://…" autofocus /></label>
        <button class="btn primary wide" type="submit">Thêm ảnh</button></form></template>
      <template v-else-if="dialog==='mediaUrl'"><h3>Video / âm thanh từ link</h3>
        <form @submit.prevent="submitMediaUrl"><label>Link video hoặc âm thanh<input v-model="urlInput" type="url" placeholder="https://…" autofocus /></label>
        <button class="btn primary wide" type="submit">Chèn vào slide</button></form></template>
      <template v-else-if="dialog==='latex'"><h3>Nhập công thức LaTeX</h3>
        <form @submit.prevent="submitLatex"><label>Công thức<input v-model="latexInput" placeholder="Ví dụ: \frac{a}{b} + \sqrt{x}" autofocus /></label>
        <button class="btn primary wide" type="submit">Chèn công thức</button></form></template>
      <template v-else-if="dialog==='link'"><h3>Đặt liên kết</h3>
        <form @submit.prevent="submitLink"><label>Liên kết (để trống để gỡ)<input v-model="urlInput" type="text" placeholder="https://…" autofocus /></label>
        <button class="btn primary wide" type="submit">Lưu liên kết</button></form></template>
      <template v-else-if="dialog==='library'"><h3>Thư viện ảnh</h3>
        <div class="library-grid"><button v-for="u in libraryImages" :key="u" @click="addLibraryImage(u)"><img :src="u" alt="Ảnh thư viện"></button></div></template>
    </div></div>
    <div v-if="ctx" class="ctx-backdrop" @pointerdown="ctx = null" @contextmenu.prevent="ctx = null"></div>
    <div v-if="ctx" class="ctx-menu" :class="{ 'thumb-ctx-menu': ctx.kind === 'thumb', 'ctx-flip': ctx.flip }" :style="{ left: ctx.x + 'px', top: ctx.y + 'px' }" @pointerdown.stop @contextmenu.prevent>
      <template v-if="ctx.kind === 'thumb'">
        <button @click="ctx = null; cutSlides()">Cắt <small>Ctrl + X</small></button>
        <button @click="ctx = null; copySlides()">Sao chép <small>Ctrl + C</small></button>
        <button :disabled="!slideClipboard.length" @click="pasteSlides(ctx.slideIndex)">Dán <small>Ctrl + V</small></button>
        <button @click="ctx = null; selectAllSlides()">Chọn tất cả <small>Ctrl + A</small></button>
        <hr />
        <button @click="addSlide(ctx.slideIndex); ctx = null">Trang mới <small>Enter</small></button>
        <button @click="ctx = null; duplicateSelectedSlides()">Sao chép trang <small>Ctrl + D</small></button>
        <button @click="ctx = null; deleteSelectedSlides()">Xóa trang <small>Delete</small></button>
        <div class="ctx-submenu-wrap">
          <button class="ctx-submenu-btn" aria-haspopup="menu">Áp dụng Layout <span aria-hidden="true">›</span></button>
          <div class="ctx-submenu" role="menu">
            <template v-for="m in masters" :key="m.id">
              <div class="ctx-sub-head">{{ m.name }}</div>
              <button v-for="l in m.layouts" :key="l.id" @click="applyMasterLayout(l.id)">{{ slides[ctx.slideIndex]?.layoutId === l.id ? '✓ ' : '' }}{{ l.name }}{{ l.id === defaultLayoutId ? ' · Mặc định' : '' }}</button>
            </template>
          </div>
        </div>
        <button @click="addSection(ctx.slideIndex); ctx = null">Thêm mục</button>
        <button @click="pushHistory(); slides[ctx.slideIndex].hideMaster = !slides[ctx.slideIndex].hideMaster; ctx = null">{{ slides[ctx.slideIndex]?.hideMaster ? 'Hiện Slide Master' : 'Ẩn Slide Master' }}</button>
        <button @click="openMasterEdit(slides[ctx.slideIndex]?.layoutId)">▦ Slide Master &amp; Bố cục</button>
        <hr />
        <button @click="presentFrom(ctx.slideIndex)">Chiếu từ đây <small>Shift + F5</small></button>
      </template>
      <template v-else-if="ctx.elId && selected">
        <button @click="ctx = null; copyElement(true)">Cắt <small>Ctrl + X</small></button>
        <button @click="ctx = null; copyElement()">Sao chép <small>Ctrl + C</small></button>
        <button :disabled="!clipboard" @click="ctx = null; pasteElement()">Dán <small>Ctrl + V</small></button>
        <hr />
        <button @click="ctx = null; saveElementImage()">Lưu hình về PC</button>
        <button v-if="selected.type === 'media' && selected.shape === 'video'" @click="ctx = null; saveElementClip()">Lưu clip về PC</button>
        <label class="ctx-item">Chèn hình từ PC<input type="file" accept="image/*" hidden @change="ctx = null; addImageFile($event)" /></label>
        <hr />
        <div class="ctx-submenu-wrap">
          <button class="ctx-submenu-btn" aria-haspopup="menu">Căn giữa ngang <span aria-hidden="true">›</span></button>
          <div class="ctx-submenu" role="menu">
            <button @click="ctx = null; alignElement('left')">Căn trái</button>
            <button @click="ctx = null; alignElement('centerH')">Căn giữa ngang</button>
            <button @click="ctx = null; alignElement('right')">Căn phải</button>
          </div>
        </div>
        <div class="ctx-submenu-wrap">
          <button class="ctx-submenu-btn" aria-haspopup="menu">Căn giữa dọc <span aria-hidden="true">›</span></button>
          <div class="ctx-submenu" role="menu">
            <button @click="ctx = null; alignElement('top')">Căn trên</button>
            <button @click="ctx = null; alignElement('middle')">Căn giữa dọc</button>
            <button @click="ctx = null; alignElement('bottom')">Căn dưới</button>
          </div>
        </div>
        <hr />
        <div class="ctx-submenu-wrap">
          <button class="ctx-submenu-btn" aria-haspopup="menu">Đưa lên trên cùng <span aria-hidden="true">›</span></button>
          <div class="ctx-submenu" role="menu">
            <button @click="ctx = null; layer(1)">Đưa lên một lớp</button>
            <button @click="ctx = null; layerTo(1)">Đưa lên trên cùng</button>
          </div>
        </div>
        <div class="ctx-submenu-wrap">
          <button class="ctx-submenu-btn" aria-haspopup="menu">Đưa xuống dưới cùng <span aria-hidden="true">›</span></button>
          <div class="ctx-submenu" role="menu">
            <button @click="ctx = null; layer(-1)">Đưa xuống một lớp</button>
            <button @click="ctx = null; layerTo(-1)">Đưa xuống dưới cùng</button>
          </div>
        </div>
        <hr />
        <button @click="ctx = null; openLinkDialog()">Đặt liên kết</button>
        <button @click="ctx = null; openMenu = 'effect'">Hiệu ứng</button>
        <button @click="ctx = null; smoothElement()">{{ selected.smooth ? 'Bỏ làm mượt' : 'Làm mượt' }}</button>
        <button v-if="selected.shape === 'merged' && selected.parts?.length" @click="ctx = null; unmergeShapes()">Tách hình đã hợp nhất</button>
        <button @click="ctx = null; selectAllElements()">Chọn tất cả <small>Ctrl + A</small></button>
        <button @click="ctx = null; toggleLock()">{{ selected.locked ? 'Mở khóa' : 'Khóa' }} <small>Ctrl + L</small></button>
        <button class="ctx-danger" @click="ctx = null; deleteElement()">Xóa <small>Delete</small></button>
      </template>
      <template v-else>
        <button @click="ctx = null; addText(false)">+ Thêm hộp chữ</button>
        <button @click="ctx = null; addText(true)">+ Thêm tiêu đề</button>
        <button @click="ctx = null; openMenu = 'shapebar'">+ Thêm hình khối</button>
        <button @click="ctx = null; addTable()">+ Thêm bảng</button>
        <button @click="ctx = null; addChart()">+ Thêm biểu đồ</button>
        <hr />
        <button :disabled="!clipboard" @click="ctx = null; pasteElement()">Dán phần tử <small>Ctrl+V</small></button>
        <button @click="ctx = null; addSlide()">+ Thêm slide mới <small>Ctrl+M</small></button>
        <button @click="ctx = null; duplicateSlide()">⧉ Nhân bản slide</button><button @click="ctx=null;deleteSlide()">🗑 Xóa slide</button><button @click="ctx=null;dialog='tag'">⚑ Gắn nhãn slide</button><button @click="ctx=null;resetSlide()">↺ Đặt lại slide</button>
      </template>
    </div>

    <div v-if="masterCtx" class="ctx-backdrop" @pointerdown="masterCtx = null" @contextmenu.prevent="masterCtx = null"></div>
    <div v-if="masterCtx" class="ctx-menu master-ctx-menu" :style="{ left: masterCtx.x + 'px', top: masterCtx.y + 'px' }" @pointerdown.stop @contextmenu.prevent>
      <button @click="masterCtxDefault">Đặt làm mặc định</button>
      <button @click="masterCtxDuplicate">Nhân bản</button>
      <button @click="masterCtxRename">Đổi tên</button>
      <hr />
      <button class="ctx-danger" @click="masterCtxDelete">Xóa</button>
    </div>

    <div v-if="present" class="present" @click="presentNext">
      <div :key="cur + realSlide.transition" class="canvas present-canvas" :class="'trans-' + realSlide.transition" :style="slideStyle(realSlide)">
        <div v-for="e in masterElsFor(realSlide, cur)" :key="'m'+e.id" class="mini-el master-el" :style="elStyle(e)">
          <div v-if="e.type === 'text'" class="text-el" :style="textStyle(e)">{{ e.text }}</div>
          <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="shapeStyle(e)"><div v-for="part in e.parts || []" :key="part.id" class="merged-part" :style="partStyle(part)"></div></div>
          <img v-else-if="e.type === 'image'" class="img-el" :style="imgStyle(e)" :src="e.src" alt="" />
          <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }"><tbody><tr v-for="(row, r) in e.rows" :key="r"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0 }" :style="r === 0 ? { background: e.fill, color: '#fff' } : {}">{{ cell }}</td></tr></tbody></table>
          <div v-else-if="e.type === 'chart'" class="chart-el" v-html="chartSvg(e)"></div>
        </div>
        <div v-for="(e, ei) in realSlide.els" :key="e.id" class="el" :class="'anim-' + (e.anim || 'none')" :style="{ ...elStyle(e), animationDelay: (ei * 0.15) + 's', cursor: e.link ? 'pointer' : undefined }" @click="onPresentElClick($event, e)">
          <div v-if="e.type === 'text'" class="text-el" :style="textStyle(e)">{{ e.text }}</div>
          <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="shapeStyle(e)"><svg v-if="e.shape==='freehand'" class="freehand-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline :points="freehandPoints(e)" fill="none" :stroke="e.fill" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg><div v-for="part in e.parts || []" :key="part.id" class="merged-part" :style="partStyle(part)"></div></div>
          <img v-else-if="e.type === 'image'" class="img-el" :style="imgStyle(e)" :src="e.src" alt="" />
          <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }"><tbody><tr v-for="(row, r) in e.rows" :key="r"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0 }" :style="r === 0 ? { background: e.fill, color: '#fff' } : {}">{{ cell }}</td></tr></tbody></table>
          <div v-else-if="e.type === 'chart'" class="chart-el" v-html="chartSvg(e)"></div>
        </div>
      </div>
      <div class="present-bar" @click.stop>
        <button @click="presentPrev">‹ Trước</button><span>{{ cur + 1 }} / {{ slides.length }}</span>
        <button @click="presentNext">Tiếp ›</button><button @click="present = false">✕ Thoát (Esc)</button>
      </div>
      <p v-if="realSlide.notes" class="present-notes">{{ realSlide.notes }}</p>
    </div>

    <div class="print-area">
      <div v-for="(s, si) in slides" :key="s.id" class="print-slide canvas" :style="slideStyle(s)">
        <div v-for="e in masterElsFor(s, si)" :key="'m'+e.id" class="mini-el master-el" :style="elStyle(e)">
          <div v-if="e.type === 'text'" class="text-el" :style="textStyle(e)">{{ e.text }}</div>
          <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="shapeStyle(e)"><div v-for="part in e.parts || []" :key="part.id" class="merged-part" :style="partStyle(part)"></div></div>
          <img v-else-if="e.type === 'image'" class="img-el" :style="imgStyle(e)" :src="e.src" alt="" />
          <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }"><tbody><tr v-for="(row, r) in e.rows" :key="r"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0 }" :style="r === 0 ? { background: e.fill, color: '#fff' } : {}">{{ cell }}</td></tr></tbody></table>
          <div v-else-if="e.type === 'chart'" class="chart-el" v-html="chartSvg(e)"></div>
        </div>
        <div v-for="e in s.els" :key="e.id" class="el" :style="elStyle(e)">
          <div v-if="e.type === 'text'" class="text-el" :style="textStyle(e)">{{ e.text }}</div>
          <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="shapeStyle(e)"><svg v-if="e.shape==='freehand'" class="freehand-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline :points="freehandPoints(e)" fill="none" :stroke="e.fill" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg><div v-for="part in e.parts || []" :key="part.id" class="merged-part" :style="partStyle(part)"></div></div>
          <img v-else-if="e.type === 'image'" class="img-el" :style="imgStyle(e)" :src="e.src" alt="" />
          <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }"><tbody><tr v-for="(row, r) in e.rows" :key="r"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0 }" :style="r === 0 ? { background: e.fill, color: '#fff' } : {}">{{ cell }}</td></tr></tbody></table>
          <div v-else-if="e.type === 'chart'" class="chart-el" v-html="chartSvg(e)"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { aiSettings, aiStatus, askAiText } from '@/utils/ai'

defineEmits<{ home: [] }>()

type ElType = 'text' | 'shape' | 'image' | 'table' | 'chart' | 'media'
interface ChartDatum { label: string; value: number }
interface El {
  id: string; type: ElType; x: number; y: number; w: number; h: number
  text: string; src: string; shape: string; fill: string; color: string
  fontSize: number; fontFamily: string; bold: boolean; italic: boolean
  underline: boolean; strike?: boolean; highlight?: string; dir?: 'horizontal'|'vertical'; list?: 'none'|'bullet'|'number'; align: 'left' | 'center' | 'right' | 'justify'
  rows: string[][]; data: ChartDatum[]; opacity: number; rotate: number; anim: string
  borderColor: string; borderWidth: number; borderStyle: string; shadow: boolean; locked: boolean
  cropTop: number; cropRight: number; cropBottom: number; cropLeft: number
  link?: string; smooth?: boolean; points?: { x: number; y: number }[]; volume?: number
  parts?: El[]
}
type Transition = string
interface Slide { id: string; title: string; bg: string; bgImage?: string; notes: string; transition: Transition; els: El[]; section?: string; layoutId?: string; hideMaster?: boolean }
interface MasterLayout { id: string; name: string; els: El[] }
interface Master { id: string; name: string; els: El[]; layouts: MasterLayout[] }

const W = 960, H = 540
const uid = () => Math.random().toString(36).slice(2, 10)
const fonts = ['Segoe UI', 'Arial', 'Times New Roman', 'Be Vietnam Pro', 'Noto Sans', 'Noto Serif', 'Roboto', 'Open Sans', 'Montserrat', 'Georgia', 'Verdana', 'Tahoma', 'Courier New']
const palette = ['#091540', '#0037b0', '#38bdf8', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed', '#ec4899', '#ffffff', '#f8fafc', '#1a1b23', '#64748b']
const themes = [
  { name: 'Cobalt', bg: '#091540', text: '#ffffff', accent: '#38bdf8' },
  { name: 'Sáng', bg: '#ffffff', text: '#1a1b23', accent: '#0037b0' },
  { name: 'Xanh lá', bg: '#052e16', text: '#ffffff', accent: '#4ade80' },
  { name: 'Cam', bg: '#fff7ed', text: '#431407', accent: '#ea580c' },
  { name: 'Tím', bg: '#2e1065', text: '#ffffff', accent: '#c4b5fd' },
  { name: 'Tối sang', bg: '#111827', text: '#f9fafb', accent: '#d4af37' },
]

const CHART_KINDS = ['bar', 'hbar', 'line', 'area', 'pie', 'donut', 'scatter', 'radar', 'combo']
function clampCrop(v: unknown): number { const n = Number(v); return Number.isFinite(n) ? Math.min(90, Math.max(0, n)) : 0 }
function mkEl(partial: Partial<El>): El {
  return {
    id: uid(), type: 'text', x: 80, y: 80, w: 420, h: 70, text: '', src: '', shape: 'rect',
    fill: '#0037b0', color: '#1a1b23', fontSize: 28, fontFamily: 'Segoe UI', bold: false,
    italic: false, underline: false, strike: false, highlight: '', dir: 'horizontal', list: 'none', align: 'left', rows: [], data: [], opacity: 1, rotate: 0, anim: 'none',
    borderColor: '#333333', borderWidth: 0, borderStyle: 'solid', shadow: false, locked: false,
    cropTop: 0, cropRight: 0, cropBottom: 0, cropLeft: 0, link: '', smooth: false, points: [], parts: [], volume: 100,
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
  ['none','Không hiệu ứng'],['fade','Mờ dần (Fade)'],['push','Đẩy ngang (Push)'],['wipe','Lau màn (Wipe)'],['zoom','Phóng to (Zoom)'],['split','Tách đôi (Split)'],['cover','Che phủ (Cover)'],['uncover','Mở ra (Uncover)'],['blinds','Mành sáo (Blinds)'],['checker','Ô cờ (Checkerboard)'],['circle','Vòng tròn (Circle)'],['diamond','Kim cương (Diamond)'],['dissolve','Tan biến (Dissolve)'],['randomBar','Thanh ngẫu nhiên'],['wheel','Bánh xe (Wheel)'],['wedge','Nêm (Wedge)'],
].map(([value,label])=>({value,label}))
function mkSlide(title: string, bg = '#091540', els: El[] = []): Slide {
  return { id: uid(), title, bg, bgImage: '', notes: '', transition: 'fade', els, section: '', layoutId: '', hideMaster: false }
}
function defaultDeck(): Slide[] {
  // Bài mới: chỉ 1 slide trắng trống.
  return [mkSlide('Slide 1', '#ffffff', [])]
}
function normalizeEls(raw: unknown): El[] {
  return (Array.isArray(raw) ? raw : []).map((e: any) => mkEl({
        ...e, id: String(e?.id || uid()),
        shape: e?.type === 'chart' ? (CHART_KINDS.includes(e?.shape) ? e.shape : 'bar') : (e?.shape || 'rect'),
        cropTop: clampCrop(e?.cropTop), cropRight: clampCrop(e?.cropRight), cropBottom: clampCrop(e?.cropBottom), cropLeft: clampCrop(e?.cropLeft),
        rows: Array.isArray(e?.rows) ? e.rows.map((r: any) => (Array.isArray(r) ? r.map(String) : [String(r)])) : [],
        data: Array.isArray(e?.data) ? e.data.map((d: any) => ({ label: String(d?.label || ''), value: Number(d?.value) || 0 })) : [],
        parts: Array.isArray(e?.parts) ? e.parts.map((part: any) => mkEl({ ...part, id: String(part?.id || uid()), type: 'shape', parts: [] })) : [],
      }))
}
function normalize(raw: unknown): Slide[] | null {
  if (!Array.isArray(raw) || !raw.length) return null
  try {
    return raw.map((s: any) => {
      const els = normalizeEls(s?.els)
      const slide = mkSlide(String(s?.title || 'Slide'), String(s?.bg || '#ffffff'), els)
      slide.notes = String(s?.notes || ''); slide.bgImage = String(s?.bgImage || ''); slide.section = String(s?.section || ''); slide.layoutId = String(s?.layoutId || ''); slide.hideMaster = !!s?.hideMaster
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

function defaultMasters(): Master[] {
  return [{ id: uid(), name: 'Master 1', els: [], layouts: [{ id: uid(), name: 'Bố cục 1', els: [] }] }]
}
function normalizeMasters(raw: any): { masters: Master[]; defaultLayoutId: string } {
  // Dạng mới: masters cha-con. Dạng cũ: master {footer,showNumber} -> chân trang + số trang ở master cha.
  if (Array.isArray(raw?.masters) && raw.masters.length) {
    const masters: Master[] = raw.masters.map((m: any, mi: number) => ({
      id: String(m?.id || uid()), name: String(m?.name || ('Master ' + (mi + 1))), els: normalizeEls(m?.els),
      layouts: (Array.isArray(m?.layouts) && m.layouts.length ? m.layouts : [{ name: 'Bố cục 1', els: [] }]).map((l: any, li: number) => ({
        id: String(l?.id || uid()), name: String(l?.name || ('Bố cục ' + (li + 1))), els: normalizeEls(l?.els),
      })),
    }))
    const all = masters.flatMap(m => m.layouts.map(l => l.id))
    return { masters, defaultLayoutId: all.includes(raw?.defaultLayoutId) ? raw.defaultLayoutId : all[0] }
  }
  const masters = defaultMasters()
  if (raw?.master && typeof raw.master === 'object' && (raw.master.footer || raw.master.showNumber)) {
    if (raw.master.footer) masters[0].els.push(mkEl({ text: String(raw.master.footer), x: 64, y: 500, w: 620, h: 28, fontSize: 14, color: '#64748b' }))
    if (raw.master.showNumber) masters[0].els.push(mkEl({ text: '{{page}} / {{total}}', x: 800, y: 500, w: 110, h: 28, fontSize: 14, color: '#64748b', align: 'right' }))
  }
  return { masters, defaultLayoutId: masters[0].layouts[0].id }
}
function loadMasters() {
  try { return normalizeMasters(JSON.parse(localStorage.getItem('office-slides-new-v2') || 'null')) }
  catch { return normalizeMasters(null) }
}
const deckTitle = ref(localStorage.getItem('office-slides-new-title') || 'Bài thuyết trình chưa đặt tên')
const slides = ref<Slide[]>(loadDeck())
const loadedMaster = loadMasters()
const masters = ref<Master[]>(loadedMaster.masters)
const defaultLayoutId = ref(loadedMaster.defaultLayoutId)
const masterMode = ref(false)
const editingMasterId = ref(masters.value[0]?.id || '')
const editingLayoutId = ref<string | null>(null)
const renamingId = ref('')
const masterCtx = ref<{ x: number; y: number; masterId: string; layoutId: string | null } | null>(null)
const MASTER_LIBRARY_KEY = 'office-master-library-v1'
function loadMasterLibrary(): Master[] {
  try {
    const raw = JSON.parse(localStorage.getItem(MASTER_LIBRARY_KEY) || '[]')
    if (!Array.isArray(raw)) return []
    return normalizeMasters({ masters: raw }).masters
  } catch { return [] }
}
const masterLibrary = ref<Master[]>(loadMasterLibrary())
function persistMasterLibrary() {
  try { localStorage.setItem(MASTER_LIBRARY_KEY, JSON.stringify(masterLibrary.value)) }
  catch { flash('Thư viện chung đầy, không lưu thêm được master.') }
}
slides.value.forEach(s => { if (!s.layoutId) s.layoutId = defaultLayoutId.value })
const cur = ref(0)
const selId = ref('')
const selIds = ref<string[]>([]) // Shift+click: chọn nhiều đối tượng
watch(selId, id => { if (!id) selIds.value = []; else if (!selIds.value.includes(id)) selIds.value = [id] })
const dragLayerId = ref('')
const dropLayerId = ref('')
const dropLayerBefore = ref(true)
const dragSlideIdx = ref(-1)
const dropSlideIdx = ref(-1)
const dropSlideBefore = ref(true)
const present = ref(false)
const showAi = ref(false)
const aiPrompt = ref('')
const aiCount = ref(8)
const aiStyle = ref(localStorage.getItem('office-ai-style') || 'xanh')
const aiBusy = ref(false)
const notice = ref('')
const savedAt = ref('')
const driveStatus = ref(localStorage.getItem('office-drive-file-id') ? 'Drive: đã kết nối trước đó' : 'Drive chưa lưu')
const driveAuto = ref(localStorage.getItem('office-drive-auto')==='1')
const driveEmail = ref(localStorage.getItem('pptist_drive_account_hint')||'')
const driveFiles = ref<{id:string;name:string;modifiedTime:string}[]>([])
const shapeKind = ref('rect')
const drawKind = ref('') // '' | tên shape | 'line' | 'freehand': đang chờ kéo vẽ trên slide
const drawLineKind = ref('line')
const allSel = ref(false)
const dialog = ref('')
const editingId = ref('')
const urlInput = ref('')
const latexInput = ref('')
const findText = ref(''); const replaceText = ref('')
const aiLong = ref(''); const aiMode = ref('topic')
const tableHover = ref({r:3,c:3})
const versions = ref<{at:string;title:string;data:string}[]>(JSON.parse(localStorage.getItem('office-slides-versions')||'[]'))
const slideTag = ref('')
const grayMode = ref(false)

const openMenu = ref('')
function toggleMenu(m: string) { openMenu.value = openMenu.value === m ? '' : m }
const shapeGroups = [
  { name: 'Hình chữ nhật', items: [
    ['rect','Chữ nhật'],['round','Bo góc'],['snip1','Cắt 1 góc'],['round1','Bo 1 góc'],['snip2','Cắt 2 góc'],['round2','Bo 2 góc'],['snipRound','Cắt + bo góc'],['plaque','Bảng tên'],['frame','Khung'],
  ].map(([k,label])=>({k,label})) },
  { name: 'Hình thường dùng', items: [
    ['circle','Tròn'],['triangle','Tam giác'],['rightTriangle','Tam giác vuông'],['isoTriangle','Tam giác cân'],['parallelogram','Bình hành'],['trapezoid','Hình thang'],['diamond','Kim cương'],['pentagon','Ngũ giác nhà'],['chevron','Mũi tên chevron'],
    ['arc','Cung'],['blockArc','Cung khối'],['donut','Vành khuyên'],['pie','Quạt'],['chord','Dây cung'],['teardrop','Giọt nước'],['halfFrame','Nửa khung'],['corner','Góc L'],['diagStripe','Sọc chéo'],
    ['hexagon','Lục giác'],['octagon','Bát giác'],['ellipse','Elip'],['oval','Bầu dục'],['roundSame','Bo góc đối'],['can','Hình trụ'],['cube','Khối hộp'],['foldedCorner','Gấp góc'],['bevel','Vát cạnh'],
    ['smiley','Mặt cười'],['heart','Trái tim'],['lightning','Tia sét'],['sun','Mặt trời'],['moon','Mặt trăng'],['cloud','Đám mây'],['star4','Sao 4 cánh'],['star5','Sao 5 cánh'],['star6','Sao 6 cánh'],
    ['cross','Chữ thập'],['plus','Dấu cộng'],['minus','Dấu trừ'],['multiply','Dấu nhân'],['divide','Dấu chia'],['equal','Dấu bằng'],['notEqual','Khác'],['prohibit','Cấm'],['donut2','Vòng tròn'],
    ['pentagonRegular','Ngũ giác đều'],['heptagon','Thất giác'],['decagon','Thập giác'],['dodecagon','Mười hai giác'],['star7','Sao 7 cánh'],['star8','Sao 8 cánh'],['star12','Sao 12 cánh'],['star16','Sao 16 cánh'],['star24','Sao 24 cánh'],
    ['frame2','Khung đôi'],['corner2','Góc đôi'],['plaque2','Bảng tên đôi'],['teardrop2','Giọt nước ngược'],['diagCross','Chéo góc'],['rightAngle','Góc vuông'],['trapezoid2','Hình thang ngược'],['parallelogram2','Bình hành ngược'],['diamondThin','Kim cương mỏng'],
  ].map(([k,label])=>({k,label})) },
  { name: 'Mũi tên', items: [
    ['arrowUp','Lên'],['arrowDown','Xuống'],['arrowLeft','Trái'],['arrow','Phải'],['arrowLR','Trái phải'],['arrowUD','Lên xuống'],['arrow4','Bốn hướng'],['arrowBent','Cong'],['arrowUTurn','Quay đầu'],
    ['arrowStriped','Sọc'],['arrowNotched','Khuyết'],['arrowPentagon','Ngũ giác'],['arrowChevron','Chevron'],['arrowRightAngle','Góc vuông'],['arrowCurvedUp','Cong lên'],['arrowCurvedDown','Cong xuống'],['arrowSwoosh','Lượn'],['arrowCircular','Tròn'],
    ['arrowDiagUp','Chéo lên'],['arrowDiagDown','Chéo xuống'],['arrowLeftUp','Trái lên'],['arrowRightDown','Phải xuống'],['arrowUpRight','Lên phải'],['arrowDownLeft','Xuống trái'],['arrowSplit','Chia đôi'],['arrowMerge','Gộp'],['arrowLoop','Vòng lặp'],
  ].map(([k,label])=>({k,label})) },
  { name: 'Hình khác', items: [
    ['callout','Hộp thoại'],['calloutRound','Thoại bo góc'],['calloutOval','Thoại bầu dục'],['calloutCloud','Thoại mây'],['wave','Sóng'],['doubleWave','Sóng đôi'],['scrollH','Cuộn ngang'],['scrollV','Cuộn dọc'],['ribbon','Ruy băng'],
    ['calloutLine','Thoại đường kẻ'],['calloutDown','Thoại xuống'],['calloutRight','Thoại phải'],['explosion','Nổ'],['burst','Tỏa sáng'],['ribbon2','Ruy băng đôi'],['wave2','Sóng dọc'],['scrollDiag','Cuộn chéo'],['banner','Băng rôn'],
  ].map(([k,label])=>({k,label})) },
]
const shapeClips: Record<string,string> = {
  snip1:'polygon(12% 0,100% 0,100% 100%,0 100%,0 18%)', round1:'polygon(0 0,100% 0,100% 100%,0 100%)', snip2:'polygon(12% 0,88% 0,100% 18%,100% 100%,0 100%,0 18%)', round2:'polygon(0 0,100% 0,100% 100%,0 100%)', snipRound:'polygon(12% 0,100% 0,100% 82%,88% 100%,0 100%,0 18%)', plaque:'polygon(8% 0,92% 0,100% 12%,100% 88%,92% 100%,8% 100%,0 88%,0 12%)', frame:'polygon(0 0,100% 0,100% 100%,0 100%,0 0,12% 12%,12% 88%,88% 88%,88% 12%,12% 12%)',
  triangle:'polygon(50% 0,100% 100%,0 100%)', rightTriangle:'polygon(0 0,100% 100%,0 100%)', isoTriangle:'polygon(50% 0,100% 100%,0 100%)', parallelogram:'polygon(22% 0,100% 0,78% 100%,0 100%)', trapezoid:'polygon(22% 0,78% 0,100% 100%,0 100%)', diamond:'polygon(50% 0,100% 50%,50% 100%,0 50%)', pentagon:'polygon(50% 0,100% 38%,100% 100%,0 100%,0 38%)', chevron:'polygon(0 0,70% 0,100% 50%,70% 100%,0 100%,30% 50%)',
  arc:'polygon(50% 0,100% 50%,82% 50%,50% 18%,18% 50%,0 50%)', blockArc:'polygon(50% 0,100% 60%,78% 60%,50% 28%,22% 60%,0 60%)', donut:'polygon(50% 0,100% 50%,50% 100%,0 50%,50% 30%,72% 50%,50% 70%,28% 50%)', donut2:'polygon(50% 0,100% 50%,50% 100%,0 50%,50% 30%,72% 50%,50% 70%,28% 50%)', pie:'polygon(50% 50%,50% 0,100% 50%,50% 100%,0 50%)', chord:'polygon(15% 15%,85% 15%,100% 85%,0 85%)', teardrop:'polygon(50% 0,100% 55%,82% 100%,18% 100%,0 55%)', halfFrame:'polygon(0 0,100% 0,100% 22%,22% 22%,22% 100%,0 100%)', corner:'polygon(0 0,45% 0,45% 55%,100% 55%,100% 100%,0 100%)', diagStripe:'polygon(0 78%,78% 0,100% 0,22% 100%,0 100%)',
  hexagon:'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)', octagon:'polygon(30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%)', can:'polygon(0 12%,50% 0,100% 12%,100% 88%,50% 100%,0 88%)', cube:'polygon(22% 0,100% 0,100% 78%,78% 100%,0 100%,0 22%)', foldedCorner:'polygon(0 0,78% 0,100% 22%,100% 100%,0 100%)', bevel:'polygon(12% 12%,88% 12%,100% 50%,88% 88%,12% 88%,0 50%)',
  heart:'polygon(50% 100%,0 42%,12% 8%,38% 4%,50% 22%,62% 4%,88% 8%,100% 42%)', lightning:'polygon(58% 0,18% 56%,44% 56%,34% 100%,84% 40%,56% 40%)', sun:'polygon(50% 0,60% 28%,88% 12%,78% 40%,100% 50%,78% 60%,88% 88%,60% 72%,50% 100%,40% 72%,12% 88%,22% 60%,0 50%,22% 40%,12% 12%,40% 28%)', moon:'polygon(78% 4%,38% 22%,28% 58%,48% 92%,78% 98%,44% 100%,12% 78%,6% 38%,34% 8%)', cloud:'polygon(24% 82%,8% 64%,18% 42%,38% 34%,52% 16%,76% 22%,88% 42%,98% 60%,86% 82%)', star4:'polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)', star5:'polygon(50% 0,62% 36%,100% 36%,69% 59%,81% 100%,50% 74%,19% 100%,31% 59%,0 36%,38% 36%)', star6:'polygon(50% 0,64% 30%,96% 24%,76% 50%,96% 76%,64% 70%,50% 100%,36% 70%,4% 76%,24% 50%,4% 24%,36% 30%)',
  cross:'polygon(36% 0,64% 0,64% 36%,100% 36%,100% 64%,64% 64%,64% 100%,36% 100%,36% 64%,0 64%,0 36%,36% 36%)', plus:'polygon(36% 0,64% 0,64% 36%,100% 36%,100% 64%,64% 64%,64% 100%,36% 100%,36% 64%,0 64%,0 36%,36% 36%)', minus:'polygon(0 40%,100% 40%,100% 60%,0 60%)', multiply:'polygon(18% 0,50% 32%,82% 0,100% 18%,68% 50%,100% 82%,82% 100%,50% 68%,18% 100%,0 82%,32% 50%,0 18%)', divide:'polygon(42% 0,58% 0,58% 22%,42% 22%,0 40%,100% 40%,100% 60%,0 60%,42% 78%,58% 78%,58% 100%,42% 100%)', equal:'polygon(0 28%,100% 28%,100% 44%,0 44%,0 56%,100% 56%,100% 72%,0 72%)', notEqual:'polygon(0 28%,42% 28%,58% 0,72% 0,58% 28%,100% 28%,100% 44%,48% 44%,34% 72%,20% 72%,34% 44%,0 44%,0 56%,100% 56%,100% 72%,0 72%)', prohibit:'polygon(50% 0,100% 50%,50% 100%,0 50%,50% 16%,84% 50%,50% 84%,16% 50%)', smiley:'polygon(50% 0,100% 50%,50% 100%,0 50%)',
  arrow:'polygon(0 35%,65% 35%,65% 10%,100% 50%,65% 90%,65% 65%,0 65%)', arrowLeft:'polygon(100% 35%,35% 35%,35% 10%,0 50%,35% 90%,35% 65%,100% 65%)', arrowUp:'polygon(35% 100%,35% 35%,10% 35%,50% 0,90% 35%,65% 35%,65% 100%)', arrowDown:'polygon(35% 0,65% 0,65% 65%,90% 65%,50% 100%,10% 65%,35% 65%)', arrowLR:'polygon(0 50%,22% 18%,22% 36%,78% 36%,78% 18%,100% 50%,78% 82%,78% 64%,22% 64%,22% 82%)', arrowUD:'polygon(50% 0,82% 22%,64% 22%,64% 78%,82% 78%,50% 100%,18% 78%,36% 78%,36% 22%,18% 22%)', arrow4:'polygon(50% 0,66% 24%,82% 24%,82% 42%,100% 50%,82% 66%,82% 76%,66% 76%,50% 100%,34% 76%,18% 76%,18% 58%,0 50%,18% 34%,18% 24%,34% 24%)', arrowBent:'polygon(0 62%,62% 62%,62% 28%,100% 58%,62% 92%,62% 80%,0 80%)', arrowUTurn:'polygon(24% 100%,24% 36%,8% 36%,38% 0,68% 36%,52% 36%,52% 72%,78% 72%,78% 100%)', arrowStriped:'polygon(0 38%,18% 38%,18% 62%,0 62%,28% 38%,46% 38%,46% 62%,28% 62%,56% 38%,56% 14%,100% 50%,56% 86%,56% 62%)', arrowNotched:'polygon(0 32%,62% 32%,62% 8%,100% 50%,62% 92%,62% 68%,0 68%,18% 50%)', arrowPentagon:'polygon(0 22%,68% 22%,100% 50%,68% 78%,0 78%)', arrowChevron:'polygon(0 22%,58% 22%,100% 50%,58% 78%,0 78%,34% 50%)', arrowRightAngle:'polygon(0 62%,62% 62%,62% 22%,100% 52%,62% 88%,62% 80%,0 80%)', arrowCurvedUp:'polygon(18% 100%,42% 44%,18% 44%,58% 0,96% 44%,70% 44%,58% 100%)', arrowCurvedDown:'polygon(18% 0,58% 0,70% 56%,96% 56%,58% 100%,18% 56%,42% 56%)', arrowSwoosh:'polygon(0 72%,58% 30%,52% 8%,100% 42%,52% 82%,58% 58%,0 92%)', arrowCircular:'polygon(78% 8%,96% 42%,74% 42%,62% 24%,30% 34%,24% 72%,58% 88%,92% 72%,100% 100%,42% 100%,4% 70%,16% 22%)',
  callout:'polygon(0 0,100% 0,100% 76%,38% 76%,18% 100%,18% 76%,0 76%)', calloutRound:'polygon(0 0,100% 0,100% 76%,38% 76%,18% 100%,18% 76%,0 76%)', calloutOval:'polygon(50% 0,100% 36%,82% 76%,38% 76%,18% 100%,22% 72%,0 36%)', calloutCloud:'polygon(24% 76%,6% 56%,18% 34%,40% 28%,56% 10%,80% 20%,92% 44%,82% 76%,38% 76%,18% 100%,20% 76%)', wave:'polygon(0 34%,22% 16%,44% 34%,66% 52%,88% 34%,100% 44%,100% 78%,78% 62%,56% 78%,34% 96%,12% 78%,0 66%)', doubleWave:'polygon(0 28%,22% 10%,44% 28%,66% 46%,88% 28%,100% 38%,100% 82%,78% 66%,56% 82%,34% 100%,12% 82%,0 72%)', scrollH:'polygon(8% 12%,92% 12%,100% 32%,92% 88%,8% 88%,0 68%)', scrollV:'polygon(12% 8%,88% 0,88% 92%,68% 100%,12% 92%,0 32%)', ribbon:'polygon(0 22%,18% 34%,18% 18%,82% 18%,82% 34%,100% 22%,92% 58%,100% 82%,82% 70%,82% 82%,18% 82%,18% 70%,0 82%,8% 58%)',
  pentagonRegular:'polygon(50% 2%,98% 38%,80% 98%,20% 98%,2% 38%)', heptagon:'polygon(50% 2%,86% 20%,98% 58%,76% 94%,24% 94%,2% 58%,14% 20%)', decagon:'polygon(50% 2%,79% 10%,98% 35%,98% 65%,79% 90%,50% 98%,21% 90%,2% 65%,2% 35%,21% 10%)', dodecagon:'polygon(50% 2%,75% 8%,92% 25%,98% 50%,92% 75%,75% 92%,50% 98%,25% 92%,8% 75%,2% 50%,8% 25%,25% 8%)',
  star7:'polygon(50% 0,61% 32%,94% 20%,74% 48%,100% 66%,66% 66%,74% 100%,50% 76%,26% 100%,34% 66%,0 66%,26% 48%,6% 20%,39% 32%)', star8:'polygon(50% 0,61% 32%,88% 12%,68% 40%,100% 50%,68% 60%,88% 88%,61% 68%,50% 100%,39% 68%,12% 88%,32% 60%,0 50%,32% 40%,12% 12%,39% 32%)', star12:'polygon(50% 0,58% 28%,82% 10%,72% 38%,100% 34%,78% 54%,98% 72%,70% 68%,76% 96%,56% 74%,50% 100%,44% 74%,24% 96%,30% 68%,2% 72%,22% 54%,0 34%,28% 38%,18% 10%,42% 28%)', star16:'polygon(50% 0,56% 26%,74% 8%,68% 34%,92% 24%,78% 46%,100% 50%,78% 56%,92% 78%,68% 68%,74% 94%,56% 76%,50% 100%,44% 76%,26% 94%,32% 68%,8% 78%,22% 56%,0 50%,22% 46%,8% 24%,32% 34%,26% 8%,44% 26%)', star24:'polygon(50% 0,55% 24%,68% 6%,66% 30%,86% 16%,76% 38%,98% 34%,82% 50%,98% 66%,76% 62%,86% 84%,66% 70%,68% 94%,55% 76%,50% 100%,45% 76%,32% 94%,34% 70%,14% 84%,24% 62%,2% 66%,18% 50%,2% 34%,24% 38%,14% 16%,34% 30%,32% 6%,45% 24%)',
  frame2:'polygon(0 0,100% 0,100% 100%,0 100%,0 0,10% 10%,10% 90%,90% 90%,90% 10%,10% 10%,10% 10,20% 20%,20% 80%,80% 80%,80% 20%,20% 20%)', corner2:'polygon(0 0,58% 0,58% 42%,100% 42%,100% 100%,0 100%,0 0,18% 18%,18% 82%,82% 82%,82% 60%,40% 60%,40% 18%,18% 18%)', plaque2:'polygon(14% 0,86% 0,100% 14%,100% 86%,86% 100%,14% 100%,0 86%,0 14%,14% 14%,86% 14%,86% 86%,14% 86%)', teardrop2:'polygon(50% 100%,0 45%,18% 0,82% 0,100% 45%)', diagCross:'polygon(0 0,22% 0,50% 28%,78% 0,100% 0,100% 22%,72% 50%,100% 78%,100% 100%,78% 100%,50% 72%,22% 100%,0 100%,0 78%,28% 50%,0 22%)', rightAngle:'polygon(0 0,36% 0,36% 64%,100% 64%,100% 100%,0 100%)', trapezoid2:'polygon(0 0,100% 0,78% 100%,22% 100%)', parallelogram2:'polygon(0 0,78% 0,100% 100%,22% 100%)', diamondThin:'polygon(50% 0,72% 50%,50% 100%,28% 50%)',
  arrowDiagUp:'polygon(18% 82%,62% 38%,44% 38%,82% 0,100% 44%,62% 44%,36% 82%)', arrowDiagDown:'polygon(18% 18%,62% 62%,44% 62%,82% 100%,100% 56%,62% 56%,36% 18%)', arrowLeftUp:'polygon(82% 82%,38% 38%,56% 38%,18% 0,0 44%,38% 44%,64% 82%)', arrowRightDown:'polygon(18% 18%,62% 62%,44% 62%,82% 100%,100% 56%,62% 56%,36% 18%)', arrowUpRight:'polygon(18% 100%,18% 38%,0 38%,38% 0,76% 38%,58% 38%,58% 62%,100% 62%,100% 100%)', arrowDownLeft:'polygon(82% 0,82% 62%,100% 62%,62% 100%,24% 62%,42% 62%,42% 38%,0 38%,0 0)', arrowSplit:'polygon(38% 100%,38% 58%,14% 34%,0 48%,38% 8%,62% 48%,48% 34%,62% 58%,62% 100%)', arrowMerge:'polygon(38% 0,62% 0,62% 42%,86% 66%,100% 52%,62% 92%,24% 52%,38% 66%)', arrowLoop:'polygon(72% 6%,94% 34%,70% 34%,58% 20%,32% 30%,28% 66%,56% 82%,88% 68%,96% 96%,38% 96%,6% 66%,18% 20%)',
  calloutLine:'polygon(0 0,100% 0,100% 70%,30% 70%,12% 100%,14% 70%,0 70%)', calloutDown:'polygon(0 0,100% 0,100% 72%,62% 72%,50% 100%,38% 72%,0 72%)', calloutRight:'polygon(0 0,76% 0,76% 38%,100% 50%,76% 62%,76% 100%,0 100%)', explosion:'polygon(50% 0,58% 26%,84% 8%,74% 34%,100% 38%,80% 54%,98% 76%,70% 68%,72% 98%,54% 76%,38% 100%,36% 70%,8% 84%,24% 58%,0 44%,28% 38%,14% 12%,40% 28%)', burst:'polygon(50% 0,57% 30%,80% 12%,70% 40%,100% 50%,70% 60%,80% 88%,57% 70%,50% 100%,43% 70%,20% 88%,30% 60%,0 50%,30% 40%,20% 12%,43% 30%)', ribbon2:'polygon(0 16%,20% 28%,20% 12%,80% 12%,80% 28%,100% 16%,90% 50%,100% 84%,80% 72%,80% 88%,20% 88%,20% 72%,0 84%,10% 50%)', wave2:'polygon(34% 0,52% 22%,34% 44%,16% 66%,34% 88%,44% 100%,78% 100%,62% 78%,78% 56%,94% 34%,78% 12%,66% 0)', scrollDiag:'polygon(16% 4%,92% 16%,84% 92%,8% 80%)', banner:'polygon(0 18%,100% 18%,88% 50%,100% 82%,0 82%,12% 50%)',
}
function shapeIconStyle(k: string) { return { clipPath: shapeClips[k], borderRadius: k==='round'||k==='round1'||k==='round2'||k==='calloutRound' ? '28%' : ['circle','ellipse','oval','smiley'].includes(k) ? '50%' : '2px' } }
function shapeIconPoints(k: string) { const c = shapeClips[k] || ''; const m = c.match(/polygon\(([^)]+)\)/); if (!m) return '8,8 92,8 92,92 8,92'; return m[1].split(',').map(pt => pt.trim().replace(/%/g,'').split(/\s+/).join(',')).join(' ') }
const lineItems = [{k:'line',label:'Đường thẳng'},{k:'arrowLine',label:'Đường mũi tên'},{k:'dashed',label:'Đường đứt nét'},{k:'double',label:'Đường đôi'},{k:'elbow',label:'Đường gấp khúc'}]
const tableSizes = [{r:2,c:2,label:'2 hàng × 2 cột'},{r:3,c:3,label:'3 hàng × 3 cột'},{r:4,c:3,label:'4 hàng × 3 cột'},{r:5,c:4,label:'5 hàng × 4 cột'},{r:6,c:5,label:'6 hàng × 5 cột'}]
const chartItems = [{k:'bar',label:'Cột dọc',icon:'bar_chart'},{k:'hbar',label:'Cột ngang',icon:'align_horizontal_left'},{k:'line',label:'Đường',icon:'show_chart'},{k:'area',label:'Vùng',icon:'area_chart'},{k:'pie',label:'Tròn',icon:'pie_chart'},{k:'donut',label:'Vành khuyên',icon:'donut_large'},{k:'scatter',label:'Phân tán',icon:'scatter_plot'},{k:'radar',label:'Radar',icon:'radar'},{k:'combo',label:'Kết hợp cột + đường',icon:'stacked_bar_chart'}]
const formulaItems = ['E = mc²','a² + b² = c²','x = (−b ± √Δ) / 2a','S = πr²','∫ f(x) dx','∑ xᵢ / n','v = s / t','F = m × a']
const symbolItems = 'Ω π √ ∞ ∑ ∫ Δ α β γ θ λ μ σ φ ° ± × ÷ ≤ ≥ ≠ ≈ → ← ↑ ↓ ↔ ★ ♥ ● ■ ▲ ◆ ✓ ✗ ☀ ☁ ⚡ ✈ ☎ ✉ ⚙'.split(' ')
const pptxBusy = ref(false)
const showPanel = ref(false)
const panelTab = ref('design')
const loremLang = ref('vi')
const loremCount = ref(1)
const zoom = ref(84)
const bgMode = ref('color')
const bgAll = ref(false)
const globalFont = ref('Segoe UI')
const globalText = ref('#333333')
const globalBg = ref('#ffffff')
const oldColor = ref('#0037b0')
const newColor = ref('#4182e0')
const notesRef = ref<HTMLTextAreaElement | null>(null)
const ratioSize = computed(() => ({ '16:9': '1280 × 720', '4:3': '1024 × 768', '16:10': '1280 × 800', '1:1': '960 × 960' } as Record<string,string>)[deckRatio.value] || '1280 × 720')
function focusNotes() { notesRef.value?.focus() }
function applyBgAll() { pushHistory(); slides.value.forEach(x => { x.bg = slide.value.bg; x.bgImage = slide.value.bgImage }) }
function applyGlobal() { pushHistory(); slides.value.forEach(x => { x.bg = globalBg.value; x.els.forEach(e => { e.fontFamily = globalFont.value; if (e.type === 'text' || e.type === 'chart' || e.type === 'table') e.color = globalText.value }) }) }
function unifyFont() { pushHistory(); slides.value.forEach(x => x.els.forEach(e => { e.fontFamily = globalFont.value })) }
function swapColors() { pushHistory(); const o = oldColor.value.toLowerCase(); slides.value.forEach(x => { if (x.bg.toLowerCase() === o) x.bg = newColor.value; x.els.forEach(e => { if (e.fill.toLowerCase() === o) e.fill = newColor.value; if (e.color.toLowerCase() === o) e.color = newColor.value; if (e.borderColor.toLowerCase() === o) e.borderColor = newColor.value }) }) }
const deckRatio = ref(localStorage.getItem('office-slides-ratio') || '16:9')
const issues = ref<{ slide: number; text: string }[]>([])
const checked = ref(false)
const animations = [
  ['none','Không hiệu ứng'],['fade','Vào: Hiện dần'],['fly','Vào: Bay vào'],['zoom','Vào: Phóng to'],['bounce','Vào: Nảy lên'],['wipeIn','Vào: Lau vào'],['splitIn','Vào: Tách vào'],
  ['pulse','Nhấn mạnh: Nhịp đập'],['spin','Nhấn mạnh: Xoay'],['grow','Nhấn mạnh: Lớn dần'],['teeter','Nhấn mạnh: Lắc nhẹ'],['flash','Nhấn mạnh: Nhấp nháy'],
  ['fadeOut','Ra: Mờ đi'],['flyOut','Ra: Bay ra'],['shrink','Ra: Thu nhỏ'],['sink','Ra: Chìm xuống'],
].map(([value,label])=>({value,label}))
const ratioNum = computed(() => ({ '16:9': 16/9, '4:3': 4/3, '16:10': 16/10, '1:1': 1 } as Record<string, number>)[deckRatio.value] || 16/9)
function slideStyle(s: Slide) {
  return { background: s.bg, backgroundImage: s.bgImage ? `url(${s.bgImage})` : undefined, backgroundSize: 'cover', backgroundPosition: 'center', aspectRatio: String(ratioNum.value) }
}
function setAnim(v: string) { if (selected.value) { pushHistory(); selected.value.anim = v } }
function setBgImage(ev: Event) {
  const file = (ev.target as HTMLInputElement).files?.[0]; if (!file) return
  const r = new FileReader(); r.onload = () => { pushHistory(); slide.value.bgImage = String(r.result) }; r.readAsDataURL(file)
  ;(ev.target as HTMLInputElement).value = ''
}
const canvasRef = ref<HTMLElement | null>(null)
const handles = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'] as const
type Handle = typeof handles[number]
const ctx = ref<{ x: number; y: number; elId: string | null; kind: 'canvas' | 'element' | 'thumb'; slideIndex: number; flip?: boolean } | null>(null)
const clipboard = ref<El | null>(null)
const slideClipboard = ref<Slide[]>([])
const clipboardKind = ref<'element' | 'slide' | ''>('')
const selectedSlideIds = ref<string[]>([])
const thumbFocus = ref(false)
const undoStack = ref<string[]>([])
const redoStack = ref<string[]>([])

// --- Slide Master cha-con (giống PPTist): phần tử cha hiện dưới mọi slide,
// phần tử layout con hiện dưới slide dùng layout đó. Sửa master/layout là
// mọi slide liên quan đổi theo, không chèn bản sao vào từng slide. ---
const realSlide = computed(() => slides.value[Math.min(cur.value, slides.value.length - 1)])
function findLayout(layoutId?: string): { master: Master; layout: MasterLayout } | null {
  for (const m of masters.value) { const l = m.layouts.find(x => x.id === layoutId); if (l) return { master: m, layout: l } }
  for (const m of masters.value) { const l = m.layouts.find(x => x.id === defaultLayoutId.value); if (l) return { master: m, layout: l } }
  return masters.value[0]?.layouts[0] ? { master: masters.value[0], layout: masters.value[0].layouts[0] } : null
}
function resolveTokens(text: string, idx: number) {
  return String(text || '')
    .split('{{page}}').join(String(idx + 1))
    .split('{{total}}').join(String(slides.value.length))
    .split('{{date}}').join(new Date().toLocaleDateString('vi-VN'))
    .split('{{footer}}').join(deckTitle.value)
}
function resolvedEls(els: El[], idx: number): El[] {
  return els.map(e => ({ ...e, text: resolveTokens(e.text, idx), rows: e.rows?.map(r => r.map(c => resolveTokens(c, idx))) }))
}
function masterElsFor(s: Slide, idx: number): El[] {
  if (s.hideMaster) return []
  const f = findLayout(s.layoutId); if (!f) return []
  return resolvedEls([...f.master.els, ...f.layout.els], idx)
}
const editingMaster = computed(() => masters.value.find(m => m.id === editingMasterId.value) || masters.value[0])
const editingLayout = computed(() => editingLayoutId.value ? editingMaster.value?.layouts.find(l => l.id === editingLayoutId.value) || null : null)
const parentLayerEls = computed<El[]>(() => masterMode.value && editingLayout.value ? resolvedEls(editingMaster.value?.els || [], cur.value) : [])
const masterTargetName = computed(() => editingLayout.value ? `${editingMaster.value?.name} · ${editingLayout.value.name}` : (editingMaster.value?.name || 'Master'))
const currentLayoutNote = computed(() => {
  const f = masterMode.value
    ? (editingMaster.value ? { master: editingMaster.value, layout: editingLayout.value || editingMaster.value.layouts[0] } : null)
    : findLayout(realSlide.value?.layoutId)
  if (!f?.layout) return ''
  return f.layout.name + ' • ' + f.master.name + (f.layout.id === defaultLayoutId.value ? ' • Mặc định' : '')
})
function cloneMasterDeep(src: Master): Master {
  const copy: Master = JSON.parse(JSON.stringify(src)); copy.id = uid()
  copy.els.forEach(e => { e.id = uid() })
  copy.layouts.forEach(l => { l.id = uid(); l.els.forEach(e => { e.id = uid() }) })
  if (!copy.layouts.length) copy.layouts = [{ id: uid(), name: 'Bố cục 1', els: [] }]
  return copy
}
function saveMasterToLibrary() {
  const src = editingMaster.value; if (!src) return
  const copy: Master = JSON.parse(JSON.stringify(src))
  const idx = masterLibrary.value.findIndex(x => x.name === copy.name)
  if (idx >= 0) masterLibrary.value.splice(idx, 1, copy); else masterLibrary.value.push(copy)
  persistMasterLibrary()
  flash('Đã lưu ' + copy.name + ' vào Thư viện chung, dùng được cho mọi bài.')
}
function applyLibraryMaster(id: string) {
  const src = masterLibrary.value.find(x => x.id === id); if (!src) return
  pushHistory()
  const copy = cloneMasterDeep(src)
  masters.value.push(copy)
  defaultLayoutId.value = copy.layouts[0].id
  slides.value.forEach(sl => { sl.layoutId = copy.layouts[0].id; sl.hideMaster = false })
  switchLayout(copy.id, copy.layouts[0].id)
  flash('Đã áp dụng ' + copy.name + ' từ Thư viện chung vào bài này.')
}
function deleteLibraryMaster(id: string) {
  masterLibrary.value = masterLibrary.value.filter(x => x.id !== id)
  persistMasterLibrary()
  flash('Đã xóa master khỏi Thư viện chung.')
}
function openMasterCtx(ev: MouseEvent, masterId: string, layoutId: string | null) {
  if (layoutId) switchLayout(masterId, layoutId); else switchMaster(masterId)
  masterCtx.value = { x: Math.min(ev.clientX, window.innerWidth - 210), y: Math.min(ev.clientY, window.innerHeight - 190), masterId, layoutId }
}
function masterCtxDefault() {
  const c = masterCtx.value; masterCtx.value = null; if (!c) return
  if (c.layoutId) setDefaultLayout(c.layoutId)
  else { const m = masters.value.find(x => x.id === c.masterId); if (m?.layouts[0]) setDefaultLayout(m.layouts[0].id) }
}
function masterCtxDuplicate() {
  const c = masterCtx.value; masterCtx.value = null; if (!c) return
  if (c.layoutId) duplicateLayout(c.masterId, c.layoutId); else duplicateMaster(c.masterId)
}
function masterCtxRename() {
  const c = masterCtx.value; masterCtx.value = null; if (!c) return
  renamingId.value = c.layoutId || c.masterId
}
function masterCtxDelete() {
  const c = masterCtx.value; masterCtx.value = null; if (!c) return
  if (c.layoutId) deleteLayout(c.masterId, c.layoutId); else deleteMaster(c.masterId)
}
// Canvas làm việc trên slide thật, hoặc slide giả chứa phần tử master/layout
// đang sửa (els trỏ thẳng vào mảng master nên mọi công cụ sửa trực tiếp).
const slide = computed<Slide>(() => {
  const real = realSlide.value
  if (!masterMode.value || !editingMaster.value) return real
  const target: { els: El[] } = editingLayout.value || editingMaster.value
  const pseudo: Slide = { ...real, id: 'master-edit', title: masterTargetName.value, notes: '', els: target.els }
  Object.defineProperty(pseudo, 'els', { get: () => target.els, set: (v: El[]) => { target.els = v }, enumerable: true, configurable: true })
  return pseudo
})
function openMasterEdit(layoutId?: string) {
  const f = layoutId ? findLayout(layoutId) : findLayout(realSlide.value?.layoutId)
  if (f) { editingMasterId.value = f.master.id; editingLayoutId.value = f.layout.id }
  masterMode.value = true; selId.value = ''; dialog.value = ''; openMenu.value = ''
  flash('Đang sửa Slide Master: sửa ở đây là mọi slide dùng bố cục này đổi theo.')
}
function closeMasterEdit() { masterMode.value = false; selId.value = '' }
function switchMaster(id: string) { editingMasterId.value = id; editingLayoutId.value = null; selId.value = '' }
function switchLayout(masterId: string, layoutId: string) { editingMasterId.value = masterId; editingLayoutId.value = layoutId; selId.value = '' }
function nextName(prefix: string, names: string[]) {
  let n = names.length + 1
  while (names.includes(prefix + ' ' + n)) n++
  return prefix + ' ' + n
}
function addMaster() {
  pushHistory()
  const m: Master = { id: uid(), name: nextName('Master', masters.value.map(x => x.name)), els: [], layouts: [{ id: uid(), name: 'Bố cục 1', els: [] }] }
  masters.value.push(m); switchMaster(m.id)
}
function addLayout(masterId = editingMaster.value?.id) {
  const m = masters.value.find(x => x.id === masterId) || editingMaster.value; if (!m) return
  pushHistory()
  const l: MasterLayout = { id: uid(), name: nextName('Bố cục', m.layouts.map(x => x.name)), els: [] }
  m.layouts.push(l); switchLayout(m.id, l.id)
}
function duplicateLayout(masterId: string, layoutId: string) {
  const m = masters.value.find(x => x.id === masterId); const src = m?.layouts.find(l => l.id === layoutId); if (!m || !src) return
  pushHistory()
  const copy: MasterLayout = JSON.parse(JSON.stringify(src)); copy.id = uid(); copy.name = src.name + ' (bản sao)'
  copy.els.forEach(e => { e.id = uid() })
  m.layouts.splice(m.layouts.indexOf(src) + 1, 0, copy); switchLayout(m.id, copy.id)
}
function deleteLayout(masterId: string, layoutId: string) {
  const m = masters.value.find(x => x.id === masterId); if (!m) return
  if (m.layouts.length <= 1) { flash('Không thể xóa bố cục cuối cùng của master.'); return }
  pushHistory()
  m.layouts = m.layouts.filter(l => l.id !== layoutId)
  if (defaultLayoutId.value === layoutId) defaultLayoutId.value = masters.value[0].layouts[0].id
  slides.value.forEach(s => { if (s.layoutId === layoutId) s.layoutId = defaultLayoutId.value })
  if (editingLayoutId.value === layoutId) switchMaster(m.id)
}
function duplicateMaster(masterId: string) {
  const src = masters.value.find(m => m.id === masterId); if (!src) return
  pushHistory()
  const copy: Master = JSON.parse(JSON.stringify(src)); copy.id = uid(); copy.name = src.name + ' (bản sao)'
  copy.els.forEach(e => { e.id = uid() })
  copy.layouts.forEach(l => { l.id = uid(); l.els.forEach(e => { e.id = uid() }) })
  masters.value.splice(masters.value.indexOf(src) + 1, 0, copy); switchMaster(copy.id)
}
function deleteMaster(masterId: string) {
  if (masters.value.length <= 1) { flash('Không thể xóa master cuối cùng.'); return }
  pushHistory()
  const gone = masters.value.find(m => m.id === masterId)
  masters.value = masters.value.filter(m => m.id !== masterId)
  if (gone?.layouts.some(l => l.id === defaultLayoutId.value)) defaultLayoutId.value = masters.value[0].layouts[0].id
  const goneIds = new Set(gone?.layouts.map(l => l.id) || [])
  slides.value.forEach(s => { if (s.layoutId && goneIds.has(s.layoutId)) s.layoutId = defaultLayoutId.value })
  if (editingMasterId.value === masterId) switchMaster(masters.value[0].id)
}
function setDefaultLayout(layoutId: string) { pushHistory(); defaultLayoutId.value = layoutId; flash('Đã đặt bố cục mặc định cho slide mới.') }
function applyMasterLayout(layoutId: string, indexes?: number[]) {
  pushHistory()
  const targets = indexes?.length ? indexes : selectedSlideIndexes()
  targets.forEach(i => { if (slides.value[i]) { slides.value[i].layoutId = layoutId; slides.value[i].hideMaster = false } })
  ctx.value = null
  flash('Đã áp dụng bố cục cho ' + targets.length + ' slide.')
}
function insertMasterField(kind: 'page' | 'date' | 'footer') {
  const text = kind === 'page' ? '{{page}} / {{total}}' : kind === 'date' ? '{{date}}' : '{{footer}}'
  addEl(mkEl({ text, x: kind === 'page' ? 800 : kind === 'date' ? 740 : 64, y: 500, w: kind === 'footer' ? 620 : 160, h: 28, fontSize: 14, color: isDarkBg(slide.value.bg) ? '#cbd5e1' : '#64748b', align: kind === 'footer' ? 'left' : 'right' }))
}
function renameMaster(m: Master, ev: Event) { const v = (ev.target as HTMLInputElement).value.trim(); if (v) m.name = v }
function renameLayout(l: MasterLayout, ev: Event) { const v = (ev.target as HTMLInputElement).value.trim(); if (v) l.name = v }
function resetMasters() {
  const nm = normalizeMasters(null); masters.value = nm.masters; defaultLayoutId.value = nm.defaultLayoutId
  editingMasterId.value = masters.value[0].id; editingLayoutId.value = null; masterMode.value = false
  slides.value.forEach(s => { s.layoutId = defaultLayoutId.value; s.hideMaster = false })
}
const selected = computed(() => slide.value.els.find(e => e.id === selId.value) || null)
const tableText = computed(() => selected.value?.rows.map(r => r.join(' | ')).join('\n') || '')
const chartText = computed(() => selected.value?.data.map(d => `${d.label}: ${d.value}`).join('\n') || '')

const fs = (px: number) => (px / 9.6) + 'cqw'
function elStyle(e: El) {
  return {
    left: (e.x / W * 100) + '%', top: (e.y / H * 100) + '%',
    width: (e.w / W * 100) + '%', height: (e.h / H * 100) + '%',
    opacity: e.opacity, transform: `rotate(${e.rotate}deg)`,
    border: e.type !== 'shape' && e.borderWidth > 0 ? `${e.borderWidth / 9.6}cqw ${e.borderStyle || 'solid'} ${e.borderColor || '#333333'}` : undefined,
    filter: e.shadow ? 'drop-shadow(0 1.04cqw 2.08cqw rgba(0,0,0,.35))' : undefined,
  }
}
function partStyle(part: El) {
  return {
    left: (part.x * 100) + '%', top: (part.y * 100) + '%',
    width: (part.w * 100) + '%', height: (part.h * 100) + '%',
    background: part.fill, clipPath: shapeClips[part.shape], opacity: part.opacity,
    borderRadius: ['round','round1','round2','calloutRound'].includes(part.shape) ? '18px' : ['circle','ellipse','oval','smiley'].includes(part.shape) ? '50%' : '2px',
    border: part.borderWidth > 0 ? `${part.borderWidth / 9.6}cqw ${part.borderStyle || 'solid'} ${part.borderColor || '#333333'}` : undefined,
    boxSizing: 'border-box' as const, transform: `rotate(${part.rotate}deg)`,
  }
}
function freehandPoints(e: El) { return (e.points || []).map(pt => (pt.x * 100).toFixed(1) + ',' + (pt.y * 100).toFixed(1)).join(' ') }
function shapeStyle(e: El) {
  if (e.shape === 'freehand') return { background: 'transparent', clipPath: undefined, borderRadius: '0', border: undefined, boxSizing: 'border-box' as const }
  if (e.shape === 'merged') return { background: 'transparent', clipPath: undefined, borderRadius: '0', border: undefined, boxSizing: 'border-box' as const }
  return {
    background: e.fill,
    clipPath: shapeClips[e.shape],
    borderRadius: e.smooth ? '28px' : ['round','round1','round2','calloutRound'].includes(e.shape) ? '18px' : ['circle','ellipse','oval','smiley'].includes(e.shape) ? '50%' : '2px',
    border: e.borderWidth > 0 ? `${e.borderWidth / 9.6}cqw ${e.borderStyle || 'solid'} ${e.borderColor || '#333333'}` : undefined,
    boxSizing: 'border-box' as const,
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
    textDecoration: [e.underline?'underline':'',e.strike?'line-through':''].filter(Boolean).join(' ')||'none', textAlign: e.align, background: e.highlight||'transparent', writingMode: e.dir==='vertical'?'vertical-rl' as const:'horizontal-tb' as const,
  }
}
function chartKind(e: El): string { return CHART_KINDS.includes(e.shape) ? e.shape : 'bar' }
function setChartKind(k: string) { if (selected.value?.type === 'chart' && CHART_KINDS.includes(k)) { pushHistory(); selected.value.shape = k } }
function imgStyle(e: El) {
  const t = clampCrop(e.cropTop), r = clampCrop(e.cropRight), b = clampCrop(e.cropBottom), l = clampCrop(e.cropLeft)
  return (t || r || b || l) ? { clipPath: `inset(${t}% ${r}% ${b}% ${l}%)` } : undefined
}
type CropField = 'cropTop' | 'cropRight' | 'cropBottom' | 'cropLeft'
function setCrop(field: CropField, ev: Event) {
  const e = selected.value; if (!e || e.type !== 'image') return
  const opposite: Record<CropField, CropField> = { cropTop: 'cropBottom', cropBottom: 'cropTop', cropLeft: 'cropRight', cropRight: 'cropLeft' }
  e[field] = Math.min(clampCrop((ev.target as HTMLInputElement).value), 90 - clampCrop(e[opposite[field]]))
}
function resetCrop() { const e = selected.value; if (!e) return; pushHistory(); e.cropTop = e.cropRight = e.cropBottom = e.cropLeft = 0 }
// Vẽ biểu đồ bằng SVG tự viết; dùng chung cho thumbnail, canvas, trình chiếu, in và xuất ảnh.
// Loại biểu đồ lưu ở e.shape (trường sẵn có); dữ liệu cũ không có loại -> 'bar' (cột dọc).
function chartSvg(e: El): string {
  const esc = (t: unknown) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const hexOk = (c: string) => /^#[0-9a-f]{6}$/i.test(c || '')
  const fill = hexOk(e.fill) ? e.fill : '#0037b0'
  const ink = hexOk(e.color) ? e.color : '#1a1b23'
  const palette = [fill, '#ea580c', '#16a34a', '#7c3aed', '#ec4899', '#0891b2', '#ca8a04', '#dc2626', '#65a30d', '#9333ea']
    .filter((c, i, a) => a.findIndex(x => x.toLowerCase() === c.toLowerCase()) === i)
  const colorAt = (i: number) => palette[i % palette.length]
  const data = (e.data?.length ? e.data : [{ label: '', value: 0 }]).map(d => ({ label: String(d.label ?? ''), value: Number(d.value) || 0 }))
  const vals = data.map(d => Math.max(0, d.value))
  const max = Math.max(...vals, 1)
  const kind = chartKind(e)
  const r2 = (n: number) => Math.round(n * 100) / 100
  const txt = (x: number, y: number, t: unknown, anchor = 'middle', size = 15, bold = false) =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" font-size="${size}"${bold ? ' font-weight="700"' : ''} fill="${ink}" font-family="Segoe UI, Arial, sans-serif">${esc(t)}</text>`
  const short = (t: string, n = 14) => t.length > n ? t.slice(0, n - 1) + '…' : t
  let body = e.text ? txt(320, 30, short(e.text, 52), 'middle', 22, true) : ''
  const x0 = 56, x1 = 616, y0 = 62, y1 = 298 // vùng vẽ chính
  const grid = [0, 0.25, 0.5, 0.75, 1].map(f => { const y = y1 - f * (y1 - y0); return `<line x1="${x0}" y1="${r2(y)}" x2="${x1}" y2="${r2(y)}" stroke="${ink}" stroke-opacity="0.14"/>` }).join('')
  const axis = `<line x1="${x0}" y1="${y1}" x2="${x1}" y2="${y1}" stroke="${ink}" stroke-opacity="0.45"/>`
  const pts = data.map((d, i) => ({
    x: data.length === 1 ? (x0 + x1) / 2 : x0 + 24 + i * (x1 - x0 - 48) / (data.length - 1),
    y: y1 - vals[i] / max * (y1 - y0 - 18), d,
  }))
  const catLabels = pts.map(p => txt(p.x, y1 + 24, short(p.d.label, 12))).join('')
  const valLabels = pts.map(p => txt(p.x, p.y - 10, p.d.value, 'middle', 15, true)).join('')
  const linePath = pts.map((p, i) => `${i ? 'L' : 'M'}${r2(p.x)},${r2(p.y)}`).join(' ')
  if (kind === 'bar' || kind === 'combo') {
    const slot = (x1 - x0) / data.length, bw = Math.min(86, slot * 0.58)
    body += grid + data.map((d, i) => {
      const h = Math.max(3, vals[i] / max * (y1 - y0 - 18)), cx = x0 + slot * (i + 0.5)
      return `<rect x="${r2(cx - bw / 2)}" y="${r2(y1 - h)}" width="${r2(bw)}" height="${r2(h)}" rx="5" fill="${fill}"/>` +
        txt(cx, y1 - h - 8, d.value, 'middle', 15, true) + txt(cx, y1 + 24, short(d.label, 12))
    }).join('') + axis
    if (kind === 'combo') {
      const lp = data.map((d, i) => ({ x: x0 + slot * (i + 0.5), y: y1 - vals[i] / max * (y1 - y0 - 18) }))
      body += `<polyline points="${lp.map(p => `${r2(p.x)},${r2(p.y)}`).join(' ')}" fill="none" stroke="#ea580c" stroke-width="3.5" stroke-linejoin="round"/>` +
        lp.map(p => `<circle cx="${r2(p.x)}" cy="${r2(p.y)}" r="5.5" fill="#ea580c" stroke="#fff" stroke-width="2"/>`).join('')
    }
  } else if (kind === 'hbar') {
    const top = 56, rowH = Math.min(52, (322 - top) / data.length), bh = Math.min(30, rowH * 0.58)
    body += data.map((d, i) => {
      const cy = top + rowH * (i + 0.5), w = Math.max(3, vals[i] / max * 372)
      return txt(118, cy + 5, short(d.label, 13), 'end') +
        `<rect x="128" y="${r2(cy - bh / 2)}" width="${r2(w)}" height="${r2(bh)}" rx="5" fill="${fill}"/>` +
        txt(136 + w, cy + 5, d.value, 'start', 15, true)
    }).join('') + `<line x1="128" y1="${top}" x2="128" y2="${r2(top + rowH * data.length)}" stroke="${ink}" stroke-opacity="0.45"/>`
  } else if (kind === 'line' || kind === 'area') {
    body += grid + (kind === 'area' ? `<path d="${linePath} L${r2(pts[pts.length - 1].x)},${y1} L${r2(pts[0].x)},${y1} Z" fill="${fill}" fill-opacity="0.32"/>` : '') +
      `<polyline points="${pts.map(p => `${r2(p.x)},${r2(p.y)}`).join(' ')}" fill="none" stroke="${fill}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>` +
      pts.map(p => `<circle cx="${r2(p.x)}" cy="${r2(p.y)}" r="5.5" fill="${fill}" stroke="#fff" stroke-width="2"/>`).join('') +
      axis + valLabels + catLabels
  } else if (kind === 'scatter') {
    body += grid + pts.map((p, i) => `<circle cx="${r2(p.x)}" cy="${r2(p.y)}" r="8" fill="${colorAt(i)}" fill-opacity="0.88" stroke="#fff" stroke-width="2"/>`).join('') +
      axis + valLabels + catLabels
  } else if (kind === 'pie' || kind === 'donut') {
    const rawTotal = vals.reduce((a, b) => a + b, 0), total = rawTotal || 1
    const cx = 238, cy = 196, R = 118, rIn = kind === 'donut' ? 64 : 0
    const pt = (ang: number, rad: number) => [cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)] as const
    let ang = -Math.PI / 2
    const slices = data.map((d, i) => {
      const frac = total > 0 && vals.some(v => v > 0) ? vals[i] / total : 1 / data.length
      const a0 = ang, a1 = ang + frac * Math.PI * 2; ang = a1
      if (frac <= 0) return ''
      if (frac >= 0.999) return rIn
        ? `<path d="M${cx - R},${cy} a${R},${R} 0 1,0 ${2 * R},0 a${R},${R} 0 1,0 ${-2 * R},0 M${cx - rIn},${cy} a${rIn},${rIn} 0 1,1 ${2 * rIn},0 a${rIn},${rIn} 0 1,1 ${-2 * rIn},0" fill="${colorAt(i)}" fill-rule="evenodd"/>`
        : `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${colorAt(i)}"/>`
      const [sx, sy] = pt(a0, R), [ex, ey] = pt(a1, R), large = frac > 0.5 ? 1 : 0
      if (!rIn) return `<path d="M${cx},${cy} L${r2(sx)},${r2(sy)} A${R},${R} 0 ${large} 1 ${r2(ex)},${r2(ey)} Z" fill="${colorAt(i)}" stroke="#fff" stroke-width="2"/>`
      const [iex, iey] = pt(a1, rIn), [isx, isy] = pt(a0, rIn)
      return `<path d="M${r2(sx)},${r2(sy)} A${R},${R} 0 ${large} 1 ${r2(ex)},${r2(ey)} L${r2(iex)},${r2(iey)} A${rIn},${rIn} 0 ${large} 0 ${r2(isx)},${r2(isy)} Z" fill="${colorAt(i)}" stroke="#fff" stroke-width="2"/>`
    }).join('')
    const rowH = Math.min(32, 252 / data.length), ly = cy - rowH * data.length / 2
    const legend = data.map((d, i) => {
      const y = ly + rowH * (i + 0.5), pct = Math.round(vals[i] / total * 100)
      return `<rect x="396" y="${r2(y - 8)}" width="16" height="16" rx="3" fill="${colorAt(i)}"/>` +
        txt(420, y + 5, `${short(d.label, 16)}: ${d.value} (${pct}%)`, 'start', 15)
    }).join('')
    body += slices + legend + (kind === 'donut' ? txt(cx, cy + 7, rawTotal, 'middle', 24, true) : '')
  } else if (kind === 'radar') {
    const cx = 320, cy = 198, R = 112, n = Math.max(3, data.length)
    const vtx = (i: number, f: number) => { const a = -Math.PI / 2 + i * Math.PI * 2 / n; return [cx + R * f * Math.cos(a), cy + R * f * Math.sin(a)] as const }
    const ring = (f: number) => `<polygon points="${data.map((_, i) => vtx(i, f).map(r2).join(',')).join(' ')}" fill="none" stroke="${ink}" stroke-opacity="0.18"/>`
    const dp = data.map((d, i) => vtx(i, Math.max(0.04, vals[i] / max)))
    body += [1, 0.66, 0.33].map(ring).join('') +
      data.map((_, i) => { const [x, y] = vtx(i, 1); return `<line x1="${cx}" y1="${cy}" x2="${r2(x)}" y2="${r2(y)}" stroke="${ink}" stroke-opacity="0.25"/>` }).join('') +
      `<polygon points="${dp.map(p => p.map(r2).join(',')).join(' ')}" fill="${fill}" fill-opacity="0.35" stroke="${fill}" stroke-width="3" stroke-linejoin="round"/>` +
      dp.map(p => `<circle cx="${r2(p[0])}" cy="${r2(p[1])}" r="5" fill="${fill}" stroke="#fff" stroke-width="2"/>`).join('') +
      data.map((d, i) => { const [x, y] = vtx(i, 1.18); return txt(Math.min(612, Math.max(28, x)), Math.min(348, Math.max(52, y + 5)), `${short(d.label, 10)}: ${d.value}`) }).join('')
  }
  return `<svg class="chart-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(e.text || 'Biểu đồ')}">${body}</svg>`
}
function typeName(t: ElType) {
  return { text: 'Chữ', shape: 'Hình', image: 'Ảnh', table: 'Bảng', chart: 'Biểu đồ', media: 'Video/âm thanh' }[t]
}
function flash(msg: string, ms = 5000) {
  notice.value = msg
  window.setTimeout(() => { if (notice.value === msg) notice.value = '' }, ms)
}

// --- Lịch sử / lưu ---
function snapshot() { return JSON.stringify({ title: deckTitle.value, slides: slides.value, cur: cur.value, ratio: deckRatio.value, masters: masters.value, defaultLayoutId: defaultLayoutId.value }) }
function pushHistory() {
  undoStack.value.push(snapshot())
  if (undoStack.value.length > 50) undoStack.value.shift()
  redoStack.value = []
}
function restore(json: string) {
  const data = JSON.parse(json)
  const deck = normalize(data.slides)
  if (!deck) return
  deckTitle.value = data.title || deckTitle.value; if (data.ratio) deckRatio.value = data.ratio
  const nm = normalizeMasters(data); masters.value = nm.masters; defaultLayoutId.value = nm.defaultLayoutId
  deck.forEach(s => { if (!s.layoutId) s.layoutId = defaultLayoutId.value })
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
    localStorage.setItem('office-slides-new-v2', JSON.stringify({ title: deckTitle.value, slides: slides.value, masters: masters.value, defaultLayoutId: defaultLayoutId.value }))
    localStorage.setItem('office-slides-new-title', deckTitle.value); localStorage.setItem('office-slides-ratio', deckRatio.value)
    savedAt.value = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    if (manual) flash('Đã lưu bài thuyết trình trên trình duyệt này.')
  } catch { flash('Không lưu được: bộ nhớ trình duyệt đã đầy (ảnh quá lớn). Hãy xuất JSON để giữ bản sao.') }
}
let saveTimer = 0
watch([slides, deckTitle, deckRatio, masters, defaultLayoutId], () => {
  window.clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => save(), 700)
}, { deep: true })

// --- Slide ---
function selectSlide(i: number) {
  cur.value = i; selId.value = ''
  selectedSlideIds.value = slides.value[i] ? [slides.value[i].id] : []
}
function handleThumbClick(ev: MouseEvent, i: number) {
  thumbFocus.value = true
  if (ev.shiftKey) {
    const from = Math.min(cur.value, i), to = Math.max(cur.value, i)
    selectedSlideIds.value = slides.value.slice(from, to + 1).map(s => s.id)
    cur.value = i; selId.value = ''
  } else if (ev.ctrlKey || ev.metaKey) {
    const id = slides.value[i].id
    selectedSlideIds.value = selectedSlideIds.value.includes(id)
      ? selectedSlideIds.value.filter(x => x !== id)
      : [...selectedSlideIds.value, id]
    if (!selectedSlideIds.value.length) selectedSlideIds.value = [id]
    cur.value = i; selId.value = ''
  } else selectSlide(i)
}
function selectedSlideIndexes() {
  const ids = new Set(selectedSlideIds.value)
  const indexes = slides.value.map((s, i) => ids.has(s.id) ? i : -1).filter(i => i >= 0)
  return indexes.length ? indexes : [cur.value]
}
function cloneSlideForPaste(source: Slide, keepSection = true): Slide {
  const copy: Slide = JSON.parse(JSON.stringify(source))
  copy.id = uid()
  if (!keepSection) copy.section = ''
  copy.els.forEach(e => {
    e.id = uid()
    e.parts?.forEach(part => { part.id = uid() })
  })
  return copy
}
function addSlide(after = cur.value) {
  if (masterMode.value) { addLayout(); return }
  pushHistory()
  const s = mkSlide('Slide ' + (after + 2), '#ffffff', [
    titleEl('Tiêu đề mới', '#091540'),
    bodyEl(['Ý chính thứ nhất', 'Ý chính thứ hai'], '#334155'),
  ])
  s.layoutId = defaultLayoutId.value
  slides.value.splice(after + 1, 0, s)
  cur.value = after + 1; selId.value = ''; selectedSlideIds.value = [s.id]; thumbFocus.value = true
  return s
}
function duplicateSlideAt(i: number) {
  pushHistory()
  const copy = cloneSlideForPaste(slides.value[i], false)
  copy.title += ' (bản sao)'
  slides.value.splice(i + 1, 0, copy)
  cur.value = i + 1; selId.value = ''; selectedSlideIds.value = [copy.id]
}
function duplicateSlide() { if (masterMode.value) { if (editingLayoutId.value) duplicateLayout(editingMasterId.value, editingLayoutId.value); else duplicateMaster(editingMasterId.value); return } duplicateSlideAt(cur.value) }
function duplicateSelectedSlides() {
  const indexes = selectedSlideIndexes()
  if (indexes.length === 1) { duplicateSlideAt(indexes[0]); return }
  pushHistory()
  const copies = indexes.map(i => {
    const copy = cloneSlideForPaste(slides.value[i], false)
    copy.title += ' (bản sao)'
    return copy
  })
  const insertAt = Math.max(...indexes) + 1
  slides.value.splice(insertAt, 0, ...copies)
  cur.value = insertAt; selId.value = ''; selectedSlideIds.value = copies.map(s => s.id)
  flash('Đã sao chép ' + copies.length + ' trang.')
}
function removeSlides(indexes: number[], message: string) {
  const unique = [...new Set(indexes)].sort((a, b) => a - b)
  if (!unique.length) return
  pushHistory()
  if (unique.length >= slides.value.length) {
    const blank = mkSlide('Slide 1', '#ffffff', [titleEl('Tiêu đề mới', '#091540'), bodyEl(['Ý chính thứ nhất', 'Ý chính thứ hai'], '#334155')])
    slides.value = [blank]
    cur.value = 0; selectedSlideIds.value = [blank.id]
  } else {
    const firstRemoved = unique[0]
    slides.value = slides.value.filter((_, i) => !unique.includes(i))
    cur.value = Math.max(0, Math.min(firstRemoved, slides.value.length - 1))
    selectedSlideIds.value = [slides.value[cur.value].id]
  }
  selId.value = ''; thumbFocus.value = true
  flash(message)
}
function deleteSlideAt(i: number) {
  if (slides.value.length <= 1) { flash('Bài phải còn ít nhất 1 slide.'); return }
  removeSlides([i], 'Đã xóa trang ' + (i + 1) + '.')
}
function deleteSlide() { if (masterMode.value) { if (editingLayoutId.value) deleteLayout(editingMasterId.value, editingLayoutId.value); else deleteMaster(editingMasterId.value); return } deleteSlideAt(cur.value) }
function deleteSelectedSlides() {
  const indexes = selectedSlideIndexes()
  if (slides.value.length <= 1) { flash('Bài phải còn ít nhất 1 slide.'); return }
  removeSlides(indexes, indexes.length > 1 ? 'Đã xóa ' + indexes.length + ' trang.' : 'Đã xóa trang ' + (indexes[0] + 1) + '.')
}
function copySlides() {
  const indexes = selectedSlideIndexes()
  slideClipboard.value = indexes.map(i => JSON.parse(JSON.stringify(slides.value[i])))
  clipboardKind.value = 'slide'; thumbFocus.value = true
  flash(indexes.length > 1 ? 'Đã sao chép ' + indexes.length + ' trang, Ctrl+V để dán.' : 'Đã sao chép trang, Ctrl+V để dán.')
}
function cutSlides() {
  const indexes = selectedSlideIndexes()
  slideClipboard.value = indexes.map(i => JSON.parse(JSON.stringify(slides.value[i])))
  clipboardKind.value = 'slide'
  removeSlides(indexes, indexes.length > 1 ? 'Đã cắt ' + indexes.length + ' trang, Ctrl+V để dán.' : 'Đã cắt trang, Ctrl+V để dán.')
}
function pasteSlides(after = cur.value) {
  ctx.value = null
  if (!slideClipboard.value.length) return
  pushHistory()
  const copies = slideClipboard.value.map(s => cloneSlideForPaste(s, true))
  const insertAt = Math.max(0, Math.min(after + 1, slides.value.length))
  slides.value.splice(insertAt, 0, ...copies)
  cur.value = insertAt; selId.value = ''; selectedSlideIds.value = copies.map(s => s.id); thumbFocus.value = true
  flash(copies.length > 1 ? 'Đã dán ' + copies.length + ' trang.' : 'Đã dán trang.')
}
function selectAllSlides() {
  selectedSlideIds.value = slides.value.map(s => s.id)
  selId.value = ''; thumbFocus.value = true
  flash('Đã chọn tất cả ' + slides.value.length + ' trang.')
}
function addSection(i: number) {
  const target = slides.value[i]
  if (!target) return
  selectSlide(i); thumbFocus.value = true
  if (target.section) { flash('Trang này đã bắt đầu mục “' + target.section + '”. Bấm tên mục ở cột trái để đổi.'); return }
  pushHistory()
  target.section = 'Mục mới'
  flash('Đã thêm mục trước trang ' + (i + 1) + '. Bấm tên mục ở cột trái để đổi tên.')
}
function renameSection(s: Slide, ev: Event) {
  const value = (ev.target as HTMLInputElement).value.trim()
  pushHistory()
  s.section = value
  flash(value ? 'Đã đổi tên mục thành “' + value + '”.' : 'Đã bỏ mục này.')
}
function presentFrom(i: number) {
  ctx.value = null
  cur.value = Math.max(0, Math.min(i, slides.value.length - 1))
  selId.value = ''; thumbFocus.value = true
  if (!selectedSlideIds.value.includes(slides.value[cur.value].id)) selectedSlideIds.value = [slides.value[cur.value].id]
  present.value = true
}
function moveSlide(i: number, dir: number) {
  const j = i + dir
  if (j < 0 || j >= slides.value.length) return
  pushHistory()
  const [s] = slides.value.splice(i, 1)
  slides.value.splice(j, 0, s)
  cur.value = j; selectedSlideIds.value = [s.id]; thumbFocus.value = true
}
// Kéo-thả để đổi thứ tự slide trong panel thumbnail
function reorderSlide(from: number, to: number) {
  if (from < 0 || to < 0 || from >= slides.value.length || to >= slides.value.length || from === to) return
  pushHistory()
  const [s] = slides.value.splice(from, 1)
  slides.value.splice(to, 0, s)
  cur.value = to; selectedSlideIds.value = [s.id]; thumbFocus.value = true
}
function slideDragStart(i: number, ev: DragEvent) {
  dragSlideIdx.value = i
  dropSlideIdx.value = -1
  if (ev.dataTransfer) { ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', String(i)) }
}
function slideDragOver(i: number, ev: DragEvent) {
  if (dragSlideIdx.value < 0) return
  const row = (ev.currentTarget as HTMLElement)
  const r = row.getBoundingClientRect()
  dropSlideBefore.value = (ev.clientY - r.top) < r.height / 2
  dropSlideIdx.value = i
}
function slideDragLeave() { dropSlideIdx.value = -1 }
function slideDrop(i: number, ev: DragEvent) {
  ev.preventDefault()
  const from = dragSlideIdx.value
  if (from < 0) return
  let to = dropSlideBefore.value ? i : i + 1
  if (from < to) to--
  reorderSlide(from, to)
  dragSlideIdx.value = -1; dropSlideIdx.value = -1
}
function slideDragEnd() { dragSlideIdx.value = -1; dropSlideIdx.value = -1 }
function applyLayout(kind: string, target: Slide = slide.value, recordHistory = true) {
  if (!kind) return
  if (recordHistory) pushHistory()
  const dark = ['#091540', '#052e16', '#2e1065', '#111827'].includes(target.bg)
  const main = dark ? '#ffffff' : '#091540', sub = dark ? '#e2e8f0' : '#334155'
  if (kind === 'blank') target.els = []
  else if (kind === 'title') target.els = [
    mkEl({ text: target.title, x: 64, y: 150, w: 832, h: 140, fontSize: 60, bold: true, color: main, align: 'center' }),
    mkEl({ text: 'Dòng giới thiệu ngắn', x: 164, y: 320, w: 632, h: 60, fontSize: 26, color: sub, align: 'center' }),
  ]
  else if (kind === 'bullets') target.els = [titleEl(target.title, main), bodyEl(['Ý chính 1', 'Ý chính 2', 'Ý chính 3'], sub)]
  else if (kind === 'two') target.els = [
    titleEl(target.title, main),
    mkEl({ text: 'Cột trái\n• Ý A\n• Ý B', x: 64, y: 190, w: 400, h: 260, fontSize: 27, color: sub }),
    mkEl({ text: 'Cột phải\n• Ý C\n• Ý D', x: 496, y: 190, w: 400, h: 260, fontSize: 27, color: sub }),
  ]
  else if (kind === 'quote') target.els = [
    mkEl({ text: '“Câu nói nổi bật nhất của bài.”', x: 104, y: 170, w: 752, h: 160, fontSize: 46, bold: true, italic: true, color: main, align: 'center' }),
    mkEl({ text: '— Nguồn trích dẫn', x: 304, y: 360, w: 352, h: 50, fontSize: 22, color: sub, align: 'center' }),
  ]
  selId.value = ''
}
function applyLayoutToSelected(kind: string) {
  const targets = selectedSlideIndexes().map(i => slides.value[i])
  ctx.value = null
  pushHistory()
  targets.forEach(target => applyLayout(kind, target, false))
  flash(targets.length > 1 ? 'Đã áp dụng Layout cho ' + targets.length + ' trang.' : 'Đã áp dụng Layout cho trang ' + (cur.value + 1) + '.')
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
function isDarkBg(bg: string) {
  const m = /^#([0-9a-f]{6})$/i.exec(String(bg || '').trim())
  if (!m) return false
  const n = parseInt(m[1], 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255
  return (0.299 * r + 0.587 * g + 0.114 * b) < 110
}
function contrastTextColor(preferred?: string) {
  const dark = isDarkBg(slide.value.bg)
  if (preferred && isDarkBg(preferred) !== dark) return preferred
  return dark ? '#ffffff' : '#1a1b23'
}
function addText(isTitle: boolean) {
  const dark = isDarkBg(slide.value.bg)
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
function addImageUrl() { urlInput.value = ''; dialog.value = 'imageUrl' }
function submitImageUrl() {
  const url = urlInput.value.trim()
  if (/^https?:\/\//.test(url)) { dialog.value = ''; addEl(mkEl({ type: 'image', src: url, x: 240, y: 90, w: 480, h: 340 })) }
  else flash('Link ảnh chưa đúng, cần bắt đầu bằng https://')
}
function addTable() {
  addEl(mkEl({
    type: 'table', x: 110, y: 130, w: 740, h: 280, fontSize: 24, color: '#1a1b23', fill: '#0037b0',
    rows: [['Hạng mục', 'Quý trước', 'Quý này'], ['Doanh thu', '100', '128'], ['Chi phí', '70', '76'], ['Lợi nhuận', '30', '52']],
  }))
}
function addChart() {
  addEl(mkEl({
    type: 'chart', shape: 'bar', text: 'Doanh thu theo quý', x: 150, y: 110, w: 660, h: 360, color: '#1a1b23', fill: '#0037b0',
    data: [{ label: 'Q1', value: 40 }, { label: 'Q2', value: 65 }, { label: 'Q3', value: 55 }, { label: 'Q4', value: 90 }],
  }))
}

const textDefaults = ref({ fontFamily:'Segoe UI', fontSize:16, bold:false, italic:false, underline:false, strike:false, color:'#1a1b23', highlight:'', align:'left' as El['align'], dir:'horizontal' as const, list:'none' as const })
const fmtTarget = computed(() => selected.value && ['text','shape','table','chart'].includes(selected.value.type) ? selected.value : null)
function ensureTextTarget(): El { if (fmtTarget.value) return fmtTarget.value; const e = mkEl({ text:'Chữ mới — bấm đúp để sửa', x:90, y:210, w:700, h:70, ...textDefaults.value, color: contrastTextColor(textDefaults.value.color) }); addEl(e); return e }
function syncDefaults(e:El){ Object.assign(textDefaults.value,{fontFamily:e.fontFamily,fontSize:e.fontSize,bold:e.bold,italic:e.italic,underline:e.underline,strike:!!e.strike,color:e.color,highlight:e.highlight||'',align:e.align,dir:e.dir||'horizontal',list:e.list||'none'}) }
function toggleTextFmt(k:'bold'|'italic'|'underline'|'strike'){ pushHistory(); const e=ensureTextTarget(); (e as any)[k]=!(e as any)[k]; syncDefaults(e) }
function setTextFont(v:string){ pushHistory(); const e=ensureTextTarget(); e.fontFamily=v; syncDefaults(e) }
function setTextSize(v:number){ pushHistory(); const e=ensureTextTarget(); e.fontSize=v; syncDefaults(e) }
function setTextColor(v:string){ const e=ensureTextTarget(); e.color=v; syncDefaults(e) }
function setTextHighlight(v:string){ const e=ensureTextTarget(); e.highlight=v; syncDefaults(e) }
function setTextAlign(v:El['align']){ pushHistory(); const e=ensureTextTarget(); e.align=v; syncDefaults(e) }
function toggleTextDir(){ pushHistory(); const e=ensureTextTarget(); e.dir=e.dir==='vertical'?'horizontal':'vertical'; if(e.dir==='vertical'){const w=e.w;e.w=Math.min(160,e.h+40);e.h=Math.max(220,w/2)} syncDefaults(e) }
function stripList(t:string){ return t.split('\n').map(l=>l.replace(/^\s*(•|\d+[.)])\s+/,'')).join('\n') }
function toggleTextList(kind:'bullet'|'number'){ pushHistory(); const e=ensureTextTarget(); const plain=stripList(e.text); if(e.list===kind){e.list='none';e.text=plain}else{e.list=kind;e.text=plain.split('\n').map((l,i)=>kind==='bullet'?'• '+l:(i+1)+'. '+l).join('\n')} syncDefaults(e) }
function setTextCase(upper:boolean){ pushHistory(); const e=ensureTextTarget(); e.text=upper?e.text.toUpperCase():e.text.toLowerCase() }
function insertFormattedText(){ openMenu.value=''; addEl(mkEl({ text:'Chữ mới — bấm đúp để sửa', x:90, y:210, w:700, h:70, ...textDefaults.value, color: contrastTextColor(textDefaults.value.color) })) }
function addShapeKind(k: string) { shapeKind.value = k; openMenu.value=''; drawKind.value = k; flash('Kéo chuột trên slide để vẽ hình lớn/nhỏ tùy ý (giữ Shift: hình vuông, Esc: hủy).') }
function startFreeDraw() { openMenu.value=''; drawKind.value = 'freehand'; flash('Giữ chuột và vẽ tự do trên slide (Esc: hủy).') }
function addLorem(lang:string,n:number){openMenu.value='';const vi='Đây là đoạn văn giả dùng để xem trước bố cục. Nội dung thật sẽ được thay vào sau, giữ nguyên vị trí, cỡ chữ và khoảng cách như thiết kế ban đầu.';const ja='これはレイアウト確認用のダミーテキストです。実際の内容は後で差し替え、位置、文字サイズ、間隔は元のデザインのまま保持します。';const text=Array.from({length:n},()=>lang==='ja'?ja:vi).join('\n\n');addEl(mkEl({text,x:90,y:180,w:760,h:Math.min(360,120*n),fontSize:24,color:contrastTextColor()}))}
function addTextPreset(kind: string) {
  openMenu.value=''
  if (kind==='title') return addText(true)
  const color = contrastTextColor()
  const presets: Record<string, Partial<El>> = {
    subtitle:{text:'Tiêu đề phụ',x:90,y:170,w:700,h:60,fontSize:32,color},
    body:{text:'Chữ mới — bấm đúp để sửa',x:90,y:210,w:700,h:70,fontSize:28,color},
    bullet:{text:'• Ý chính thứ nhất\n• Ý chính thứ hai\n• Ý chính thứ ba',x:90,y:190,w:700,h:180,fontSize:28,color},
    caption:{text:'Chú thích nhỏ',x:90,y:460,w:500,h:40,fontSize:18,color},
    quote:{text:'“Trích dẫn nổi bật”',x:110,y:220,w:740,h:100,fontSize:40,bold:true,italic:true,color,align:'center'},
    lorem:{text:'Đây là đoạn văn giả dùng để xem trước bố cục. Nội dung thật sẽ được thay vào sau khi hoàn thiện bản trình bày, giữ nguyên vị trí, cỡ chữ và khoảng cách như thiết kế ban đầu.',x:90,y:200,w:760,h:180,fontSize:24,color},
  }
  addEl(mkEl(presets[kind] || presets.body))
}
function addLineKind(k: string) {
  openMenu.value=''
  if (k==='arrowLine') return addShapeKind('arrow')
  if (k==='elbow') return addShapeKind('corner')
  drawLineKind.value = k; drawKind.value = 'line'
  flash('Kéo chuột trên slide để vẽ đường dài/ngắn tùy ý (Esc: hủy).')
}
function addTableSize(r: number, c: number) {
  openMenu.value=''
  const rows = Array.from({length:r},(_,i)=>Array.from({length:c},(_,j)=> i===0 ? 'Cột '+(j+1) : ''))
  addEl(mkEl({ type:'table', x:110, y:120, w:740, h:Math.min(400,70*r), fontSize:22, color:'#1a1b23', fill:'#0037b0', rows }))
}
function addChartPreset(k: string) {
  openMenu.value=''
  const kind = CHART_KINDS.includes(k) ? k : 'bar'
  const quarterly = [{label:'Q1',value:40},{label:'Q2',value:65},{label:'Q3',value:55},{label:'Q4',value:90}]
  const monthly = [{label:'T1',value:20},{label:'T2',value:35},{label:'T3',value:55},{label:'T4',value:80},{label:'T5',value:110}]
  const presets: Record<string,{text:string,data:{label:string,value:number}[]}> = {
    bar:{text:'Doanh thu theo quý',data:quarterly},
    hbar:{text:'Doanh thu theo quý',data:quarterly},
    line:{text:'Tăng trưởng theo tháng',data:monthly},
    area:{text:'Tăng trưởng theo tháng',data:monthly},
    pie:{text:'Tỉ trọng các nhóm (%)',data:[{label:'Nhóm A',value:45},{label:'Nhóm B',value:30},{label:'Nhóm C',value:25}]},
    donut:{text:'Tỉ trọng các nhóm (%)',data:[{label:'Nhóm A',value:45},{label:'Nhóm B',value:30},{label:'Nhóm C',value:25}]},
    scatter:{text:'Phân tán theo tháng',data:monthly},
    radar:{text:'Đánh giá các tiêu chí',data:[{label:'Chất lượng',value:85},{label:'Giá',value:65},{label:'Dịch vụ',value:75},{label:'Tốc độ',value:55},{label:'Uy tín',value:90}]},
    combo:{text:'Doanh thu theo quý',data:quarterly},
  }
  const p = presets[kind]
  addEl(mkEl({ type:'chart', shape:kind, text:p.text, data:p.data, x:150, y:110, w:660, h:360, color:'#1a1b23', fill:'#0037b0' }))
}
function addFormula(f: string) { openMenu.value=''; addEl(mkEl({ text:f, x:280, y:240, w:400, h:80, fontSize:40, italic:true, align:'center', color:'#1a1b23' })) }
function addSymbol(ch: string) { openMenu.value=''; addEl(mkEl({ text:ch, x:430, y:220, w:100, h:100, fontSize:64, align:'center', color:'#4182e0' })) }
// Sửa chữ trực tiếp trên slide (contenteditable), không dùng hộp thoại trình duyệt.
let inlineCancelled = false
async function editElement(e: El, ev?: MouseEvent) {
  selId.value = e.id
  if (e.locked) { flash('Phần tử đang khóa — mở khóa ở cột phải hoặc chuột phải.'); return }
  if (e.type !== 'text' && e.type !== 'chart' && e.type !== 'table') { flash('Sửa dữ liệu ở cột bên phải.'); return }
  inlineCancelled = false
  editingId.value = e.id
  await nextTick()
  const root = canvasRef.value
  if (!root) return
  if (e.type === 'chart') {
    const input = root.querySelector<HTMLInputElement>(`.chart-title-editor[data-el-id="${CSS.escape(e.id)}"]`)
    input?.focus(); input?.select(); return
  }
  if (e.type === 'table') {
    const td = (ev?.target as HTMLElement | null)?.closest?.('td') as HTMLElement | null
    const cell = td && root.contains(td) ? td : root.querySelector<HTMLElement>('.table-el td')
    cell?.focus()
    if (cell) selectAllText(cell)
    return
  }
  const el = root.querySelector<HTMLElement>(`.text-el[data-el-id="${CSS.escape(e.id)}"]`)
  if (!el) return
  el.focus()
  // Đặt con trỏ đúng chỗ bấm đúp; mở từ menu chuột phải thì chọn hết để gõ thay.
  if (!ev || !placeCaretAtPoint(el, ev.clientX, ev.clientY)) selectAllText(el)
}
function selectAllText(el: HTMLElement) {
  const range = document.createRange(); range.selectNodeContents(el)
  const sel = getSelection(); sel?.removeAllRanges(); sel?.addRange(range)
}
function placeCaretAtPoint(el: HTMLElement, x: number, y: number): boolean {
  const doc = document as any
  let range: Range | null = null
  if (doc.caretRangeFromPoint) range = doc.caretRangeFromPoint(x, y)
  else if (doc.caretPositionFromPoint) {
    const pos = doc.caretPositionFromPoint(x, y)
    if (pos) { range = document.createRange(); range.setStart(pos.offsetNode, pos.offset); range.collapse(true) }
  }
  if (!range || !el.contains(range.startContainer)) return false
  const sel = getSelection(); sel?.removeAllRanges(); sel?.addRange(range)
  return true
}
function onInlinePointerDown(ev: PointerEvent, e: El) {
  // Đang sửa thì để chuột đặt con trỏ/chọn chữ, không kéo phần tử.
  if (editingId.value === e.id) ev.stopPropagation()
}
function cleanInlineText(t: string) { return t.replace(/\u00a0/g, ' ').replace(/\n+$/, '') }
function commitInlineEdit(e: El, ev: FocusEvent) {
  if (editingId.value !== e.id) return
  const t = cleanInlineText((ev.target as HTMLElement).innerText || '')
  editingId.value = ''
  if (!inlineCancelled && t !== e.text) { pushHistory(); e.text = t }
  inlineCancelled = false
}
function onInlineKeydown(ev: KeyboardEvent, e: El) {
  ev.stopPropagation()
  if (ev.key === 'Escape') {
    ev.preventDefault(); inlineCancelled = true
    ;(ev.target as HTMLElement).textContent = e.text
    ;(ev.target as HTMLElement).blur()
  } else if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) {
    ev.preventDefault(); (ev.target as HTMLElement).blur()
  }
}
function commitInlineCell(e: El, r: number, c: number, ev: FocusEvent) {
  const t = cleanInlineText((ev.target as HTMLElement).innerText || '').trim()
  if (!inlineCancelled && e.rows[r] && t !== e.rows[r][c]) { pushHistory(); e.rows[r][c] = t }
  inlineCancelled = false
  // Rời hẳn bảng mới tắt chế độ sửa (chuyển ô bằng Tab vẫn sửa tiếp).
  const next = ev.relatedTarget as HTMLElement | null
  if (!next || !next.closest('.table-el')) editingId.value = ''
}
function onInlineCellKeydown(ev: KeyboardEvent, e: El, r: number, c: number) {
  ev.stopPropagation()
  if (ev.key === 'Escape') {
    ev.preventDefault(); inlineCancelled = true
    ;(ev.target as HTMLElement).textContent = e.rows[r]?.[c] || ''
    ;(ev.target as HTMLElement).blur()
  } else if (ev.key === 'Enter') {
    ev.preventDefault(); (ev.target as HTMLElement).blur()
  }
}
function onInlinePaste(ev: ClipboardEvent) {
  ev.preventDefault()
  const text = ev.clipboardData?.getData('text/plain') || ''
  document.execCommand('insertText', false, text)
}
function commitChartTitle(e: El, ev: FocusEvent) {
  if (editingId.value !== e.id) return
  const t = (ev.target as HTMLInputElement).value.trim()
  editingId.value = ''
  if (!inlineCancelled && t !== e.text) { pushHistory(); e.text = t }
  inlineCancelled = false
}
function onChartTitleKeydown(ev: KeyboardEvent, e: El) {
  ev.stopPropagation()
  if (ev.key === 'Escape') {
    ev.preventDefault(); inlineCancelled = true
    ;(ev.target as HTMLInputElement).value = e.text
    ;(ev.target as HTMLInputElement).blur()
  } else if (ev.key === 'Enter') {
    ev.preventDefault(); (ev.target as HTMLInputElement).blur()
  }
}
function deleteElement() {
  const targets = slide.value.els.filter(e => selIds.value.includes(e.id) && !e.locked)
  if (!targets.length) { if (selected.value?.locked) flash('Phần tử đang khóa, không xóa được. Mở khóa trước đã.'); return }
  pushHistory()
  const ids = new Set(targets.map(e => e.id))
  slide.value.els = slide.value.els.filter(e => !ids.has(e.id))
  selId.value = ''
}
function duplicateElement() {
  const targets = slide.value.els.filter(e => selIds.value.includes(e.id))
  if (!targets.length) return
  pushHistory()
  const copies = targets.map(t => { const c: El = JSON.parse(JSON.stringify(t)); c.id = uid(); c.x += 28; c.y += 28; c.locked = false; return c })
  slide.value.els.push(...copies); selIds.value = copies.map(c => c.id); selId.value = copies[copies.length - 1].id
}

function layerPointerDown(id: string, ev: PointerEvent) {
  if ((ev.target as HTMLElement).closest('button')) return
  selId.value = id
  const row = ev.currentTarget as HTMLElement
  const list = row.closest('.layer-list') as HTMLElement | null
  if (!list) return
  const startY = ev.clientY
  let dragging = false
  let dropIndex = -1
  const rows = () => [...list.querySelectorAll<HTMLElement>('.layer-row')]
  const update = (y: number) => {
    const rs = rows()
    dropIndex = rs.findIndex(r => y < r.getBoundingClientRect().top + r.getBoundingClientRect().height / 2)
    if (dropIndex < 0) dropIndex = rs.length
    const target = rs[Math.min(dropIndex, rs.length - 1)]
    dropLayerId.value = target?.dataset.layerId || ''
    dropLayerBefore.value = dropIndex < rs.length
  }
  const move = (e2: PointerEvent) => {
    if (!dragging && Math.abs(e2.clientY - startY) < 4) return
    dragging = true; dragLayerId.value = id; update(e2.clientY)
  }
  const up = (e2: PointerEvent) => {
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up)
    if (dragging) {
      update(e2.clientY)
      const display = [...slide.value.els].reverse()
      const from = display.findIndex(e => e.id === id)
      let to = dropIndex
      if (from >= 0 && to !== from && to !== from + 1) {
        pushHistory()
        const [moved] = display.splice(from, 1)
        if (from < to) to -= 1
        display.splice(Math.max(0, Math.min(to, display.length)), 0, moved)
        slide.value.els = display.reverse()
        selId.value = id
      }
    }
    dragLayerId.value = ''; dropLayerId.value = ''
  }
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
}
function layer(dir: number) {
  const i = slide.value.els.findIndex(e => e.id === selId.value)
  const j = i + dir
  if (i < 0 || j < 0 || j >= slide.value.els.length) return
  pushHistory()
  const [e] = slide.value.els.splice(i, 1)
  slide.value.els.splice(j, 0, e)
}
function layerTo(dir: number) {
  const i = slide.value.els.findIndex(e => e.id === selId.value)
  if (i < 0) return
  if (dir > 0 && i === slide.value.els.length - 1) return
  if (dir < 0 && i === 0) return
  pushHistory()
  const [e] = slide.value.els.splice(i, 1)
  if (dir > 0) slide.value.els.push(e); else slide.value.els.unshift(e)
}
function toggleLock() {
  if (!selected.value) return
  pushHistory()
  selected.value.locked = !selected.value.locked
  flash(selected.value.locked ? 'Đã khóa phần tử: không kéo, đổi cỡ, xoay hay xóa được.' : 'Đã mở khóa phần tử.')
}
function copyElement(cut = false) {
  if (!selected.value) return
  clipboard.value = JSON.parse(JSON.stringify(selected.value))
  clipboardKind.value = 'element'
  if (cut) {
    if (selected.value.locked) { flash('Phần tử đang khóa, không cắt được.'); return }
    pushHistory()
    slide.value.els = slide.value.els.filter(e => e.id !== selId.value)
    selId.value = ''
    flash('Đã cắt phần tử, Ctrl+V để dán.')
  } else flash('Đã sao chép phần tử, Ctrl+V để dán.')
}
function pasteElement() {
  if (!clipboard.value) return
  pushHistory()
  const copy: El = JSON.parse(JSON.stringify(clipboard.value))
  copy.id = uid(); copy.x += 28; copy.y += 28; copy.locked = false
  slide.value.els.push(copy); selId.value = copy.id
}
function alignElement(mode: 'left' | 'centerH' | 'right' | 'top' | 'middle' | 'bottom' | 'distH' | 'distV') {
  const group = slide.value.els.filter(x => selIds.value.includes(x.id) && !x.locked)
  if (group.length > 1) {
    // Shift+chọn nhiều: canh các phần tử theo nhau (không theo mép slide)
    if ((mode === 'distH' || mode === 'distV') && group.length < 3) { flash('Cách đều cần Shift+chọn từ 3 phần tử.'); return }
    pushHistory()
    const minL = Math.min(...group.map(e => e.x)), maxR = Math.max(...group.map(e => e.x + e.w))
    const minT = Math.min(...group.map(e => e.y)), maxB = Math.max(...group.map(e => e.y + e.h))
    if (mode === 'distH' || mode === 'distV') {
      const horiz = mode === 'distH'
      const sorted = [...group].sort((a, b) => horiz ? a.x - b.x : a.y - b.y)
      const start = horiz ? sorted[0].x : sorted[0].y
      const end = horiz ? sorted[sorted.length - 1].x + sorted[sorted.length - 1].w : sorted[sorted.length - 1].y + sorted[sorted.length - 1].h
      const total = sorted.reduce((n, e) => n + (horiz ? e.w : e.h), 0)
      const gap = (end - start - total) / (sorted.length - 1)
      let cursor = start
      sorted.forEach(e => { if (horiz) e.x = Math.round(cursor); else e.y = Math.round(cursor); cursor += (horiz ? e.w : e.h) + gap })
    } else {
      group.forEach(e => {
        if (mode === 'left') e.x = minL
        else if (mode === 'right') e.x = maxR - e.w
        else if (mode === 'centerH') e.x = Math.round((minL + maxR) / 2 - e.w / 2)
        else if (mode === 'top') e.y = minT
        else if (mode === 'bottom') e.y = maxB - e.h
        else if (mode === 'middle') e.y = Math.round((minT + maxB) / 2 - e.h / 2)
      })
    }
    const names: Record<string, string> = { left: 'canh trái', centerH: 'canh giữa ngang', right: 'canh phải', top: 'canh trên', middle: 'canh giữa dọc', bottom: 'canh dưới', distH: 'cách đều theo ngang', distV: 'cách đều theo dọc' }
    flash('Đã ' + names[mode] + ' cho ' + group.length + ' phần tử.')
    return
  }
  const e = selected.value
  if (!e) { flash('Bấm chọn phần tử trước, Shift+bấm để chọn thêm.'); return }
  if (e.locked) { flash('Phần tử đang khóa, không căn hàng được.'); return }
  if (mode === 'distH' || mode === 'distV') { flash('Cách đều cần Shift+chọn từ 3 phần tử.'); return }
  pushHistory()
  if (mode === 'left') e.x = 0
  else if (mode === 'centerH') e.x = Math.round((W - e.w) / 2)
  else if (mode === 'right') e.x = W - e.w
  else if (mode === 'top') e.y = 0
  else if (mode === 'middle') e.y = Math.round((H - e.h) / 2)
  else e.y = H - e.h
}
function openCtx(ev: MouseEvent, e: El | null) {
  if (e) { selId.value = e.id; thumbFocus.value = false }
  ctx.value = {
    x: Math.max(4, Math.min(ev.clientX, window.innerWidth - 236)),
    y: Math.max(4, Math.min(ev.clientY, window.innerHeight - (e ? 590 : 440))),
    elId: e ? e.id : null,
    kind: e ? 'element' : 'canvas',
    slideIndex: cur.value,
    flip: ev.clientX > window.innerWidth - 470,
  }
}
function openThumbCtx(ev: MouseEvent, i: number) {
  const id = slides.value[i]?.id
  if (!id) return
  thumbFocus.value = true
  cur.value = i; selId.value = ''
  if (!selectedSlideIds.value.includes(id)) selectedSlideIds.value = [id]
  const width = 232
  ctx.value = {
    x: Math.max(4, Math.min(ev.clientX, window.innerWidth - width - 4)),
    y: Math.max(4, Math.min(ev.clientY, window.innerHeight - 392)),
    elId: null,
    kind: 'thumb',
    slideIndex: i,
    flip: ev.clientX > window.innerWidth - width * 2 - 16,
  }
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
  // Gộp nhiều pointermove thành 1 lần cập nhật/khung hình: kéo mượt, ít render thừa
  let raf = 0, last: [number, number] | null = null
  const flush = () => { raf = 0; if (last) { onMove(last[0], last[1]); last = null } }
  const move = (e: PointerEvent) => {
    last = [(e.clientX - sx) * k, (e.clientY - sy) * k]
    if (!raf) raf = requestAnimationFrame(flush)
  }
  const up = () => {
    removeEventListener('pointermove', move); removeEventListener('pointerup', up)
    if (raf) cancelAnimationFrame(raf)
    flush()
  }
  addEventListener('pointermove', move); addEventListener('pointerup', up)
}

// --- Kéo vẽ hình: bấm chọn shape xong kéo chuột trên slide, lớn/nhỏ tùy ý ---
function canvasPoint(ev: PointerEvent) {
  const rect = canvasRef.value?.getBoundingClientRect()
  if (!rect) return { x: 0, y: 0 }
  return {
    x: Math.max(0, Math.min(W, (ev.clientX - rect.left) / rect.width * W)),
    y: Math.max(0, Math.min(H, (ev.clientY - rect.top) / rect.height * H)),
  }
}
function onCanvasPointerDown(ev: PointerEvent) {
  if (!drawKind.value) {
    if (ev.target === canvasRef.value) { selId.value = ''; allSel.value = false; thumbFocus.value = false }
    return
  }
  if (ev.button !== 0) return
  ev.preventDefault(); ev.stopPropagation()
  const kind = drawKind.value
  const p0 = canvasPoint(ev)
  pushHistory()
  const e = kind === 'freehand'
    ? mkEl({ type: 'shape', shape: 'freehand', x: p0.x, y: p0.y, w: 1, h: 1, fill: '#4182e0', points: [{ x: 0, y: 0 }] })
    : kind === 'line'
      ? mkEl({ type: 'shape', shape: 'line', x: p0.x, y: p0.y, w: 1, h: drawLineKind.value === 'double' ? 18 : 8,
          fill: '#4182e0', borderWidth: drawLineKind.value === 'dashed' ? 3 : 0,
          borderStyle: drawLineKind.value === 'dashed' ? 'dashed' : 'solid', borderColor: '#ffffff' })
      : mkEl({ type: 'shape', shape: kind, x: p0.x, y: p0.y, w: 1, h: 1, fill: '#38bdf8' })
  slide.value.els.push(e); selId.value = e.id; allSel.value = false
  const raw: { x: number; y: number }[] = [{ ...p0 }]
  let raf = 0, lastEv: PointerEvent | null = null
  const apply = () => {
    raf = 0
    if (!lastEv) return
    const p = canvasPoint(lastEv)
    if (kind === 'freehand') {
      const prev = raw[raw.length - 1]
      if (Math.hypot(p.x - prev.x, p.y - prev.y) >= 4) raw.push(p)
      const xs = raw.map(q => q.x), ys = raw.map(q => q.y)
      e.x = Math.min(...xs); e.y = Math.min(...ys)
      e.w = Math.max(8, Math.max(...xs) - e.x); e.h = Math.max(8, Math.max(...ys) - e.y)
      e.points = raw.map(q => ({ x: (q.x - e.x) / e.w, y: (q.y - e.y) / e.h }))
    } else {
      let w = p.x - p0.x, h = p.y - p0.y
      if (lastEv.shiftKey && kind !== 'line') { const m = Math.max(Math.abs(w), Math.abs(h)); w = Math.sign(w || 1) * m; h = Math.sign(h || 1) * m }
      e.x = Math.round(Math.min(p0.x, p0.x + w)); e.y = Math.round(Math.min(p0.y, p0.y + h))
      e.w = Math.max(1, Math.round(Math.abs(w)))
      e.h = kind === 'line' ? (drawLineKind.value === 'double' ? 18 : 8) : Math.max(1, Math.round(Math.abs(h)))
      if (kind === 'line') e.y = Math.round(p0.y)
    }
  }
  const move = (m: PointerEvent) => { lastEv = m; if (!raf) raf = requestAnimationFrame(apply) }
  const up = () => {
    removeEventListener('pointermove', move); removeEventListener('pointerup', up)
    if (raf) cancelAnimationFrame(raf)
    apply()
    drawKind.value = ''
    const tooSmall = kind === 'freehand' ? raw.length < 3 : kind === 'line' ? e.w < 12 : (e.w < 12 || e.h < 12)
    if (tooSmall) {
      slide.value.els = slide.value.els.filter(x => x.id !== e.id)
      selId.value = ''; undoStack.value.pop()
      flash('Chưa vẽ được hình — chọn hình rồi kéo chuột trên slide để vẽ lớn/nhỏ tùy ý.')
    }
  }
  addEventListener('pointermove', move); addEventListener('pointerup', up)
}
// --- Chuột phải phần tử: mục như bản cũ ---
function selectAllElements() { allSel.value = false; selIds.value = slide.value.els.map(e => e.id); selId.value = slide.value.els[0]?.id || ''; flash('Đã chọn tất cả ' + slide.value.els.length + ' phần tử trên slide.') }
function smoothElement() { const e = selected.value; if (!e) return; pushHistory(); e.smooth = !e.smooth; flash(e.smooth ? 'Đã làm mượt góc phần tử.' : 'Đã bỏ làm mượt.') }
function openLinkDialog() { urlInput.value = selected.value?.link || ''; dialog.value = 'link' }
function submitLink() {
  const e = selected.value; if (!e) { dialog.value = ''; return }
  const u = urlInput.value.trim()
  if (u && !/^(https?:\/\/|mailto:)/i.test(u)) { flash('Liên kết chưa đúng, cần bắt đầu bằng https://'); return }
  pushHistory(); e.link = u; dialog.value = ''
  flash(u ? 'Đã đặt liên kết cho phần tử (bấm khi trình chiếu để mở).' : 'Đã gỡ liên kết.')
}
function onPresentElClick(ev: MouseEvent, e: El) {
  if (!e.link) return
  ev.stopPropagation()
  window.open(e.link, '_blank', 'noopener')
}
async function saveElementImage() {
  const e = selected.value; if (!e) return
  const scale = 2, cw = Math.max(2, Math.round(e.w * scale)), ch = Math.max(2, Math.round(e.h * scale))
  const canvas = document.createElement('canvas'); canvas.width = cw; canvas.height = ch
  const g = canvas.getContext('2d'); if (!g) return
  g.globalAlpha = e.opacity
  const loadImg = (src: string) => new Promise<HTMLImageElement | null>(res => { const img = new Image(); img.crossOrigin = 'anonymous'; img.onload = () => res(img); img.onerror = () => res(null); img.src = src })
  if (e.type === 'image' && e.src) { const img = await loadImg(e.src); if (img) g.drawImage(img, 0, 0, cw, ch) }
  else if (e.type === 'chart') { const u = URL.createObjectURL(new Blob([chartSvg(e)], { type: 'image/svg+xml;charset=utf-8' })); const img = await loadImg(u); if (img) g.drawImage(img, 0, 0, cw, ch); URL.revokeObjectURL(u) }
  else if (e.type === 'shape' && e.shape === 'freehand' && e.points?.length) {
    g.strokeStyle = e.fill; g.lineWidth = 3 * scale; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath()
    e.points.forEach((pt, i) => i ? g.lineTo(pt.x * cw, pt.y * ch) : g.moveTo(pt.x * cw, pt.y * ch)); g.stroke()
  } else if (e.type === 'shape') {
    g.fillStyle = e.fill
    const clip = shapeClips[e.shape]
    if (['circle','ellipse','oval','smiley'].includes(e.shape)) { g.beginPath(); g.ellipse(cw/2, ch/2, cw/2, ch/2, 0, 0, Math.PI*2); g.fill() }
    else if (clip) {
      const pts = clip.replace(/^polygon\(|\)$/g, '').split(',').map(t => t.trim().split(/\s+/).map(v => parseFloat(v) / 100))
      g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px * cw, py * ch) : g.moveTo(px * cw, py * ch)); g.closePath(); g.fill()
    } else if (e.shape === 'round' || e.smooth) { g.beginPath(); g.roundRect(0, 0, cw, ch, Math.min(cw, ch) * 0.18); g.fill() }
    else g.fillRect(0, 0, cw, ch)
  } else if (e.type === 'text') {
    g.fillStyle = e.color; g.font = `${e.italic ? 'italic ' : ''}${e.bold ? '700 ' : ''}${e.fontSize * scale}px ${e.fontFamily}`
    e.text.split('\n').forEach((line, i) => g.fillText(line, 0, (i + 1) * e.fontSize * 1.28 * scale, cw))
  } else { g.fillStyle = e.fill; g.fillRect(0, 0, cw, ch) }
  const a = document.createElement('a')
  a.href = canvas.toDataURL('image/png'); a.download = 'hinh-slide-' + (cur.value + 1) + '.png'; a.click()
  flash('Đã lưu hình về PC (PNG).')
}

// Âm lượng clip kiểu CapCut: 0–300%. Phát thử dùng WebAudio GainNode để
// nghe trên 100%; lưu về PC thì ghi lại clip với gain đó (kèm nén giới hạn
// chống vỡ tiếng) bằng MediaRecorder, chạy theo thời lượng clip.
const mediaGainNodes = new WeakMap<HTMLMediaElement, GainNode>()
function applyVolumeToEl(e: El, el: HTMLMediaElement) {
  const vol = Math.min(300, Math.max(0, e.volume ?? 100)) / 100
  el.volume = Math.min(1, vol)
  if (!/^(data:|blob:)/i.test(e.src)) return
  try {
    let gain = mediaGainNodes.get(el)
    if (!gain) {
      const AC = window.AudioContext || (window as any).webkitAudioContext
      if (!AC) return
      const ac = new AC()
      const srcNode = ac.createMediaElementSource(el)
      gain = ac.createGain()
      const comp = ac.createDynamicsCompressor()
      comp.threshold.value = -3; comp.ratio.value = 12
      srcNode.connect(gain); gain.connect(comp); comp.connect(ac.destination)
      mediaGainNodes.set(el, gain)
      void ac.resume()
    }
    gain.gain.value = vol
  } catch { /* trình duyệt không hỗ trợ: nghe ở 100% */ }
}
function applyMediaVolume(e: El, ev: Event) { applyVolumeToEl(e, ev.target as HTMLMediaElement) }
// Kéo thanh âm lượng là nghe to/nhỏ ngay, kể cả clip đang phát.
function setMediaVolume(pct: number) {
  const e = selected.value; if (!e || e.type !== 'media') return
  e.volume = pct
  const el = document.querySelector<HTMLMediaElement>('[data-el-id="' + e.id + '"]')
  if (el) applyVolumeToEl(e, el)
}
async function exportClipWithVolume(e: El, volPct: number): Promise<boolean> {
  const res = await fetch(e.src)
  if (!res.ok) throw new Error('fetch ' + res.status)
  const blob = await res.blob()
  if ((blob.type || '').startsWith('text/html')) throw new Error('not a video file')
  const url = URL.createObjectURL(blob)
  const video = document.createElement('video')
  video.src = url; video.playsInline = true; video.preload = 'auto'
  try {
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve()
      video.onerror = () => reject(new Error('Không đọc được clip để chỉnh âm lượng.'))
    })
    const capture = (video as any).captureStream?.bind(video) || (video as any).mozCaptureStream?.bind(video)
    const AC = window.AudioContext || (window as any).webkitAudioContext
    if (!capture || !AC || typeof MediaRecorder === 'undefined') return false
    const ac = new AC()
    const srcNode = ac.createMediaElementSource(video)
    const gain = ac.createGain(); gain.gain.value = volPct / 100
    const comp = ac.createDynamicsCompressor()
    comp.threshold.value = -3; comp.knee.value = 6; comp.ratio.value = 12
    const dest = ac.createMediaStreamDestination()
    srcNode.connect(gain); gain.connect(comp); comp.connect(dest)
    // Vẽ qua canvas tối đa 1280px để giảm tải mã hóa, tránh sập tab với clip lớn.
    const scale = 1 // giữ nguyên độ phân giải gốc của clip
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(2, Math.round((video.videoWidth || 1280) * scale / 2) * 2)
    canvas.height = Math.max(2, Math.round((video.videoHeight || 720) * scale / 2) * 2)
    const g = canvas.getContext('2d')
    let raf = 0
    const draw = () => { g?.drawImage(video, 0, 0, canvas.width, canvas.height); raf = requestAnimationFrame(draw) }
    draw()
    const canvasStream = (canvas as any).captureStream ? canvas.captureStream(30) : capture()
    const stream = new MediaStream([
      ...canvasStream.getVideoTracks(),
      ...dest.stream.getAudioTracks(),
    ])
    const mime = ['video/mp4;codecs="avc1.640028,mp4a.40.2"', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm']
      .find(m => { try { return MediaRecorder.isTypeSupported(m) } catch { return false } }) || ''
    const rec = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: 8_000_000, audioBitsPerSecond: 192_000 })
    const chunks: Blob[] = []
    rec.ondataavailable = ev => { if (ev.data.size) chunks.push(ev.data) }
    const done = new Promise<void>(resolve => { rec.onstop = () => resolve() })
    const dur = Number.isFinite(video.duration) ? video.duration : 0
    const timer = window.setInterval(() => {
      const pct = dur ? Math.min(99, Math.round(video.currentTime / dur * 100)) : 0
      flash('Đang xuất clip âm lượng ' + volPct + '%: ' + pct + '% (chạy theo thời lượng clip, đừng đóng tab).')
    }, 1000)
    flash('Đang xuất clip âm lượng ' + volPct + '%… (chạy theo thời lượng clip, đừng đóng tab).')
    rec.start(500)
    await video.play()
    await new Promise<void>(resolve => { video.onended = () => resolve() })
    window.clearInterval(timer)
    cancelAnimationFrame(raf)
    rec.stop(); await done
    await ac.close().catch(() => {})
    const outType = rec.mimeType || mime || 'video/webm'
    const ext = outType.includes('mp4') ? 'mp4' : 'webm'
    const out = new Blob(chunks, { type: outType })
    if (!out.size) return false
    const a = document.createElement('a')
    a.href = URL.createObjectURL(out)
    a.download = 'clip-slide-' + (cur.value + 1) + '-am-luong-' + volPct + '.' + ext
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 4000)
    flash('Đã lưu clip về PC với âm lượng ' + volPct + '%.')
    return true
  } finally {
    video.pause(); video.removeAttribute('src'); URL.revokeObjectURL(url)
  }
}
// Lưu clip về PC từ menu chuột phải (yêu cầu user 2026-12-16): clip chèn từ
// máy là data URL nên tải trực tiếp; clip từ link fetch -> blob rồi tải,
// trang khác chặn CORS thì mở tab mới để tự lưu, không báo lỗi câm.
async function saveElementClip() {
  const e = selected.value
  if (!e || e.type !== 'media' || e.shape !== 'video' || !e.src) { flash('Chọn một clip trước rồi bấm lưu.'); return }
  const volPct = Math.round(Math.min(300, Math.max(0, e.volume ?? 100)))
  if (volPct !== 100) {
    try { if (await exportClipWithVolume(e, volPct)) return }
    catch { /* xuất chỉnh âm lượng lỗi: tải bản gốc bên dưới */ }
    flash('Trình duyệt không xuất được clip chỉnh âm lượng, đang tải bản gốc ' + '100%.')
  }
  const src = e.src
  let name = ''
  if (/^https?:\/\//i.test(src)) {
    try {
      const n = decodeURIComponent(new URL(src).pathname.split('/').pop() || '')
      if (/\.(mp4|webm|mov|avi|mkv|ogv|wmv|flv|mpeg|mpg|m4v|3gp)$/i.test(n)) name = n
    } catch { /* dùng tên mặc định bên dưới */ }
  }
  try {
    const res = await fetch(src)
    if (!res.ok) throw new Error('fetch ' + res.status)
    const blob = await res.blob()
    if ((blob.type || '').startsWith('text/html')) throw new Error('not a video file')
    if (!name) {
      const extMap: Record<string, string> = { 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'video/x-msvideo': 'avi', 'video/ogg': 'ogv', 'video/x-ms-wmv': 'wmv', 'video/mpeg': 'mpeg', 'video/3gpp': '3gp' }
      const m = /^data:([^;,]+)/.exec(src)
      const mime = blob.type || (m ? m[1].toLowerCase() : '')
      name = 'clip-slide-' + (cur.value + 1) + '.' + (extMap[mime] || 'mp4')
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob); a.download = name; a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 4000)
    flash('Đã lưu clip về PC.')
  } catch {
    if (/^https?:\/\//i.test(src)) { window.open(src, '_blank', 'noopener'); flash('Clip ở trang khác nên đã mở tab mới — bấm chuột phải vào clip để lưu.') }
    else flash('Không tải được clip này.')
  }
}
function startDrag(ev: PointerEvent, e: El) {
  thumbFocus.value = false
  ctx.value = null
  allSel.value = false
  if (ev.shiftKey && ev.button === 0 && editingId.value !== e.id) {
    // Shift+click: thêm/bỏ đối tượng khỏi nhóm chọn, không kéo
    if (selIds.value.includes(e.id)) {
      selIds.value = selIds.value.filter(id => id !== e.id)
      selId.value = selIds.value[selIds.value.length - 1] || ''
    } else {
      selIds.value = [...selIds.value, e.id]
      selId.value = e.id
    }
    return
  }
  if (!selIds.value.includes(e.id)) selIds.value = [e.id]
  selId.value = e.id
  if (e.locked || ev.button === 2 || editingId.value === e.id) return
  const group = slide.value.els.filter(x => selIds.value.includes(x.id) && !x.locked)
  const origins = group.map(x => ({ el: x, ox: x.x, oy: x.y }))
  let moved = false
  pointerTrack(ev, (dx, dy) => {
    if (!moved && Math.abs(dx) + Math.abs(dy) > 3) { pushHistory(); moved = true }
    for (const o of origins) {
      o.el.x = Math.round(Math.max(-o.el.w + 40, Math.min(W - 40, o.ox + dx)))
      o.el.y = Math.round(Math.max(0, Math.min(H - 24, o.oy + dy)))
    }
  })
}
function startResize(ev: PointerEvent, e: El, hd: Handle = 'se') {
  if (e.locked) return
  selId.value = e.id
  const ow = e.w, oh = e.h, ocx = e.x + e.w / 2, ocy = e.y + e.h / 2
  const rad = (e.rotate || 0) * Math.PI / 180, cos = Math.cos(rad), sin = Math.sin(rad)
  let moved = false
  pointerTrack(ev, (dx, dy) => {
    if (!moved && Math.abs(dx) + Math.abs(dy) > 2) { pushHistory(); moved = true }
    // Đổi delta chuột sang hệ tọa độ riêng của phần tử (đã xoay)
    const lx = dx * cos + dy * sin, ly = -dx * sin + dy * cos
    let nw = ow, nh = oh
    if (hd.includes('e')) nw = ow + lx
    if (hd.includes('w')) nw = ow - lx
    if (hd === 'n' || hd === 'ne' || hd === 'nw') nh = oh - ly
    if (hd === 's' || hd === 'se' || hd === 'sw') nh = oh + ly
    nw = Math.max(30, Math.min(W, nw)); nh = Math.max(20, Math.min(H, nh))
    if (ev.shiftKey && hd.length === 2) { // Shift + kéo góc: giữ tỉ lệ
      const ratio = ow / oh
      if (Math.abs(nw - ow) > Math.abs(nh - oh) * ratio) nh = nw / ratio; else nw = nh * ratio
    }
    const dw = nw - ow, dh = nh - oh
    // Tâm dịch chuyển để cạnh đối diện đứng yên (trong hệ riêng rồi quay về màn hình)
    const shiftX = hd.includes('e') ? dw / 2 : hd.includes('w') ? -dw / 2 : 0
    const shiftY = (hd === 's' || hd === 'se' || hd === 'sw') ? dh / 2 : (hd === 'n' || hd === 'ne' || hd === 'nw') ? -dh / 2 : 0
    const ncx = ocx + shiftX * cos - shiftY * sin
    const ncy = ocy + shiftX * sin + shiftY * cos
    e.w = Math.round(nw); e.h = Math.round(nh)
    e.x = Math.round(ncx - nw / 2); e.y = Math.round(ncy - nh / 2)
  })
}
function startRotate(ev: PointerEvent, e: El) {
  if (e.locked) return
  selId.value = e.id
  const rect = canvasRef.value?.getBoundingClientRect()
  if (!rect) return
  const cx = rect.left + (e.x + e.w / 2) / W * rect.width
  const cy = rect.top + (e.y + e.h / 2) / H * rect.height
  let moved = false
  const move = (m: PointerEvent) => {
    if (!moved) { pushHistory(); moved = true }
    let deg = Math.atan2(m.clientY - cy, m.clientX - cx) * 180 / Math.PI + 90
    if (m.shiftKey) deg = Math.round(deg / 15) * 15
    e.rotate = Math.round(((deg + 540) % 360) - 180)
  }
  const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up) }
  addEventListener('pointermove', move); addEventListener('pointerup', up)
}

// Kho bố cục + phong cách PPT AI (ý tưởng học từ Oh My PPT, code riêng của Office)
const AI_STYLES: Record<string,{bg:string;card:string;text:string;muted:string;accent:string;accent2:string}> = {
  xanh:{bg:'#091540',card:'#12266e',text:'#ffffff',muted:'#bae6fd',accent:'#38bdf8',accent2:'#f59e0b'},
  sang:{bg:'#ffffff',card:'#eef4ff',text:'#172554',muted:'#475569',accent:'#2563eb',accent2:'#f97316'},
  cam:{bg:'#fff7ed',card:'#ffedd5',text:'#431407',muted:'#7c2d12',accent:'#ea580c',accent2:'#0f766e'},
  tim:{bg:'#2e1065',card:'#3b1478',text:'#ffffff',muted:'#ddd6fe',accent:'#a78bfa',accent2:'#f472b6'},
  la:{bg:'#052e16',card:'#0a3d20',text:'#ffffff',muted:'#bbf7d0',accent:'#4ade80',accent2:'#facc15'},
  vang:{bg:'#111827',card:'#1f2937',text:'#f9fafb',muted:'#d1d5db',accent:'#d4af37',accent2:'#38bdf8'},
}
function fitFont(text:string, base:number, perLine:number){ const lines=Math.max(1,Math.ceil(text.length/perLine)); return Math.max(20, Math.round(base/Math.sqrt(lines))) }
function deckFromOutline(topic: string, items: { title: string; bullets: string[]; layout?: string }[]): Slide[] {
  localStorage.setItem('office-ai-style', aiStyle.value)
  const st = AI_STYLES[aiStyle.value] || AI_STYLES.xanh
  const out: Slide[] = [mkSlide(topic, st.bg, [
    mkEl({type:'shape',shape:'round',x:64,y:58,w:132,h:12,fill:st.accent}),
    mkEl({text:topic,x:64,y:104,w:832,h:190,fontSize:fitFont(topic,58,24),bold:true,color:st.text}),
    mkEl({text:'Bài thuyết trình tạo bằng AI — Office Tiếng Việt',x:64,y:330,w:800,h:56,fontSize:25,color:st.muted}),
    mkEl({type:'shape',shape:'round',x:64,y:452,w:832,h:10,fill:st.accent2}),
  ])]
  const layouts=['cards','steps','split','big','compare','quote']
  items.forEach((item,i)=>{
    const bullets=item.bullets.slice(0,4).filter(Boolean)
    const layout=layouts.includes(item.layout||'')?item.layout!:layouts[i%layouts.length]
    const els:El[]=[mkEl({type:'shape',shape:'round',x:64,y:42,w:72,h:9,fill:st.accent}),
      mkEl({text:item.title,x:64,y:62,w:832,h:104,fontSize:fitFont(item.title,44,30),bold:true,color:st.text})]
    if(layout==='cards'||layout==='compare'){
      const cols=bullets.length>2?2:Math.max(1,bullets.length), cw=cols===2?400:832
      bullets.forEach((b,j)=>{const x=64+(j%cols)*(cw+32),y=190+Math.floor(j/cols)*132
        els.push(mkEl({type:'shape',shape:'round',x,y,w:cw,h:112,fill:st.card}))
        els.push(mkEl({text:String(j+1),x:x+18,y:y+14,w:42,h:42,fontSize:28,bold:true,color:st.accent2}))
        els.push(mkEl({text:b,x:x+66,y:y+16,w:cw-84,h:84,fontSize:fitFont(b,25,34),color:st.text}))})
    } else if(layout==='steps'){
      bullets.forEach((b,j)=>{const y=186+j*72
        els.push(mkEl({type:'shape',shape:'ellipse',x:72,y,w:48,h:48,fill:j%2?st.accent2:st.accent}))
        els.push(mkEl({text:String(j+1),x:72,y:y+7,w:48,h:34,fontSize:24,bold:true,color:'#ffffff',align:'center'}))
        els.push(mkEl({text:b,x:146,y:y+4,w:740,h:58,fontSize:fitFont(b,27,52),color:st.text}))})
    } else if(layout==='split'){
      els.push(mkEl({type:'shape',shape:'round',x:64,y:190,w:300,h:272,fill:st.accent}))
      els.push(mkEl({text:String(i+1).padStart(2,'0'),x:92,y:238,w:244,h:110,fontSize:76,bold:true,color:'#ffffff',align:'center'}))
      els.push(mkEl({text:bullets.map(b=>'• '+b).join('\n'),x:404,y:196,w:492,h:266,fontSize:fitFont(bullets.join(' '),27,120),color:st.text}))
    } else if(layout==='big'||layout==='quote'){
      els.push(mkEl({text:'“',x:64,y:160,w:90,h:90,fontSize:76,bold:true,color:st.accent2}))
      els.push(mkEl({text:bullets[0]||item.title,x:150,y:190,w:740,h:150,fontSize:fitFont(bullets[0]||'',38,42),bold:true,color:st.text}))
      if(bullets.length>1) els.push(mkEl({text:bullets.slice(1).map(b=>'• '+b).join('   '),x:150,y:370,w:740,h:90,fontSize:23,color:st.muted}))
    }
    els.push(mkEl({text:String(i+2)+' / '+(items.length+1),x:796,y:492,w:100,h:28,fontSize:16,color:st.muted,align:'right'}))
    out.push(mkSlide(item.title,st.bg,els))
  })
  return out
}
function confirmReplaceDeck(action: string): boolean {
  const hasContent = slides.value.length > 1 || slides.value.some(s => s.els.some(e => (e.text || '').trim()))
  return !hasContent || confirm(action + ' sẽ thay toàn bộ bài hiện tại (' + slides.value.length + ' slide). Bài hiện tại vẫn khôi phục được bằng Hoàn tác. Tiếp tục?')
}
async function aiOneClickPptx() {
  if (!aiPrompt.value.trim()) { flash('Nhập chủ đề trước, ví dụ: Kế hoạch học tập hiệu quả.'); return }
  if (!confirmReplaceDeck('Tạo PowerPoint bằng AI')) return
  await aiCreate()
  if (slides.value.length) await exportPptx()
}
async function aiCreate() {
  const topic = aiPrompt.value.trim()
  if (aiBusy.value) return
  if (!topic) { flash('Nhập chủ đề trước, ví dụ: Kế hoạch học tập hiệu quả.'); return }
  aiBusy.value = true
  flash('AI đang tạo bài…',120000)
  const prompt = `Tạo dàn ý bài thuyết trình tiếng Việt về: "${topic}". Đúng ${aiCount.value - 1} mục nội dung (không tính trang bìa). Mỗi slide một thông điệp, tiêu đề là khẳng định mạnh, tối đa 4 ý, mỗi ý dưới 16 từ, ý chính rõ ràng. Chỉ trả về JSON array, không giải thích, dạng: [{"title":"...","layout":"cards|steps|split|big|compare|quote","bullets":["...","..."]}] — chọn layout hợp nội dung: cards ý song song, steps quy trình, split một ý lớn, big thông điệp, compare so sánh, quote trích dẫn`
  try {
    const text = await askAiText(prompt, { onWait: m => flash(m,120000), timeoutMs: 20000 })
    const match = text.match(/\[[\s\S]*\]/)
    const items = match ? JSON.parse(match[0]) : null
    if (!Array.isArray(items) || !items.length) throw new Error('AI trả về không đúng định dạng')
    pushHistory()
    deckTitle.value = topic
    slides.value = deckFromOutline(topic, items.map((it: any) => ({
      title: String(it?.title || 'Nội dung'),
      bullets: (Array.isArray(it?.bullets) ? it.bullets : []).map(String).filter(Boolean), layout: String(it?.layout || ''),
    })))
    resetMasters()
    cur.value = 0; selId.value = ''
    flash('AI đã tạo xong ' + slides.value.length + ' slide. Bạn sửa chữ/hình trực tiếp trên slide.')
  } catch (e: any) {
    if (aiSettings.provider !== 'free') {
      flash(e?.message || 'AI báo lỗi, chưa tạo được bài. Bạn về trang chủ bấm icon bánh răng kiểm tra key.')
      aiBusy.value = false
      return
    }
    pushHistory()
    deckTitle.value = topic
    slides.value = deckFromOutline(topic, [
      { title: 'Vấn đề cần giải quyết', bullets: ['Bối cảnh hiện tại của ' + topic, 'Điểm đau lớn nhất cần xử lý', 'Vì sao phải làm ngay'] },
      { title: 'Giải pháp đề xuất', bullets: ['Cách làm chính, gọn và rõ', 'Bước 1: chuẩn bị', 'Bước 2: triển khai', 'Bước 3: đo kết quả'] },
      { title: 'Lợi ích mang lại', bullets: ['Tiết kiệm thời gian', 'Giảm chi phí', 'Tăng chất lượng rõ rệt'] },
      { title: 'Kế hoạch hành động', bullets: ['Tuần 1: khởi động', 'Tuần 2–3: triển khai', 'Tuần 4: tổng kết, cải tiến'] },
      { title: 'Kết luận', bullets: ['Thông điệp chính cần nhớ', 'Hành động tiếp theo ngay hôm nay'] },
      { title: 'Rủi ro và cách xử lý', bullets: ['Rủi ro chính khi triển khai ' + topic, 'Cách phòng ngừa từ đầu', 'Phương án dự phòng nếu chậm tiến độ'] },
      { title: 'Đo lường kết quả', bullets: ['Chỉ số cần theo dõi mỗi tuần', 'Mốc kiểm tra và điều chỉnh', 'Bài học rút ra sau mỗi giai đoạn'] },
      { title: 'Câu hỏi thảo luận', bullets: ['Điểm nào cần cả nhóm thống nhất?', 'Ai chịu trách nhiệm bước tiếp theo?', 'Hạn hoàn thành cụ thể là khi nào?'] },
      { title: 'Tài nguyên cần chuẩn bị', bullets: ['Nhân sự và thời gian', 'Công cụ, dữ liệu, ngân sách', 'Người phê duyệt cuối cùng'] },
      { title: 'Tổng kết', bullets: ['Ba ý quan trọng nhất của ' + topic, 'Hành động bắt đầu ngay hôm nay'] },
    ].slice(0, Math.max(2, aiCount.value - 1)))
    resetMasters()
    cur.value = 0; selId.value = ''
    flash('AI miễn phí đang bận nên app dựng dàn ý mẫu đủ ' + slides.value.length + ' slide về “' + topic + '” — bạn sửa nội dung trực tiếp, hoặc bấm tạo lại sau ít phút.')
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
  const blob = new Blob([JSON.stringify({ app: 'Office Tiếng Việt — Slide', title: deckTitle.value, slides: slides.value, ratio: deckRatio.value, masters: masters.value, defaultLayoutId: defaultLayoutId.value }, null, 2)], { type: 'application/json' })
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
    const nm = normalizeMasters(data); masters.value = nm.masters; defaultLayoutId.value = nm.defaultLayoutId
    deck.forEach(s => { if (!s.layoutId) s.layoutId = defaultLayoutId.value })
    slides.value = deck
    if (data.title) deckTitle.value = String(data.title); if (data.ratio) deckRatio.value = String(data.ratio)
    cur.value = 0; selId.value = ''
    flash('Đã nhập bài gồm ' + deck.length + ' slide.')
  }).catch(() => flash('Không đọc được file JSON này.'))
  ;(ev.target as HTMLInputElement).value = ''
}
async function exportPptx() {
  if (pptxBusy.value) return
  // Học PPTGyan checkLayout: kiểm tra chữ tràn/tràn khung trước khi xuất
  const layoutIssues = checkDeck(true)
  if (layoutIssues.length) {
    const ok = window.confirm(`Có ${layoutIssues.length} điểm tràn chữ/khung:\n` + layoutIssues.slice(0, 5).map(i => '• ' + i.text).join('\n') + '\n\nBấm OK để vẫn xuất PPTX, Hủy để sửa trước (xem cột phải).')
    if (!ok) { flash('Đã hủy xuất — sửa các điểm tràn ở cột phải rồi xuất lại.'); return }
  }
  pptxBusy.value = true
  flash('Đang xuất file PPTX…')
  try {
    const [{ default: PptxGenJS }, { default: JSZip }] = await Promise.all([import('pptxgenjs'), import('jszip')])
    const pptx: any = new PptxGenJS()
    const sizeIn = deckRatio.value === '4:3' ? [10, 7.5] : deckRatio.value === '16:10' ? [12, 7.5] : deckRatio.value === '1:1' ? [7.5, 7.5] : [13.333, 7.5]
    pptx.defineLayout({ name: 'OFFICE', width: sizeIn[0], height: sizeIn[1] }); pptx.layout = 'OFFICE'
    pptx.title = deckTitle.value
    pptx.author = 'Huỳnh Anh Khoa — Office Tiếng Việt'
    const sx = (v: number) => v / W * sizeIn[0], sy = (v: number) => v / H * sizeIn[1]
    const hex = (c: string) => (c || '#000000').replace('#', '').slice(0, 6).toUpperCase()
    const shapeMap: Record<string, string> = { rect: 'rect', round: 'roundRect', circle: 'ellipse', triangle: 'triangle', line: 'rect', arrow: 'rightArrow' }
    for (const [si, s] of slides.value.entries()) {
      const sl = pptx.addSlide()
      sl.background = s.bgImage ? (s.bgImage.startsWith('data:') ? { data: s.bgImage } : { path: s.bgImage }) : { color: hex(s.bg) }
      for (const e of [...masterElsFor(s, si), ...s.els]) {
        const box = { x: sx(e.x), y: sy(e.y), w: Math.max(sx(e.w), 0.1), h: Math.max(sy(e.h), 0.05), rotate: e.rotate || 0, transparency: Math.round((1 - e.opacity) * 100) }
        try {
          if (e.type === 'text') {
            sl.addText(e.text, { ...box, fontSize: Math.max(8, Math.round(e.fontSize * 0.75)), fontFace: e.fontFamily, color: hex(e.color), bold: e.bold, italic: e.italic, underline: e.underline ? { style: 'sng' } : undefined, align: e.align, valign: 'top', margin: 0, lineSpacingMultiple: 1.15 })
          } else if (e.type === 'shape' && e.shape === 'merged' && e.parts?.length) {
            for (const part of e.parts) {
              sl.addShape(shapeMap[part.shape] || 'rect', {
                x: box.x + part.x * box.w, y: box.y + part.y * box.h,
                w: Math.max(part.w * box.w, 0.05), h: Math.max(part.h * box.h, 0.03),
                rotate: (e.rotate || 0) + (part.rotate || 0),
                transparency: Math.round((1 - e.opacity * part.opacity) * 100),
                fill: { color: hex(part.fill) }, line: { type: 'none' },
              })
            }
          } else if (e.type === 'shape') {
            sl.addShape(shapeMap[e.shape] || 'rect', { ...box, fill: { color: hex(e.fill) }, line: { type: 'none' } })
          } else if (e.type === 'image' && e.src) {
            const ct = clampCrop(e.cropTop) / 100, cr = clampCrop(e.cropRight) / 100, cb = clampCrop(e.cropBottom) / 100, cl = clampCrop(e.cropLeft) / 100
            const cropOpts = (ct || cr || cb || cl)
              ? { ...box, x: box.x + cl * box.w, y: box.y + ct * box.h, sizing: { type: 'crop', x: cl * box.w, y: ct * box.h, w: box.w * (1 - cl - cr), h: box.h * (1 - ct - cb) } }
              : box
            sl.addImage(e.src.startsWith('data:') ? { data: e.src, ...cropOpts } : { path: e.src, ...cropOpts })
          } else if (e.type === 'table' && e.rows.length) {
            const rows = e.rows.map((row, r) => row.map(cell => ({
              text: cell,
              options: { fontSize: Math.max(9, Math.round(e.fontSize * 0.6)), fontFace: e.fontFamily, bold: r === 0, color: r === 0 ? 'FFFFFF' : hex(e.color), fill: { color: r === 0 ? hex(e.fill) : 'FFFFFF' }, valign: 'middle' },
            })))
            sl.addTable(rows, { x: box.x, y: box.y, w: box.w, h: box.h, border: { type: 'solid', color: 'CBD5E1', pt: 1 } })
          } else if (e.type === 'chart' && e.data.length) {
            const kind = chartKind(e)
            const series = [{ name: e.text || 'Dữ liệu', labels: e.data.map(d => d.label), values: e.data.map(d => d.value) }]
            const sliceColors = [e.fill, '#ea580c', '#16a34a', '#7c3aed', '#ec4899', '#0891b2', '#ca8a04', '#dc2626'].map(hex)
            const base = { x: box.x, y: box.y, w: box.w, h: box.h, chartColors: [hex(e.fill)], showTitle: !!e.text, title: e.text, titleColor: hex(e.color), titleFontSize: 16, showLegend: false, showValue: true, dataLabelColor: hex(e.color), catAxisLabelColor: hex(e.color), valAxisLabelColor: hex(e.color) }
            if (kind === 'combo') {
              sl.addChart([
                { type: pptx.ChartType.bar, data: series.map(x => ({ ...x })), options: { barDir: 'col', chartColors: [hex(e.fill)] } },
                { type: pptx.ChartType.line, data: series.map(x => ({ ...x })), options: { chartColors: ['EA580C'], lineSize: 3 } },
              ], base)
            } else if (kind === 'scatter') {
              sl.addChart(pptx.ChartType.scatter, [
                { name: 'X', values: e.data.map((_, i) => i + 1) },
                { name: e.text || 'Dữ liệu', values: e.data.map(d => d.value) },
              ], { ...base, chartColors: sliceColors, showLegend: false })
            } else {
              const typeMap: Record<string, string> = { bar: 'bar', hbar: 'bar', line: 'line', area: 'area', pie: 'pie', donut: 'doughnut', radar: 'radar' }
              sl.addChart(pptx.ChartType[typeMap[kind] || 'bar'], series, {
                ...base,
                ...(kind === 'bar' || kind === 'hbar' ? { barDir: kind === 'hbar' ? 'bar' : 'col' } : {}),
                ...(kind === 'pie' || kind === 'donut' ? { chartColors: sliceColors, showLegend: true, showPercent: true } : {}),
                ...(kind === 'donut' ? { holeSize: 55 } : {}),
                ...(kind === 'line' || kind === 'area' ? { lineSize: 3 } : {}),
              })
            }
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
        const xml = transitionXml[slides.value[i].transition] || transitionXml.fade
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
// --- Mở PPTX / nhập Word / xuất ảnh / kiểm tra lỗi (tự đọc OOXML bằng JSZip) ---
const localName = (n: Node) => (n as Element).localName || n.nodeName.split(':').pop() || ''
const kids = (n: Node | null, name?: string): Element[] => n ? Array.from(n.childNodes).filter((c): c is Element => c.nodeType === 1 && (!name || localName(c) === name)) : []
const desc = (n: Node | null, name: string): Element[] => n ? Array.from((n as Element).getElementsByTagNameNS('*', name)) : []
const firstDesc = (n: Node | null, name: string) => desc(n, name)[0] || null
const childPath = (n: Node | null, ...names: string[]): Element | null => names.reduce<Element | null>((cur, name) => cur ? kids(cur, name)[0] || null : null, n as Element | null)
function resolveTarget(baseDir: string, target: string) {
  if (target.startsWith('/')) return target.slice(1)
  const parts = (baseDir + '/' + target).split('/'); const out: string[] = []
  for (const part of parts) { if (part === '..') out.pop(); else if (part && part !== '.') out.push(part) }
  return out.join('/')
}
async function relsMap(zip: any, path: string) {
  const map = new Map<string, { target: string; type: string }>()
  const file = zip.file(path); if (!file) return map
  const doc = new DOMParser().parseFromString(await file.async('string'), 'application/xml')
  const dir = path.replace(/\/_rels\/[^/]+$/, '')
  for (const rel of desc(doc, 'Relationship')) {
    const target = rel.getAttribute('Target') || ''
    map.set(rel.getAttribute('Id') || '', { target: rel.getAttribute('TargetMode') === 'External' ? target : resolveTarget(dir, target), type: rel.getAttribute('Type') || '' })
  }
  return map
}
const schemeColors: Record<string, string> = { dk1: '#000000', lt1: '#ffffff', dk2: '#44546a', lt2: '#e7e6e6', accent1: '#4472c4', accent2: '#ed7d31', accent3: '#a5a5a5', accent4: '#ffc000', accent5: '#5b9bd5', accent6: '#70ad47', hlink: '#0563c1', folHlink: '#954f72', tx1: '#000000', bg1: '#ffffff', tx2: '#44546a', bg2: '#e7e6e6' }
function colorOf(node: Element | null): string {
  if (!node) return ''
  const srgb = firstDesc(node, 'srgbClr'); if (srgb) return '#' + (srgb.getAttribute('val') || '000000').toLowerCase()
  const sys = firstDesc(node, 'sysClr'); if (sys?.getAttribute('lastClr')) return '#' + sys.getAttribute('lastClr')!.toLowerCase()
  const scheme = firstDesc(node, 'schemeClr'); if (scheme) return schemeColors[scheme.getAttribute('val') || ''] || ''
  return ''
}
function fillOf(spPr: Element | null): string {
  if (!spPr) return ''
  const solid = kids(spPr, 'solidFill')[0]
  return solid ? colorOf(solid) : ''
}
type GroupTr = { ox: number; oy: number; sx: number; sy: number; chx: number; chy: number }
function xfrmOf(node: Element, cx: number, cy: number, tr?: GroupTr) {
  const xfrm = firstDesc(node, 'xfrm')
  const off = xfrm ? kids(xfrm, 'off')[0] : null, ext = xfrm ? kids(xfrm, 'ext')[0] : null
  const num = (el: Element | null, attr: string, fallback: number) => { const v = Number(el?.getAttribute(attr)); return Number.isFinite(v) && v !== 0 ? v : fallback }
  let ex = num(off, 'x', cx * 0.08), ey = num(off, 'y', cy * 0.1)
  let ew = num(ext, 'cx', cx * 0.5), eh = num(ext, 'cy', cy * 0.15)
  if (tr) { ex = tr.ox + (ex - tr.chx) * tr.sx; ey = tr.oy + (ey - tr.chy) * tr.sy; ew *= tr.sx; eh *= tr.sy }
  return {
    x: Math.round(ex / cx * W), y: Math.round(ey / cy * H),
    w: Math.max(30, Math.round(ew / cx * W)), h: Math.max(20, Math.round(eh / cy * H)),
    rotate: Math.round((Number(xfrm?.getAttribute('rot')) || 0) / 60000),
  }
}
function groupTrOf(node: Element, parent?: GroupTr): GroupTr | undefined {
  const xfrm = firstDesc(node, 'xfrm')
  if (!xfrm) return parent
  const off = kids(xfrm, 'off')[0], ext = kids(xfrm, 'ext')[0]
  const chOff = kids(xfrm, 'chOff')[0], chExt = kids(xfrm, 'chExt')[0]
  const n = (el: Element | undefined, attr: string) => Number(el?.getAttribute(attr)) || 0
  let ox = n(off, 'x'), oy = n(off, 'y')
  let sx = n(chExt, 'cx') ? n(ext, 'cx') / n(chExt, 'cx') : 1
  let sy = n(chExt, 'cy') ? n(ext, 'cy') / n(chExt, 'cy') : 1
  const chx = n(chOff, 'x'), chy = n(chOff, 'y')
  if (parent) { ox = parent.ox + (ox - parent.chx) * parent.sx; oy = parent.oy + (oy - parent.chy) * parent.sy; sx *= parent.sx; sy *= parent.sy }
  return { ox, oy, sx, sy, chx, chy }
}
function textOfBody(txBody: Element | null) {
  if (!txBody) return { text: '', props: {} as Partial<El> }
  const lines: string[] = []; let props: Partial<El> = {}
  for (const p of kids(txBody, 'p')) {
    const pPr = kids(p, 'pPr')[0]
    const algn = pPr?.getAttribute('algn')
    let line = ''
    for (const r of kids(p)) {
      if (localName(r) === 'br') line += '\n'
      if (localName(r) !== 'r' && localName(r) !== 'fld') continue
      const t = kids(r, 't')[0]?.textContent || ''
      line += t
      if (!props.fontSize && t.trim()) {
        const rPr = kids(r, 'rPr')[0]
        const sz = Number(rPr?.getAttribute('sz'))
        props = {
          fontSize: sz ? Math.min(96, Math.max(10, Math.round(sz / 100 * 1.333))) : 28,
          bold: rPr?.getAttribute('b') === '1', italic: rPr?.getAttribute('i') === '1',
          underline: !!rPr?.getAttribute('u') && rPr.getAttribute('u') !== 'none',
          color: (rPr ? colorOf(kids(rPr, 'solidFill')[0] || null) : '') || '#1a1b23',
          fontFamily: (rPr ? kids(rPr, 'latin')[0]?.getAttribute('typeface') : '') || 'Segoe UI',
          align: algn === 'ctr' ? 'center' : algn === 'r' ? 'right' : 'left',
        }
      }
    }
    const lvl = Number(pPr?.getAttribute('lvl')) || 0
    const hasBullet = !!pPr && (kids(pPr, 'buChar').length > 0 || kids(pPr, 'buAutoNum').length > 0 || lvl > 0)
    if (line.trim()) lines.push((hasBullet ? '  '.repeat(lvl) + '• ' : '') + line)
  }
  return { text: lines.join('\n'), props }
}

// Mở PPTX theo cách PPTist: dùng thư viện pptxtojson (cùng thư viện PPTist
// dùng) để giữ đúng vị trí/kích thước/layout, rồi map sang phần tử Office.
// Lỗi thì rơi về bộ đọc OOXML tự viết bên dưới.
async function blobUrlToDataUrl(url: string): Promise<string> {
  const blob = await (await fetch(url)).blob()
  return await new Promise<string>((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result || ''))
    r.onerror = () => reject(new Error('Không đọc được media trong PPTX.'))
    r.readAsDataURL(blob)
  })
}
function parseRichText(html: string) {
  const doc = new DOMParser().parseFromString(html || '', 'text/html')
  const lines: string[] = []
  let props: Partial<El> = {}
  for (const p of Array.from(doc.querySelectorAll('p'))) {
    const text = (p.textContent || '').replace(/ /g, ' ')
    if (text.trim()) lines.push(text)
    if (!props.fontSize && text.trim()) {
      const span = p.querySelector('span') as HTMLElement | null
      const st = span?.style
      const align = (p as HTMLElement).style.textAlign
      props = {
        fontSize: st?.fontSize ? parseFloat(st.fontSize) : undefined,
        bold: st?.fontWeight === 'bold' || Number(st?.fontWeight) >= 600,
        italic: st?.fontStyle === 'italic',
        underline: (st?.textDecoration || '').includes('underline'),
        color: st?.color || undefined,
        fontFamily: (st?.fontFamily || '').replace(/['"]/g, '').split(',')[0] || undefined,
        align: align === 'center' ? 'center' : align === 'right' ? 'right' : 'left',
      }
    }
  }
  if (!lines.length && doc.body.textContent?.trim()) lines.push(doc.body.textContent.trim())
  return { text: lines.join('\n'), props }
}
async function openPptx(ev: Event) {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]; input.value = ''
  if (!file || pptxBusy.value) return
  pptxBusy.value = true; flash('Đang mở file PPTX…')
  try {
    const { parse } = await import('pptxtojson')
    const json: any = await parse(await file.arrayBuffer(), { imageMode: 'base64', videoMode: 'blob', audioMode: 'blob' })
    if (!json?.slides?.length) throw new Error('File PPTX không có slide nào đọc được.')
    const sx = W / (json.size?.width || W), sy = H / (json.size?.height || H)
    const box = (el: any) => ({
      x: Math.round((el.left || 0) * sx), y: Math.round((el.top || 0) * sy),
      w: Math.max(10, Math.round((el.width || 100) * sx)), h: Math.max(10, Math.round((el.height || 40) * sy)),
      rotate: Math.round(el.rotate || 0),
    })
    const fillColor = (fill: any) => fill?.type === 'color' ? String(fill.value || '') : ''
    let clipCount = 0, unsupported = 0
    const out: Slide[] = []
    for (const s of json.slides) {
      const els: El[] = []
      let title = ''
      const addEl = async (el: any): Promise<void> => {
        if (!el) return
        if (el.type === 'group' || el.type === 'diagram') {
          for (const child of el.elements || []) await addEl(child)
          return
        }
        if (el.type === 'text' || el.type === 'shape') {
          const { text, props } = parseRichText(el.content || '')
          const fill = fillColor(el.fill)
          const shapType = String(el.shapType || '')
          if (fill && el.type === 'shape' && shapType !== 'rect' || fill && !text.trim()) {
            const shapeMap2: Record<string, string> = { ellipse: 'circle', roundRect: 'round', triangle: 'triangle', rightArrow: 'arrow', line: 'line', straightConnector1: 'line' }
            els.push(mkEl({ type: 'shape', shape: shapeMap2[shapType] || 'rect', ...box(el), fill,
              borderColor: el.borderColor || '#333333', borderWidth: el.borderWidth || 0 }))
          }
          if (text.trim()) {
            if (!title) title = text.split('\n')[0].slice(0, 60)
            els.push(mkEl({ type: 'text', text, ...box(el),
              fontSize: props.fontSize ? Math.max(8, Math.round(props.fontSize * sy)) : 28,
              bold: !!props.bold, italic: !!props.italic, underline: !!props.underline,
              color: props.color || '#1a1b23', fontFamily: props.fontFamily || 'Segoe UI',
              align: props.align || 'left', link: el.link || '' }))
          }
          return
        }
        if (el.type === 'image') {
          const src = String(el.base64 || el.blob || '')
          if (src) els.push(mkEl({ type: 'image', src: src.startsWith('data:') || src.startsWith('blob:') || src.startsWith('http') ? src : 'data:image/png;base64,' + src, ...box(el) }))
          else unsupported++
          return
        }
        if (el.type === 'video' || el.type === 'audio') {
          if (el.blob) {
            els.push(mkEl({ type: 'media', shape: el.type, src: el.blob, ...box(el) }))
            clipCount++
          } else unsupported++
          return
        }
        if (el.type === 'table') {
          const rows = (el.data || []).map((row: any[]) => row.map((c: any) => String(c?.text || '')))
          if (rows.length) els.push(mkEl({ type: 'table', rows, ...box(el), fontSize: 22, color: '#1a1b23', fill: '#0037b0' }))
          return
        }
        if (el.type === 'chart') {
          const values = el.data?.[0]?.values || []
          const data = values.map((v: any) => ({ label: String(v.x ?? ''), value: Number(v.y) || 0 }))
          const kind = String(el.chartType || '').includes('line') ? 'line' : String(el.chartType || '').includes('pie') || String(el.chartType || '').includes('doughnut') ? 'pie' : 'bar'
          if (data.length) els.push(mkEl({ type: 'chart', shape: kind, data, ...box(el) }))
          else unsupported++
          return
        }
        if (el.type === 'math' && (el.text || el.latex)) {
          els.push(mkEl({ type: 'text', text: String(el.text || el.latex), ...box(el), fontSize: 28 }))
          return
        }
        unsupported++
      }
      const ordered = [...(s.layoutElements || []), ...(s.elements || [])]
        .sort((a: any, b: any) => (a.order || 0) - (b.order || 0))
      for (const el of ordered) await addEl(el)
      // Clip không đè lên chữ
      els.sort((a, b) => (a.type === 'media' ? 0 : 1) - (b.type === 'media' ? 0 : 1))
      const bg = fillColor(s.fill) || '#ffffff'
      const slide = mkSlide(title || ('Slide ' + (out.length + 1)), bg, els)
      slide.notes = String(s.note || '')
      const transKind = String(s.transition?.type || '')
      slide.transition = (['fade', 'push', 'wipe', 'zoom', 'split'] as string[]).includes(transKind) ? transKind : 'none'
      out.push(slide)
    }
    if (!out.length) throw new Error('Không đọc được slide nào trong file.')
    pushHistory()
    slides.value = out; cur.value = 0; selId.value = ''
    resetMasters()
    deckTitle.value = file.name.replace(/\.pptx$/i, '')
    const r = (json.size?.width || W) / (json.size?.height || H)
    deckRatio.value = Math.abs(r - 4/3) < 0.08 ? '4:3' : Math.abs(r - 16/10) < 0.08 ? '16:10' : Math.abs(r - 1) < 0.08 ? '1:1' : '16:9'
    flash('Đã mở PPTX gồm ' + out.length + ' slide (chữ, hình, ảnh, bảng' + (clipCount ? ', ' + clipCount + ' clip/âm thanh' : '') + ').'
      + (unsupported ? ' Có ' + unsupported + ' phần tử chưa đọc được nên layout có thể khác bản gốc.' : ''))
  } catch (err) {
    try { await openPptxManual(file) }
    catch { flash('Mở PPTX thất bại: ' + (err instanceof Error ? err.message : 'lỗi không rõ')) }
  } finally { pptxBusy.value = false }
}
async function openPptxManual(file: File) {
  try {
    const { default: JSZip } = await import('jszip')
    const zip = await JSZip.loadAsync(file)
    const presFile = zip.file('ppt/presentation.xml')
    if (!presFile) throw new Error('Không thấy ppt/presentation.xml — file có thể không phải PPTX.')
    const pres = new DOMParser().parseFromString(await presFile.async('string'), 'application/xml')
    const sldSz = firstDesc(pres, 'sldSz')
    const cx = Number(sldSz?.getAttribute('cx')) || 12192000, cy = Number(sldSz?.getAttribute('cy')) || 6858000
    const presRels = await relsMap(zip, 'ppt/_rels/presentation.xml.rels')
    const slidePaths: string[] = []
    for (const id of desc(pres, 'sldId')) {
      const rid = id.getAttribute('r:id') || id.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || ''
      const rel = presRels.get(rid)
      if (rel) slidePaths.push(rel.target)
    }
    if (!slidePaths.length) {
      Object.keys(zip.files).filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n))
        .sort((a, b) => Number(a.match(/\d+/)![0]) - Number(b.match(/\d+/)![0])).forEach(n => slidePaths.push(n))
    }
    if (!slidePaths.length) throw new Error('File PPTX không có slide nào đọc được.')
    let unsupported = 0, clipCount = 0
    const mime: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', bmp: 'image/bmp', webp: 'image/webp', svg: 'image/svg+xml', mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', avi: 'video/x-msvideo', wmv: 'video/x-ms-wmv', mkv: 'video/x-matroska', ogv: 'video/ogg', mpg: 'video/mpeg', mpeg: 'video/mpeg', mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4', ogg: 'audio/ogg' }
    const shapeMap: Record<string, string> = { ellipse: 'circle', roundRect: 'round', triangle: 'triangle', rightArrow: 'arrow', line: 'line', straightConnector1: 'line' }
    const out: Slide[] = []
    for (const path of slidePaths) {
      const slideFile = zip.file(path); if (!slideFile) continue
      const doc = new DOMParser().parseFromString(await slideFile.async('string'), 'application/xml')
      const rels = await relsMap(zip, path.replace(/([^/]+)$/, '_rels/$1.rels'))
      const bgNode = firstDesc(doc, 'bg')
      const bg = (bgNode ? colorOf(firstDesc(bgNode, 'solidFill')) : '') || '#ffffff'
      const transNode = firstDesc(doc, 'transition')
      const transKind = transNode ? localName(kids(transNode)[0] || transNode) : ''
      const transition: Transition = (['fade', 'push', 'wipe', 'zoom', 'split'] as string[]).includes(transKind) ? transKind as Transition : 'none'
      // Chữ placeholder có thể nằm ở slide layout (slide chỉ giữ khung trống):
      // đọc chữ layout theo loại placeholder để không mất text khi mở.
      const layoutPhText = new Map<string, { text: string; props: Partial<El> }>()
      for (const rel of rels.values()) {
        if (!rel.type.endsWith('/slideLayout') || !zip.file(rel.target)) continue
        const ldoc = new DOMParser().parseFromString(await zip.file(rel.target)!.async('string'), 'application/xml')
        for (const sp of desc(ldoc, 'sp')) {
          const ph = firstDesc(sp, 'ph'); if (!ph) continue
          const key = (ph.getAttribute('type') || 'body') + ':' + (ph.getAttribute('idx') || '')
          const got = textOfBody(kids(sp, 'txBody')[0] || null)
          if (got.text.trim()) layoutPhText.set(key, got)
        }
      }
      const els: El[] = []
      let title = ''
      const walk = async (parent: Element, tr?: GroupTr, relsUse = rels, skipPh = false) => {
        for (const node of kids(parent)) {
          const kind = localName(node)
          if (kind === 'grpSp') { await walk(node, groupTrOf(node, tr), relsUse, skipPh); continue }
          if (kind === 'AlternateContent') {
            const branch = kids(node, 'Choice')[0] || kids(node, 'Fallback')[0]
            if (branch) await walk(branch, tr, relsUse, skipPh)
            continue
          }
          if (kind === 'sp' || kind === 'cxnSp') {
            const phType = firstDesc(node, 'ph')?.getAttribute('type') || ''
            if (skipPh && firstDesc(node, 'ph')) continue
            let box = xfrmOf(node, cx, cy, tr)
            if (!firstDesc(node, 'xfrm')) { // placeholder kế thừa vị trí từ layout
              if (phType === 'title' || phType === 'ctrTitle') box = { x: 64, y: 44, w: 832, h: 110, rotate: 0 }
              else if (phType === 'subTitle') box = { x: 64, y: 180, w: 832, h: 80, rotate: 0 }
              else box = { x: 72, y: 180 + els.length * 8, w: 816, h: 300, rotate: 0 }
            }
            const spPr = kids(node, 'spPr')[0] || null
            const fill = fillOf(spPr)
            const prst = spPr ? firstDesc(spPr, 'prstGeom')?.getAttribute('prst') || 'rect' : 'rect'
            let { text, props } = textOfBody(kids(node, 'txBody')[0] || null)
            if (!text.trim() && phType) {
              const phEl = firstDesc(node, 'ph')
              const inherited = layoutPhText.get(phType + ':' + (phEl?.getAttribute('idx') || ''))
                || layoutPhText.get(phType + ':')
              if (inherited) { text = inherited.text; props = inherited.props }
            }
            const ph = firstDesc(node, 'ph')?.getAttribute('type') || ''
            if ((ph === 'title' || ph === 'ctrTitle') && text.trim()) title = text.split('\n')[0]
            if (fill && prst !== 'rect' || fill && !text) els.push(mkEl({ type: 'shape', shape: shapeMap[prst] || 'rect', ...box, fill }))
            if (text.trim()) {
              const darkBg = ['#091540', '#052e16', '#2e1065', '#111827', '#000000'].includes(bg.toLowerCase())
              els.push(mkEl({ type: 'text', text, ...box, ...props,
                fontSize: props.fontSize || (ph === 'title' || ph === 'ctrTitle' ? 48 : 28),
                color: props.color && props.color !== '#1a1b23' ? props.color : (darkBg ? '#ffffff' : '#1a1b23'),
                bold: props.bold || ph === 'title' || ph === 'ctrTitle' }))
            }
            else if (!fill) unsupported++
          } else if (kind === 'pic') {
            // Clip/âm thanh trong PPTX nằm trong p:pic: nvPr chứa videoFile/audioFile
            // (r:link) hoặc p14:media (r:embed), blip chỉ là ảnh bìa. Đọc file media
            // thật thành phần tử media để phát + chuột phải 'Lưu clip về PC' được.
            const mediaNode = firstDesc(node, 'videoFile') || firstDesc(node, 'audioFile') || firstDesc(node, 'media')
            const mediaRid = mediaNode?.getAttribute('r:link') || mediaNode?.getAttribute('r:embed')
              || mediaNode?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'link')
              || mediaNode?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'embed') || ''
            const mediaRel = mediaRid ? relsUse.get(mediaRid) : null
            if (mediaNode && mediaRel) {
              const isAudio = localName(mediaNode) === 'audioFile' || /\.(mp3|wav|m4a|ogg)(\?|$)/i.test(mediaRel.target)
              if (/^https?:\/\//i.test(mediaRel.target)) {
                els.push(mkEl({ type: 'media', shape: isAudio ? 'audio' : 'video', src: mediaRel.target, ...xfrmOf(node, cx, cy, tr) })); clipCount++
              } else {
                const mediaFile = zip.file(mediaRel.target)
                if (mediaFile) {
                  const ext = mediaRel.target.split('.').pop()?.toLowerCase() || 'mp4'
                  els.push(mkEl({ type: 'media', shape: isAudio ? 'audio' : 'video', src: `data:${mime[ext] || (isAudio ? 'audio/mpeg' : 'video/mp4')};base64,` + await mediaFile.async('base64'), ...xfrmOf(node, cx, cy, tr) })); clipCount++
                } else unsupported++
              }
            } else {
              const blip = firstDesc(node, 'blip')
              const rid = blip?.getAttribute('r:embed') || blip?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'embed') || ''
              const rel = relsUse.get(rid); const media = rel ? zip.file(rel.target) : null
              if (media && rel) {
                const ext = rel.target.split('.').pop()?.toLowerCase() || 'png'
                els.push(mkEl({ type: 'image', src: `data:${mime[ext] || 'image/png'};base64,` + await media.async('base64'), ...xfrmOf(node, cx, cy, tr) }))
              } else unsupported++
            }
          } else if (kind === 'graphicFrame') {
            const tbl = firstDesc(node, 'tbl')
            if (tbl) {
              const rows = desc(tbl, 'tr').map(tr => kids(tr, 'tc').map(tc => textOfBody(kids(tc, 'txBody')[0] || null).text.replace(/\n/g, ' ')))
              if (rows.length) els.push(mkEl({ type: 'table', rows, ...xfrmOf(node, cx, cy, tr), fontSize: 22, color: '#1a1b23', fill: '#0037b0' }))
            } else unsupported++ // biểu đồ/SmartArt: chưa đọc được
          }
        }
      }
      // Hình/chữ trang trí nằm ở slide layout (không phải placeholder) cũng là
      // layout của người ta: vẽ trước, slide vẽ đè lên sau.
      for (const rel of rels.values()) {
        if (!rel.type.endsWith('/slideLayout') || !zip.file(rel.target)) continue
        const ldoc = new DOMParser().parseFromString(await zip.file(rel.target)!.async('string'), 'application/xml')
        const lrels = await relsMap(zip, rel.target.replace(/([^/]+)$/, '_rels/$1.rels'))
        const ltree = firstDesc(ldoc, 'spTree')
        if (ltree) await walk(ltree, undefined, lrels, true)
      }
      const spTree = firstDesc(doc, 'spTree')
      if (spTree) await walk(spTree)
      // Clip không được đè lên chữ: đưa media xuống dưới, chữ/hình giữ nguyên
      // thứ tự tương đối và nằm trên clip như layout gốc.
      els.sort((a, b) => (a.type === 'media' ? 0 : 1) - (b.type === 'media' ? 0 : 1))
      if (!title) title = els.find(e => e.type === 'text' && e.text.trim())?.text.split('\n')[0].slice(0, 60) || ('Slide ' + (out.length + 1))
      let notes = ''
      for (const rel of rels.values()) {
        if (rel.type.endsWith('/notesSlide') && zip.file(rel.target)) {
          const ndoc = new DOMParser().parseFromString(await zip.file(rel.target)!.async('string'), 'application/xml')
          notes = desc(ndoc, 'txBody').map(b => textOfBody(b).text).filter(t => t.trim() && !/^\d+$/.test(t.trim())).join('\n')
        }
      }
      const s = mkSlide(title, bg, els); s.transition = transition; s.notes = notes
      out.push(s)
    }
    if (!out.length) throw new Error('Không đọc được slide nào trong file.')
    pushHistory()
    slides.value = out; cur.value = 0; selId.value = ''
    resetMasters()
    deckTitle.value = file.name.replace(/\.pptx$/i, '')
    const r = cx / cy
    deckRatio.value = Math.abs(r - 4/3) < 0.08 ? '4:3' : Math.abs(r - 16/10) < 0.08 ? '16:10' : Math.abs(r - 1) < 0.08 ? '1:1' : '16:9'
    flash(`Đã mở PPTX gồm ${out.length} slide (chữ, hình, ảnh, bảng${clipCount ? `, ${clipCount} clip/âm thanh` : ''}).` + (unsupported ? ` Có ${unsupported} phần tử chưa đọc được (biểu đồ/SmartArt/hiệu ứng phức tạp) nên layout có thể khác bản gốc.` : ''))
  } catch (err) {
    throw err
  }
}
async function importWord(ev: Event) {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]; input.value = ''
  if (!file) return
  try {
    const { default: JSZip } = await import('jszip')
    const zip = await JSZip.loadAsync(file)
    const docFile = zip.file('word/document.xml')
    if (!docFile) throw new Error('Không thấy nội dung Word trong file.')
    const doc = new DOMParser().parseFromString(await docFile.async('string'), 'application/xml')
    const paras = desc(doc, 'p').map(p => {
      const style = firstDesc(p, 'pStyle')?.getAttribute('w:val') || firstDesc(p, 'pStyle')?.getAttribute('val') || ''
      const text = desc(p, 't').map(t => t.textContent || '').join('').trim()
      return { style, text }
    }).filter(p => p.text)
    if (!paras.length) throw new Error('File Word không có chữ đọc được.')
    const out: Slide[] = []
    let current: { title: string; bullets: string[] } | null = null
    for (const p of paras) {
      if (/heading\s*1|title/i.test(p.style) || !current) {
        if (current) out.push(...deckFromOutline(current.title, [{ title: current.title, bullets: current.bullets.slice(0, 6) }]).slice(1))
        current = { title: p.text, bullets: [] }
        if (!/heading|title/i.test(p.style) && p.text.length > 80) { current.bullets.push(p.text); current.title = file.name.replace(/\.docx$/i, '') }
      } else current.bullets.push(p.text)
      if (current.bullets.length >= 6) { out.push(...deckFromOutline(current.title, [{ title: current.title, bullets: current.bullets }]).slice(1)); current = { title: current.title + ' (tiếp)', bullets: [] } }
    }
    if (current && (current.bullets.length || !out.length)) out.push(...deckFromOutline(current.title, [{ title: current.title, bullets: current.bullets.slice(0, 6) }]).slice(1))
    pushHistory()
    slides.value = out.length ? out : deckFromOutline(file.name, [{ title: 'Nội dung', bullets: paras.slice(0, 4).map(p => p.text) }])
    resetMasters()
    deckTitle.value = file.name.replace(/\.docx$/i, ''); cur.value = 0; selId.value = ''
    flash('Đã nhập Word thành ' + slides.value.length + ' slide (tiêu đề Heading 1 thành slide mới).')
  } catch (err) { flash('Nhập Word thất bại: ' + (err instanceof Error ? err.message : 'lỗi không rõ')) }
}
async function exportImage(format:'png'|'jpeg'='png') {
  const s = realSlide.value
  const scale = 2, cw = W * scale, ch = Math.round(W / ratioNum.value) * scale
  const canvas = document.createElement('canvas'); canvas.width = cw; canvas.height = ch
  const ctx = canvas.getContext('2d'); if (!ctx) return
  ctx.fillStyle = s.bg; ctx.fillRect(0, 0, cw, ch)
  const kx = cw / W, ky = ch / H
  const loadImg = (src: string) => new Promise<HTMLImageElement | null>(resolve => { const img = new Image(); img.crossOrigin = 'anonymous'; img.onload = () => resolve(img); img.onerror = () => resolve(null); img.src = src })
  if (s.bgImage) { const img = await loadImg(s.bgImage); if (img) ctx.drawImage(img, 0, 0, cw, ch) }
  for (const e of [...masterElsFor(s, cur.value), ...s.els]) {
    ctx.save(); ctx.globalAlpha = e.opacity
    ctx.translate((e.x + e.w / 2) * kx, (e.y + e.h / 2) * ky); ctx.rotate(e.rotate * Math.PI / 180); ctx.translate(-e.w / 2 * kx, -e.h / 2 * ky)
    if (e.type === 'shape') {
      const drawShape = (shape: string, fill: string, x: number, y: number, w: number, h: number, alpha: number) => {
        ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = fill
        if (['circle','ellipse','oval','smiley'].includes(shape)) { ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill() }
        else if (shape === 'triangle' || shape === 'isoTriangle') { ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill() }
        else if (shape === 'diamond') { ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w, y + h / 2); ctx.lineTo(x + w / 2, y + h); ctx.lineTo(x, y + h / 2); ctx.closePath(); ctx.fill() }
        else ctx.fillRect(x, y, w, h)
        ctx.restore()
      }
      if (e.shape === 'merged' && e.parts?.length) {
        for (const part of e.parts) drawShape(part.shape, part.fill, part.x * e.w * kx, part.y * e.h * ky, part.w * e.w * kx, part.h * e.h * ky, e.opacity * part.opacity)
      } else drawShape(e.shape, e.fill, 0, 0, e.w * kx, e.h * ky, e.opacity)
    } else if (e.type === 'image' && e.src) {
      const img = await loadImg(e.src)
      if (img) {
        const ct = clampCrop(e.cropTop) / 100, cr = clampCrop(e.cropRight) / 100, cb = clampCrop(e.cropBottom) / 100, cl = clampCrop(e.cropLeft) / 100
        ctx.drawImage(img, cl * img.naturalWidth, ct * img.naturalHeight, (1 - cl - cr) * img.naturalWidth, (1 - ct - cb) * img.naturalHeight,
          cl * e.w * kx, ct * e.h * ky, (1 - cl - cr) * e.w * kx, (1 - ct - cb) * e.h * ky)
      }
    } else if (e.type === 'table' && e.rows.length) {
      const cols = Math.max(...e.rows.map(r => r.length)), cellW = e.w * kx / cols, cellH = e.h * ky / e.rows.length
      e.rows.forEach((row, r) => row.forEach((cell, c) => {
        ctx.fillStyle = r === 0 ? e.fill : '#ffffff'; ctx.fillRect(c * cellW, r * cellH, cellW, cellH)
        ctx.strokeStyle = '#cbd5e1'; ctx.strokeRect(c * cellW, r * cellH, cellW, cellH)
        ctx.fillStyle = r === 0 ? '#ffffff' : e.color; ctx.font = `${r === 0 ? '700 ' : ''}${e.fontSize * 0.75 * scale}px ${e.fontFamily}`
        ctx.fillText(cell, c * cellW + 8 * scale, r * cellH + cellH / 2 + e.fontSize * 0.28 * scale, cellW - 12 * scale)
      }))
    } else if (e.type === 'chart' && e.data.length) {
      const svgUrl = URL.createObjectURL(new Blob([chartSvg(e)], { type: 'image/svg+xml;charset=utf-8' }))
      const img = await loadImg(svgUrl)
      if (img) ctx.drawImage(img, 0, 0, e.w * kx, e.h * ky)
      URL.revokeObjectURL(svgUrl)
    } else if (e.type === 'text') {
      ctx.fillStyle = e.color
      ctx.font = `${e.italic ? 'italic ' : ''}${e.bold ? '700 ' : ''}${e.fontSize * scale}px ${e.fontFamily}`
      ctx.textAlign = e.align === 'justify' ? 'left' : e.align
      const tx = e.align === 'center' ? e.w * kx / 2 : e.align === 'right' ? e.w * kx : 0
      let y = e.fontSize * scale
      for (const raw of e.text.split('\n')) {
        const words = raw.split(' '); let line = ''
        for (const word of words) {
          if (ctx.measureText(line + ' ' + word).width > e.w * kx && line) { ctx.fillText(line, tx, y); y += e.fontSize * 1.28 * scale; line = word }
          else line = line ? line + ' ' + word : word
        }
        ctx.fillText(line, tx, y); y += e.fontSize * 1.28 * scale
      }
      ctx.textAlign = 'left'
    }
    ctx.restore()
  }
  const a = document.createElement('a')
  a.href = canvas.toDataURL('image/'+format)
  a.download = `slide-${cur.value + 1}.${format==='jpeg'?'jpg':'png'}`; a.click()
  flash('Đã xuất ảnh slide ' + (cur.value + 1) + '.')
}

const libraryImages = ['https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800','https://images.unsplash.com/photo-1552664730-d307ca884978?w=800','https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800','https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800']
function download(name:string, blob:Blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();URL.revokeObjectURL(a.href)}
function exportPptist(){download((deckTitle.value||'bai-thuyet-trinh')+'.pptist',new Blob([JSON.stringify({app:'Office Tiếng Việt',format:'PPTIST',title:deckTitle.value,slides:slides.value,ratio:deckRatio.value,masters:masters.value,defaultLayoutId:defaultLayoutId.value},null,2)],{type:'application/json'}));flash('Đã xuất file PPTIST.')}
function designFix(){pushHistory();slides.value.forEach(s=>{s.els.forEach(e=>{e.x=Math.max(24,Math.min(W-e.w-24,e.x));e.y=Math.max(24,Math.min(H-e.h-24,e.y));if(e.type==='text'&&e.fontSize>=40){e.bold=true}if(e.type==='text'&&e.fontSize<18)e.fontSize=20})});flash('AI sửa thiết kế một chạm: đã căn khung an toàn, chữ chính đậm lớn, chữ phụ dễ đọc. Ctrl+Z hoàn tác.')}
function saveVersion(){versions.value.unshift({at:new Date().toLocaleString('vi-VN'),title:deckTitle.value,data:snapshot()});versions.value=versions.value.slice(0,20);localStorage.setItem('office-slides-versions',JSON.stringify(versions.value));flash('Đã lưu phiên bản.')}
function restoreVersion(i:number){pushHistory();restore(versions.value[i].data);dialog.value='';flash('Đã khôi phục phiên bản.')}
function findReplace(){if(!findText.value)return;pushHistory();let n=0;slides.value.forEach(s=>{s.title=s.title.split(findText.value).join(replaceText.value);s.notes=s.notes.split(findText.value).join(replaceText.value);s.els.forEach(e=>{n+=e.text.split(findText.value).length-1;e.text=e.text.split(findText.value).join(replaceText.value)})});dialog.value='';flash('Đã thay '+n+' chỗ.')}
function grayImages(){pushHistory();grayMode.value=!grayMode.value;slides.value.forEach(s=>s.els.forEach(e=>{if(e.type==='image')e.opacity=grayMode.value?0.35:1}));flash(grayMode.value?'Đã đổi hình thành khối xám nhạt.':'Đã hiện lại hình.')}

// --- Google Drive thật (dùng lại Client ID cũ của PPTist) ---
const DRIVE_CLIENT_ID='275489509262-ujiomnu8fd2ci6oerj4bb81bj24rfb3o.apps.googleusercontent.com'
let driveToken='';let driveTokenExp=0;let driveClient:any=null
function driveEnsureGis():Promise<boolean>{return new Promise(res=>{const w=window as any;if(w.google?.accounts?.oauth2)return res(true);const sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.onload=()=>res(!!(window as any).google?.accounts?.oauth2);sc.onerror=()=>res(false);document.head.appendChild(sc)})}
async function driveAuth(interactive=true):Promise<string>{
  if(driveToken&&driveTokenExp>Date.now()+30000)return driveToken
  if(!await driveEnsureGis())throw new Error('Chưa tải được Google đăng nhập, kiểm tra mạng.')
  const w=window as any
  return new Promise((resolve,reject)=>{
    if(!driveClient)driveClient=w.google.accounts.oauth2.initTokenClient({client_id:DRIVE_CLIENT_ID,scope:'https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/drive.file',callback:(r:any)=>{if(r.access_token){driveToken=r.access_token;driveTokenExp=Date.now()+(Number(r.expires_in)||3600)*1000;driveStatus.value='Drive: đã đăng nhập';void driveRemember();resolve(driveToken)}else reject(new Error('Google không cấp quyền Drive.'))},error_callback:(e:any)=>reject(new Error(e?.type==='popup_closed_by_user'?'Đã đóng cửa sổ đăng nhập Google.':'Đăng nhập Google thất bại.'))})
    driveClient.requestAccessToken({prompt:interactive?'':'none',hint:driveEmail.value||undefined})
  })
}
async function driveRemember(){try{const r=await fetch('https://www.googleapis.com/drive/v3/about?fields=user',{headers:{Authorization:'Bearer '+driveToken}});const d=await r.json();const em=d?.user?.emailAddress||'';if(em){driveEmail.value=em;localStorage.setItem('pptist_drive_account_hint',em)}}catch{}}
async function driveSave(silent=false){
  try{
    if(!silent)driveStatus.value='Drive: đang lưu…'
    const token=await driveAuth(!silent)
    const name=(deckTitle.value||'Bài thuyết trình')+'.pptist'
    const body=JSON.stringify({app:'Office Tiếng Việt',format:'PPTIST',title:deckTitle.value,slides:slides.value,ratio:deckRatio.value,masters:masters.value,defaultLayoutId:defaultLayoutId.value})
    let fileId=localStorage.getItem('office-drive-file-id')||''
    const boundary='office'+Date.now()
    const meta=fileId?{name}:{name,mimeType:'application/json'}
    const payload=`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${boundary}--`
    const url=fileId?`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=multipart`:'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart'
    const r=await fetch(url,{method:fileId?'PATCH':'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'multipart/related; boundary='+boundary},body:payload})
    if(!r.ok){if(r.status===404&&fileId){localStorage.removeItem('office-drive-file-id');return driveSave(silent)}throw new Error('Drive báo lỗi HTTP '+r.status)}
    const d=await r.json();if(d.id)localStorage.setItem('office-drive-file-id',d.id)
    driveStatus.value='Đã lưu Drive '+new Date().toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})
    if(!silent)flash('Đã lưu lên Google Drive'+(driveEmail.value?' ('+driveEmail.value+')':'')+'.')
  }catch(e:any){driveStatus.value='Drive chưa lưu';if(!silent)flash(e?.message||'Lưu Drive thất bại.')}
}
async function driveToggleAuto(){
  driveAuto.value=!driveAuto.value;localStorage.setItem('office-drive-auto',driveAuto.value?'1':'0')
  if(driveAuto.value){flash('Đã bật tự lưu Drive.');await driveSave()}else flash('Đã tắt tự lưu Drive.')
}
async function driveOpen(){
  try{
    const token=await driveAuth(true);driveStatus.value='Drive: đã đăng nhập'
    const q=encodeURIComponent("trashed=false and (name contains '.pptist' or mimeType='application/json')")
    const r=await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&orderBy=modifiedTime desc&pageSize=30&fields=files(id,name,modifiedTime)`,{headers:{Authorization:'Bearer '+token}})
    if(!r.ok)throw new Error('Drive báo lỗi HTTP '+r.status)
    const d=await r.json();driveFiles.value=(d.files||[]).map((f:any)=>({id:f.id,name:f.name,modifiedTime:f.modifiedTime?new Date(f.modifiedTime).toLocaleString('vi-VN'):''}))
    dialog.value='drive'
  }catch(e:any){flash(e?.message||'Mở Drive thất bại.')}
}
async function driveLoad(f:{id:string;name:string}){
  try{
    const token=await driveAuth(true)
    const r=await fetch(`https://www.googleapis.com/drive/v3/files/${f.id}?alt=media`,{headers:{Authorization:'Bearer '+token}})
    if(!r.ok)throw new Error('Tải file Drive lỗi HTTP '+r.status)
    const text=await r.text();pushHistory();restore(text)
    localStorage.setItem('office-drive-file-id',f.id);dialog.value=''
    driveStatus.value='Đã lưu Drive';flash('Đã mở từ Drive: '+f.name)
  }catch(e:any){flash(e?.message||'Mở file Drive thất bại.')}
}
let driveTimer=0
watch([slides,deckTitle,deckRatio],()=>{if(!driveAuto.value)return;window.clearTimeout(driveTimer);driveTimer=window.setTimeout(()=>void driveSave(true),5000)},{deep:true})

async function translateDeck(to:string){
  const texts=slides.value.flatMap(s=>[s.title,...s.els.filter(e=>e.type==='text').map(e=>e.text)]).filter(Boolean)
  if(!texts.length)return
  const t0=Date.now();flash('Đang dịch…',120000)
  const tick=window.setInterval(()=>flash('Đang dịch… '+Math.round((Date.now()-t0)/1000)+' giây',120000),1000)
  const done=(m:string)=>{window.clearInterval(tick);flash(m,10000)}
  const apply=(lines:string[])=>{pushHistory();let i=0;const out:any[]=[];slides.value.forEach(s=>{out.push(s);const copy=cloneSlideForPaste(s,false);copy.title=lines[i++]||s.title;copy.els.forEach(e=>{if(e.type==='text'&&e.text){const oldLen=e.text.length;e.text=lines[i++]||e.text;if(e.text.length>oldLen){const ratio=Math.sqrt(oldLen/Math.max(1,e.text.length));e.fontSize=Math.max(10,Math.floor((e.fontSize||28)*ratio))}}});out.push(copy)});slides.value=out}
  try{
    const text=await askAiText('Dịch sang '+(to==='ja'?'tiếng Nhật':'tiếng Việt')+', giữ nguyên số dòng, chỉ trả các dòng đã dịch:\n'+texts.join('\n'),{onWait:m=>flash(m,120000),timeoutMs:20000})
    apply(text.split('\n'));done('Đã thêm slide dịch ngay dưới mỗi slide gốc bằng '+(aiStatus.state==='fallback'&&aiStatus.provider===aiSettings.provider?'AI miễn phí ('+(aiSettings.provider==='gemini'?'Gemini':'Muse')+' đang bận)':aiSettings.provider==='gemini'?'Gemini':aiSettings.provider==='muse'?'Muse':'AI miễn phí')+'.')
  }catch(e:any){
    // AI bận/hết lượt: dịch dự phòng bằng Google Dịch miễn phí từng dòng.
    try{
      flash('AI đang bận, chuyển dịch dự phòng…',120000)
      const lines:string[]=[];const srcNames=new Set<string>()
      for(const line of texts){
        let out=''
        try{
          const r=await fetch('https://api.mymemory.translated.net/get?q='+encodeURIComponent(line.slice(0,480))+'&langpair='+(to==='ja'?'vi|ja':'ja|vi'))
          const d=await r.json();const tt=String(d?.responseData?.translatedText||'')
          if(tt&&!/MYMEMORY WARNING/i.test(tt)){out=tt;srcNames.add('MyMemory')}
        }catch{/* thử nguồn kế */}
        if(!out){
          const r=await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl='+to+'&dt=t&q='+encodeURIComponent(line))
          if(!r.ok)throw new Error('gtx '+r.status)
          const d=await r.json();out=(d?.[0]||[]).map((x:any)=>x?.[0]||'').join('');srcNames.add('Google Dịch')
        }
        lines.push(out||line)
      }
      apply(lines);done('Đã dịch toàn bài bằng '+([...srcNames].join(' + ')||'dịch dự phòng')+' (AI đang bận).')
    }catch{done(e?.message||'Dịch thất bại, thử lại sau.')}
  }
}
function imageToLayout(){const img=slide.value.els.find(e=>e.type==='image');pushHistory();applyLayout(img?'two':'bullets');flash('Đã dựng lại bố cục từ nội dung/ảnh hiện tại.')}
function resetSlide(){pushHistory();slide.value.els=[];slide.value.bg='#ffffff';slide.value.bgImage='';selId.value='';flash('Đã đặt lại slide.')}
type DeckTab={id:number;title:string;snap:string}
const deckTabs=ref<DeckTab[]>([{id:1,title:deckTitle.value,snap:''}])
const activeDeckId=ref(1)
function syncTab(){const d=deckTabs.value.find(x=>x.id===activeDeckId.value);if(d){d.title=deckTitle.value;d.snap=snapshot()}}
function loadSnap(snap:string){try{const data=JSON.parse(snap);slides.value=data.slides;deckTitle.value=data.title;cur.value=Math.min(data.cur||0,slides.value.length-1);if(data.ratio)deckRatio.value=data.ratio;if(data.masters)masters.value=data.masters;selId.value='';selIds.value=[];selectedSlideIds.value=[slides.value[cur.value].id]}catch{}}
function switchDeck(id:number){if(id===activeDeckId.value)return;syncTab();const d=deckTabs.value.find(x=>x.id===id);if(!d)return;activeDeckId.value=id;if(d.snap)loadSnap(d.snap);save()}
function closeDeck(id:number){const i=deckTabs.value.findIndex(x=>x.id===id);if(i<0)return;deckTabs.value.splice(i,1);if(!deckTabs.value.length){activeDeckId.value=Date.now();deckTabs.value=[{id:activeDeckId.value,title:'Bài thuyết trình chưa đặt tên',snap:''}];slides.value=defaultDeck();deckTitle.value='Bài thuyết trình chưa đặt tên';cur.value=0;selectedSlideIds.value=[slides.value[0].id]}else if(id===activeDeckId.value){const d=deckTabs.value[Math.max(0,i-1)];activeDeckId.value=d.id;if(d.snap)loadSnap(d.snap)}save();flash('Đã đóng bài, các bài còn lại vẫn ở tab bên cạnh.')}
function newDeck(){syncTab();const id=Date.now();deckTabs.value.push({id,title:'Bài thuyết trình chưa đặt tên',snap:''});activeDeckId.value=id;slides.value=defaultDeck();deckTitle.value='Bài thuyết trình chưa đặt tên';cur.value=0;selId.value='';selIds.value=[];selectedSlideIds.value=[slides.value[0].id];resetMasters();openMenu.value='';dialog.value='';save();flash('Đã tạo bài mới: 1 slide trống. Bài cũ vẫn ở tab bên cạnh.')}
function tagSlide(){slide.value.title=slideTag.value||slide.value.title;dialog.value='';flash('Đã gắn nhãn: '+slide.value.title)}
function cropSelected(){const e=selected.value;if(!e||e.type!=='image'){flash('Chọn một ảnh trước rồi bấm cắt.');return}showPanel.value=true;panelTab.value='style';flash('Kéo 4 thanh trượt Cắt ảnh ở cột phải để cắt trên / dưới / trái / phải.')}
function addLibraryImage(u:string){dialog.value='';addEl(mkEl({type:'image',src:u,x:180,y:110,w:600,h:338}))}
function addMediaFile(ev:Event,kind:string){const f=(ev.target as HTMLInputElement).files?.[0];if(!f)return;const r=new FileReader();r.onload=()=>addEl(mkEl({type:'media',shape:kind,src:String(r.result),x:180,y:100,w:600,h:kind==='video'?338:70}));r.readAsDataURL(f)}
function addMediaUrl(){urlInput.value='';dialog.value='mediaUrl'}
function submitMediaUrl(){const u=urlInput.value.trim();if(!/^https?:\/\//.test(u)){flash('Link chưa đúng, cần bắt đầu bằng https://');return}dialog.value='';addEl(mkEl({type:'media',shape:/\.(mp3|wav|ogg)(\?|$)/i.test(u)?'audio':'video',src:u,x:180,y:100,w:600,h:/\.(mp3|wav|ogg)(\?|$)/i.test(u)?70:338}))}
function addLatex(){latexInput.value='';dialog.value='latex'}
function submitLatex(){const f=latexInput.value.trim();if(!f){flash('Nhập công thức trước.');return}dialog.value='';addFormula(f.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g,'$1/$2').replace(/\\sqrt\{([^}]+)\}/g,'√$1').replace(/\\/g,''))}
function mergeShapes() {
  const shapes = slide.value.els.filter(e => e.type === 'shape' && !e.locked)
  if (shapes.length < 2) { flash('Cần ít nhất 2 hình chưa khóa trên slide để hợp nhất.'); return }
  pushHistory()
  const x = Math.min(...shapes.map(e => e.x)), y = Math.min(...shapes.map(e => e.y))
  const w = Math.max(...shapes.map(e => e.x + e.w)) - x, h = Math.max(...shapes.map(e => e.y + e.h)) - y
  // Giữ nguyên từng hình con (vị trí tương đối 0..1 trong khối) thay vì biến thành một khối bao ngoài.
  const parts: El[] = []
  for (const e of shapes) {
    if (e.shape === 'merged' && e.parts?.length) {
      for (const part of e.parts) parts.push(mkEl({ ...part, id: uid(), type: 'shape', parts: [],
        x: (e.x + part.x * e.w - x) / w, y: (e.y + part.y * e.h - y) / h,
        w: part.w * e.w / w, h: part.h * e.h / h, rotate: (e.rotate || 0) + (part.rotate || 0), opacity: e.opacity * part.opacity }))
    } else {
      parts.push(mkEl({ ...e, id: uid(), type: 'shape', parts: [],
        x: (e.x - x) / w, y: (e.y - y) / h, w: e.w / w, h: e.h / h }))
    }
  }
  const insertAt = Math.max(...shapes.map(e => slide.value.els.indexOf(e)))
  const merged = mkEl({ type: 'shape', shape: 'merged', x, y, w, h, fill: shapes[0].fill, parts })
  slide.value.els = slide.value.els.filter(e => !shapes.includes(e))
  slide.value.els.splice(Math.min(insertAt, slide.value.els.length), 0, merged)
  selId.value = merged.id
  flash('Đã hợp nhất ' + parts.length + ' hình thành một khối, giữ nguyên hình dáng và màu từng hình. Chuột phải để tách lại.')
}
function unmergeShapes() {
  const e = selected.value
  if (!e || e.shape !== 'merged' || !e.parts?.length) return
  pushHistory()
  const restored = e.parts.map(part => mkEl({ ...part, id: uid(), type: 'shape', parts: [],
    x: e.x + part.x * e.w, y: e.y + part.y * e.h, w: part.w * e.w, h: part.h * e.h,
    rotate: (e.rotate || 0) + (part.rotate || 0), opacity: e.opacity * part.opacity }))
  const idx = slide.value.els.indexOf(e)
  slide.value.els.splice(idx, 1, ...restored)
  selId.value = restored[0]?.id || ''
  flash('Đã tách khối hợp nhất thành ' + restored.length + ' hình riêng.')
}
async function aiFromLong(){const text=aiLong.value.trim();if(!text){flash('Dán văn bản dài trước.');return}aiPrompt.value=text.split('\n')[0].slice(0,80);const paras=text.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);pushHistory();slides.value=deckFromOutline(aiPrompt.value,paras.slice(0,9).map((p,i)=>({title:p.split(/[.!?]/)[0].slice(0,70)||('Phần '+(i+1)),bullets:p.split(/[.!?\n]/).map(x=>x.trim()).filter(Boolean).slice(1,5)})));deckTitle.value=aiPrompt.value;cur.value=0;flash('Đã chia văn bản dài thành '+slides.value.length+' slide.')}
function checkDeck(silent = false) {
  const found: { slide: number; text: string }[] = []
  slides.value.forEach((s, i) => {
    const label = `Slide ${i + 1} (${s.title}): `
    if (!s.els.length) found.push({ slide: i, text: label + 'slide trống.' })
    if (!s.els.some(e => e.type === 'text' && e.text.trim())) found.push({ slide: i, text: label + 'chưa có chữ/tiêu đề.' })
    for (const e of s.els) {
      if (e.x < 0 || e.y < 0 || e.x + e.w > W + 4 || e.y + e.h > H + 4) found.push({ slide: i, text: label + typeName(e.type) + ' nằm ngoài khung slide.' })
      if (e.type === 'text') {
        if (e.fontSize < 16) found.push({ slide: i, text: label + 'có chữ quá nhỏ (' + e.fontSize + 'px), khó đọc khi trình chiếu.' })
        // Đo chữ thật bằng canvas theo font/cỡ/đậm, chính xác hơn ước lượng ký tự
        const lines = measureTextLines(e)
        if (lines * e.fontSize * 1.28 > e.h + 4) found.push({ slide: i, text: label + 'chữ tràn hộp (' + lines + ' dòng): “' + e.text.slice(0, 36) + '…”' })
        if (e.color.toLowerCase() === s.bg.toLowerCase()) found.push({ slide: i, text: label + 'màu chữ trùng màu nền, sẽ không đọc được.' })
      }
      if (e.type === 'image' && !e.src) found.push({ slide: i, text: label + 'ảnh thiếu nguồn.' })
    }
  })
  issues.value = found; checked.value = true; panelTab.value = 'design'; showPanel.value = true
  if (!silent) flash(found.length ? `Kiểm tra xong: ${found.length} điểm cần xem ở cột phải, bấm từng dòng để tới slide đó.` : 'Kiểm tra xong: không phát hiện lỗi rõ ràng.')
  return found
}
let measureCtx: CanvasRenderingContext2D | null = null
function measureTextLines(e: any) {
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d')
  const ctx = measureCtx!
  ctx.font = `${e.bold ? '700' : '400'} ${e.fontSize}px ${e.fontFamily || "'Segoe UI',Arial,sans-serif"}`
  let lines = 0
  for (const para of String(e.text || '').split('\n')) {
    if (!para) { lines++; continue }
    let line = ''
    for (const word of para.split(/\s+/)) {
      const trial = line ? line + ' ' + word : word
      if (ctx.measureText(trial).width > e.w && line) { lines++; line = word } else line = trial
    }
    lines++
  }
  return lines
}
function printPdf() { closeMasterEdit(); save(); flash('Trong hộp in, chọn Lưu dưới dạng PDF.'); window.setTimeout(() => window.print(), 150) }
function startPresent() { closeMasterEdit(); present.value = true }
function toggleFullscreen() { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else document.documentElement.requestFullscreen().catch(() => flash('Trình duyệt không cho mở toàn màn hình.')) }
function presentNext() { if (cur.value < slides.value.length - 1) cur.value++; else present.value = false }
function presentPrev() { if (cur.value > 0) cur.value-- }

function onKey(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement)?.tagName
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target as HTMLElement)?.isContentEditable
  if (present.value) {
    if (e.key === 'Escape') present.value = false
    else if (['ArrowRight', 'ArrowDown', ' ', 'PageDown'].includes(e.key)) { e.preventDefault(); presentNext() }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) presentPrev()
    return
  }
  if (typing) return
  const mod = e.ctrlKey || e.metaKey
  const k = e.key.toLowerCase()
  if (e.key === 'Escape' && masterMode.value && !ctx.value && !drawKind.value) { closeMasterEdit() }
  else if (e.key === 'Escape') { ctx.value = null; selId.value = ''; allSel.value = false; if (drawKind.value) { drawKind.value = ''; flash('Đã hủy vẽ hình.') } }
  else if (e.key === 'F5') { e.preventDefault(); if (e.shiftKey) presentFrom(cur.value); else startPresent() }
  else if (mod && k === 'z' && e.shiftKey) { e.preventDefault(); redo() }
  else if (mod && k === 'z') { e.preventDefault(); undo() }
  else if (mod && k === 'y') { e.preventDefault(); redo() }
  else if (mod && k === 's') { e.preventDefault(); save(true) }
  else if (mod && k === 'd') { e.preventDefault(); if (thumbFocus.value && !selected.value) duplicateSelectedSlides(); else duplicateElement() }
  else if (mod && k === 'c') { e.preventDefault(); if (thumbFocus.value && !selected.value) copySlides(); else if (selected.value) copyElement() }
  else if (mod && k === 'x') { e.preventDefault(); if (thumbFocus.value && !selected.value) cutSlides(); else if (selected.value) copyElement(true) }
  else if (mod && k === 'v') { e.preventDefault(); if (clipboardKind.value === 'slide') pasteSlides(); else pasteElement() }
  else if (mod && k === 'm') { e.preventDefault(); addSlide() }
  else if (mod && k === 'f') { e.preventDefault(); dialog.value='find' }
  else if (mod && k === 'a') { e.preventDefault(); if (thumbFocus.value) selectAllSlides(); else selectAllElements() }
  else if (mod && k === 'l' && selected.value) { e.preventDefault(); toggleLock() }
  else if (mod && e.key === 'ArrowUp' && selected.value) { e.preventDefault(); if (e.shiftKey) layerTo(1); else layer(1) }
  else if (mod && e.key === 'ArrowDown' && selected.value) { e.preventDefault(); if (e.shiftKey) layerTo(-1); else layer(-1) }
  else if (e.key === 'Enter' && thumbFocus.value && !selected.value) { e.preventDefault(); addSlide() }
  else if ((e.key === 'Delete' || e.key === 'Backspace') && selId.value) deleteElement()
  else if (e.key === 'Delete' && thumbFocus.value) { e.preventDefault(); deleteSelectedSlides() }
  else if (e.key === 'PageDown') { e.preventDefault(); selectSlide(Math.min(slides.value.length - 1, cur.value + 1)) }
  else if (e.key === 'PageUp') { e.preventDefault(); selectSlide(Math.max(0, cur.value - 1)) }
  else if (e.key.startsWith('Arrow') && selected.value && !selected.value.locked) {
    e.preventDefault()
    const step = e.shiftKey ? 10 : 1
    for (const el of slide.value.els.filter(x => selIds.value.includes(x.id) && !x.locked)) {
      if (e.key === 'ArrowDown') el.y += step
      else if (e.key === 'ArrowUp') el.y -= step
      else if (e.key === 'ArrowLeft') el.x -= step
      else if (e.key === 'ArrowRight') el.x += step
    }
  }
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
.home-btn.icon-btn:hover{background:#11225e;color:#fff}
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
.notice-slot{height:32px;flex:none;background:transparent}
.notice{margin:0;padding:0 14px;height:32px;display:flex;align-items:center;background:#fef9c3;color:#713f12;font-size:13.5px;box-sizing:border-box;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* --- Ribbon kiểu PowerPoint --- */
.themes-row{align-items:center;padding-top:8px;gap:6px}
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
.thumb-row.dragging-slide{opacity:.45}
.thumb-row.drop-before-slide::before,.thumb-row.drop-after-slide::after{content:'';position:absolute;left:0;right:0;height:3px;background:#0037b0;border-radius:2px;z-index:3}
.thumb-row.drop-before-slide::before{top:-7px}
.thumb-row.drop-after-slide::after{bottom:-7px}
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
.el.selected{outline:2px dashed #38bdf8;outline-offset:2px}
.text-el{width:100%;height:100%;white-space:pre-wrap;word-break:break-word;line-height:1.28;overflow:hidden}
.text-el.editing{outline:2px solid #2563eb;outline-offset:3px;cursor:text;overflow:auto;user-select:text;background:rgba(37,99,235,.06)}
.table-el td.editing{cursor:text;user-select:text}
.table-el td.editing:focus{outline:2px solid #2563eb;outline-offset:-2px}
.chart-title-editor{position:absolute;top:2%;left:8%;width:84%;box-sizing:border-box;text-align:center;font-size:2.3cqw;font-weight:700;padding:.35em .5em;border:2px solid #2563eb;border-radius:8px;background:rgba(255,255,255,.94);outline:none;z-index:6}
.shape-el{width:100%;height:100%;position:relative}
.merged-part{position:absolute}
.shape-triangle{clip-path:polygon(50% 0,100% 100%,0 100%)}
.shape-arrow{clip-path:polygon(0 35%,65% 35%,65% 10%,100% 50%,65% 90%,65% 65%,0 65%)}
.img-el{width:100%;height:100%;object-fit:cover;border-radius:6px;display:block}
.table-el{width:100%;height:100%;border-collapse:collapse;background:#fff}
.table-el td{border:1px solid #cbd5e1;padding:.45em .6em;vertical-align:middle}
.table-el td.head{font-weight:700}
.chart-el{width:100%;height:100%;display:flex;box-sizing:border-box}
.chart-svg{flex:1;width:100%;height:100%;min-height:0;display:block}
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
.issues{background:#fffbeb;border:1px solid #fde68a;border-radius:4px;padding:10px 12px;margin-bottom:12px;font-size:13px}
.issues ul{margin:6px 0 0;padding-left:16px}.issues li{cursor:pointer;margin-bottom:5px;line-height:1.45}.issues li:hover{color:#4182e0}
.anim-fade{animation:elFade .7s ease both}.anim-fly{animation:elFly .7s ease both}
.anim-zoom{animation:elZoom .6s ease both}.anim-spin{animation:elSpin .8s ease both}.anim-bounce{animation:elBounce .8s ease both}
@keyframes elFade{from{opacity:0}to{opacity:1}}
@keyframes elFly{from{opacity:0;translate:-60px 0}to{opacity:1;translate:0 0}}
@keyframes elZoom{from{opacity:0;scale:.6}to{opacity:1;scale:1}}
@keyframes elSpin{from{opacity:0;rotate:-8deg}to{opacity:1;rotate:0deg}}
@keyframes elBounce{0%{opacity:0;translate:0 40px}60%{opacity:1;translate:0 -10px}100%{translate:0 0}}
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
.panel h3{color:#555;border-top-color:#e8e8e8}
.panel input,.panel textarea,.panel select{border-radius:4px!important;border-color:#d9d9d9!important}
.panel input:focus,.panel textarea:focus,.panel select:focus{outline:none;border-color:#4182e0!important}
.panel input[type=range]{accent-color:#4182e0}
.btn{border-radius:4px;border-color:#d9d9d9;padding:6px 10px;font-size:13px}
.btn:hover:not(:disabled){border-color:#4182e0;color:#4182e0}
.btn.on{background:#eaf2fd;border-color:#4182e0;color:#4182e0}
.hint{background:#fff;border-color:#e3e3e3;border-radius:4px}
.el.selected{outline:1.5px dashed #4182e0}
.resize{border-color:#4182e0;width:14px;height:14px;right:-7px;bottom:-7px}
@media print{
  .app{position:static;background:#fff;overflow:visible}
  .print-area{display:block}
  .print-slide{width:100%;box-shadow:none;border-radius:0;page-break-after:always;break-after:page}
  @page{size:landscape;margin:8mm}
}

/* --- Menu trái dọc kiểu PPTist cũ, không ribbon --- */
.toolrail{width:64px;flex:none;background:#fff;border-right:1px solid #e3e3e3;display:flex;flex-direction:column;align-items:stretch;padding:6px 0;overflow-y:auto;overflow-x:hidden}
.toolrail button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:9px 2px;border:none;border-left:3px solid transparent;background:none;cursor:pointer;font-size:11px;color:#666;line-height:1.25}
.toolrail button .ms{font-size:20px;color:#888}
.toolrail button:hover{color:#4182e0;background:#f5f9ff}
.toolrail button:hover .ms{color:#4182e0}
.toolrail button.on{color:#4182e0;border-left-color:#4182e0;background:#eaf2fd;font-weight:600}
.toolrail button.on .ms{color:#4182e0}
.panel-head h2{font-size:14px;color:#333;padding:10px 2px}
.canvas{width:min(1120px,100%,max(300px,calc((100dvh - 140px)*1.7778)))}
@media(max-width:900px){
  main{flex-direction:row;flex-wrap:wrap}
  .toolrail{order:0;width:52px}
  .toolrail button{font-size:10px;padding:8px 1px}
  .slides{order:1;flex:1;width:auto}
  .stage{order:2;flex:1 1 100%;min-height:0}
  .canvas{width:min(1120px,100%,max(280px,calc((100dvh - 300px)*1.7778)))}
}
@media print{.toolrail{display:none!important}}

/* --- Khung node 8 điểm + xoay + menu chuột phải kiểu PPTist --- */
.stage .canvas{overflow:visible}
.el{box-sizing:border-box}
.el.selected.locked{outline:1.5px dashed #f59e0b}
.node{position:absolute;width:10px;height:10px;background:#fff;border:1.5px solid #4182e0;border-radius:2px;transform:translate(-50%,-50%);z-index:5;touch-action:none;box-sizing:border-box}
.node-nw{left:0;top:0;cursor:nwse-resize}.node-n{left:50%;top:0;cursor:ns-resize}
.node-ne{left:100%;top:0;cursor:nesw-resize}.node-e{left:100%;top:50%;cursor:ew-resize}
.node-se{left:100%;top:100%;cursor:nwse-resize}.node-s{left:50%;top:100%;cursor:ns-resize}
.node-sw{left:0;top:100%;cursor:nesw-resize}.node-w{left:0;top:50%;cursor:ew-resize}
.node:hover{background:#4182e0}
.rotate-stem{position:absolute;left:50%;top:-26px;width:1.5px;height:26px;background:#4182e0;transform:translateX(-50%);z-index:4;pointer-events:none}
.rotate-handle{position:absolute;left:50%;top:-38px;width:20px;height:20px;border-radius:50%;background:#fff;border:1.5px solid #4182e0;color:#4182e0;font-size:14px;line-height:18px;text-align:center;transform:translate(-50%,-50%);cursor:grab;z-index:5;touch-action:none;user-select:none}
.rotate-handle:active{cursor:grabbing;background:#eaf2fd}
.lock-badge{position:absolute;left:50%;top:-30px;transform:translateX(-50%);font-size:15px;z-index:5;pointer-events:none}
.ctx-backdrop{position:fixed;inset:0;z-index:9990}
.ctx-menu{position:fixed;z-index:9991;width:228px;max-height:calc(100dvh - 8px);overflow-y:auto;background:#fff;border:1px solid #d9d9d9;border-radius:6px;box-shadow:0 10px 32px #0003;padding:5px 0;font-size:13.5px;color:#333}
.ctx-menu button{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;text-align:left;background:none;border:none;padding:8px 14px;cursor:pointer;font:inherit}
.ctx-menu button:hover:not(:disabled){background:#eaf2fd;color:#4182e0}
.ctx-menu button:disabled{opacity:.4;cursor:default}
.ctx-menu button small{color:#999;font-size:11.5px}
.ctx-menu hr{border:none;border-top:1px solid #eee;margin:5px 0}
.ctx-menu .ctx-danger:hover{background:#fef2f2;color:#dc2626}
.ctx-menu.thumb-ctx-menu{width:232px;overflow:visible;padding:6px 0;border-radius:8px;font-size:14px}
.ctx-menu.thumb-ctx-menu>button,.ctx-menu.thumb-ctx-menu .ctx-submenu-btn{padding:8px 16px;line-height:1.35}
.ctx-menu.thumb-ctx-menu button small{font-size:12px;color:#aaa;white-space:nowrap}
.ctx-submenu-wrap{position:relative}
.ctx-submenu{position:absolute;left:calc(100% - 2px);top:-6px;width:208px;background:#fff;border:1px solid #d9d9d9;border-radius:8px;box-shadow:0 10px 32px #0003;padding:6px 0;display:none;z-index:2}
.ctx-submenu-wrap:hover .ctx-submenu,.ctx-submenu-wrap:focus-within .ctx-submenu{display:block}
.ctx-flip .ctx-submenu{left:auto;right:calc(100% - 2px)}
.ctx-submenu button{padding:8px 16px}
.section-row{flex:none;margin:2px 0 8px;padding-left:23px}
.section-row input{width:100%;box-sizing:border-box;border:none;border-bottom:1px solid #d7e3f5;background:transparent;color:#4182e0;font:inherit;font-size:12.5px;font-weight:700;padding:3px 2px;outline:none}
.section-row input:focus{border-bottom-color:#4182e0;background:#f3f7fd}
.thumb-row.multi .thumb{border-color:#4182e0;box-shadow:0 0 0 2px #cfe2fa}
.thumb-row.multi .thumb-num{color:#4182e0;font-weight:700}
@media(max-width:900px){.section-row{width:112px;padding-left:0;align-self:center;margin:0}}
.align-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:12px}
.align-grid .btn{justify-content:center;padding:7px 2px}
.locked-panel{opacity:.5;pointer-events:none}
.shortcuts{line-height:1.7}
@media print{.node,.rotate-handle,.rotate-stem,.lock-badge,.ctx-menu,.ctx-backdrop{display:none!important}}

/* --- Layout PPTist cũ theo ảnh chủ gửi --- */
.topbar{height:48px;background:#fff;border-bottom:1px solid #e5e5e5;padding:0 12px;gap:4px}
.topbar .icon-btn{width:34px;height:34px;color:#555}
.topbar .icon-btn .ms{font-size:20px}
.deck-title{flex:0 1 auto;width:220px;font-size:14px;color:#333}
.saved{color:#999}
.ai-text{background:none;border:none;color:#4182e0;font-weight:700;font-size:16px;cursor:pointer;padding:6px}
.tabrow{height:36px;flex:none;background:#fff;border-bottom:1px solid #e5e5e5;display:flex;align-items:flex-end;padding:0 8px;gap:4px}
.deck-tab{display:flex;align-items:center;gap:8px;height:35px;padding:0 10px;border-bottom:2px solid #4182e0;font-size:13px;color:#333;max-width:260px}
.deck-tab span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.deck-tab button,.tab-add{background:none;border:none;cursor:pointer;color:#888;font-size:16px}
.toolbar{height:40px;flex:none;background:#fff;border-bottom:1px solid #e8e8e8;display:flex;align-items:center;justify-content:space-between;padding:0 16px 0 12px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}
.toolbar::-webkit-scrollbar{display:none}
.tb-left,.tb-right{display:flex;align-items:center;flex:none}
.tb-left{gap:14px}.tb-right{gap:17px;margin-left:32px}
.tb-gap{width:18px}
.tb-btn{height:32px;min-width:20px;padding:0 1px;border:0;background:transparent;color:#3d4451;border-radius:4px;display:inline-flex;align-items:center;justify-content:center;gap:3px;cursor:pointer}
.tb-btn:hover:not(:disabled),.tb-btn.on{color:#2f6fd0;background:#f3f7fd}
.tb-btn:disabled{color:#c3c8d0;cursor:default}
.tb-ico{width:19px;height:19px;display:block}
.tb-caret{width:9px;height:6px;color:#7a828e;margin-top:1px}
.tb-letter{font-family:Georgia,'Times New Roman',serif;font-size:19px;line-height:1;color:inherit}
.tb-letter.sigma{font-size:18px}.tb-letter.omega{font-size:18px}
.tool-add{background:none;border:none;border-right:1px solid #e5e5e5;padding:6px 12px 6px 4px;font-size:13.5px;color:#333;cursor:pointer;white-space:nowrap}
.tool-sep{width:1px;height:22px;background:#e5e5e5;margin:0 8px;flex:none}
.tool-letter{font-size:16px;font-weight:600}
.tool-text{display:inline-flex;align-items:center;gap:5px;background:none;border:none;font-size:13px;color:#444;cursor:pointer;padding:6px 8px;white-space:nowrap;border-radius:4px}
.tool-text:hover{background:#f0f0f0;color:#4182e0}.tool-text .ms{font-size:18px}
.zoom-val{font-size:13px;color:#555;min-width:38px;text-align:center}
.slides{width:160px;background:#fff;border-right:1px solid #e5e5e5;padding:14px 12px 0;display:flex;flex-direction:column}
.slides .thumb-row{flex:none}
.thumb{border-radius:6px;padding:0;overflow:hidden}
.thumb-row.on .thumb{border:2px solid #4182e0}
.thumb-canvas{border-radius:5px}
.slides-foot{margin-top:auto;flex:none;padding:10px 2px;border-top:1px solid #eee;font-size:12.5px;color:#666;background:#fff}
.stage{background:#eef1f6}
.canvas-wrap{padding:28px 24px 14px}
.canvas-zoom{margin:auto;max-width:1120px}
.canvas{width:100%;box-shadow:0 1px 6px #0002}
.notes-area{flex:none;background:#fff;border-top:1px solid #e5e5e5;padding:8px 14px 10px}
.notes-head{display:flex;align-items:center;font-size:13px;color:#333}
.notes-ai{padding:4px 10px;font-size:12.5px;border-radius:999px}
.notes-area textarea{width:100%;border:none;resize:none;height:34px;font:inherit;font-size:13.5px;color:#555;padding:6px 0 0;box-sizing:border-box;background:transparent}
.notes-area textarea:focus{outline:none}
.notes-area textarea::placeholder{color:#aaa}
.statusbar{display:none}
.panel{width:260px;background:#fff;border-left:1px solid #e5e5e5;padding:0;display:flex;flex-direction:column;overflow:hidden}
.panel-tabs{flex:none;height:40px;display:flex;align-items:stretch;border-bottom:1px solid #e5e5e5;background:#fff}
.panel-tabs>button{flex:1;background:none;border:none;border-left:1px solid #f0f0f0;font-size:13.5px;color:#444;cursor:pointer;padding:0 2px}
.panel-tabs>button.on{color:#4182e0;font-weight:600;box-shadow:inset 0 -2px 0 #4182e0}
.panel-body{flex:1;overflow-y:auto;overflow-x:hidden;padding:14px 16px}
.panel h3.sec{border-top:none;padding-top:0;margin:20px 0 12px;font-size:13px;letter-spacing:.02em;color:#222;text-transform:uppercase;display:flex;justify-content:space-between;align-items:center}
.panel-body>div>h3.sec:first-child{margin-top:2px}
.sec-more{background:none;border:none;color:#666;font-size:12.5px;cursor:pointer;text-transform:none}
.bg-row,.ratio-row{display:flex;gap:8px;align-items:center;margin-bottom:12px}
.bg-row select{flex:1}.bg-row input[type=color]{flex:1;width:auto}
.ratio-row select{flex:1}.ratio-row span{font-size:12.5px;color:#999;white-space:nowrap}
.check-row{display:flex!important;align-items:center;gap:8px}
.master-note{font-size:12.5px;color:#999;margin:0 0 12px}
.theme-colors{margin-bottom:12px}
.theme-sw{display:flex;gap:0;border:1px solid #ddd;border-radius:4px;overflow:hidden}
.theme-sw button{width:22px;height:24px;border:none;cursor:pointer;padding:0}
@media(max-width:900px){
  .slides{width:auto;flex-direction:row;padding:10px}
  .slides-foot{display:none}
  .panel{width:auto}
  .deck-title{width:130px}
  .saved{display:none}
}
@media print{.tabrow,.toolbar,.notes-area,.panel-tabs{display:none!important}}

.toolbar .icon-btn.on{background:#eaf2fd;color:#4182e0}
.menu-backdrop{position:fixed;inset:0;z-index:60}
.tool-menu{position:absolute;top:126px;left:50%;transform:translateX(-50%);z-index:61;background:#fff;border:1px solid #e3e3e3;border-radius:6px;box-shadow:0 8px 28px rgba(0,0,0,.16);padding:8px;max-height:min(72vh,640px);overflow-y:auto}
.shape-menu{width:min(396px,94vw);max-height:calc(100dvh - 142px);overflow-y:auto;overflow-x:hidden;scrollbar-width:thin;scrollbar-color:#c4cdd8 transparent;padding:10px 12px}
.menu-head{background:#f0f0f0;color:#555;font-size:13px;padding:5px 10px;margin:8px 0 8px;border-left:3px solid #c9c9c9}
.menu-head:first-child{margin-top:0}
.shape-grid{display:grid;grid-template-columns:repeat(9,1fr);gap:2px}
.shape-grid button{min-height:38px;aspect-ratio:1;border:none;background:none;cursor:pointer;display:grid;place-items:center;border-radius:4px;padding:4px}
.shape-grid button:hover{background:#eaf2fd}
.shape-icon{display:block;width:27px;height:27px;fill:none;stroke:#8b8b8b;stroke-width:5;stroke-linecap:round;stroke-linejoin:round;overflow:visible}
.shape-icon .shape-dot{fill:#8b8b8b;stroke:none}
.shape-grid button:hover .shape-icon{stroke:#4182e0;fill:rgba(65,130,224,.08)}
.shape-grid button:hover .shape-icon .shape-dot{fill:#4182e0}
.list-menu{width:min(280px,94vw);display:flex;flex-direction:column}
.list-menu>button,.list-menu>.menu-item{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:none;border:none;padding:9px 10px;font-size:14px;color:#333;cursor:pointer;border-radius:4px;box-sizing:border-box}
.list-menu>button:hover,.list-menu>.menu-item:hover{background:#eaf2fd;color:#1559b8}
.line-preview{display:inline-block;width:52px;height:0;border-top:2.5px solid #555;flex:none}
.line-arrowLine{position:relative}.line-arrowLine:after{content:'';position:absolute;right:-1px;top:-6px;border-left:9px solid #555;border-top:5px solid transparent;border-bottom:5px solid transparent}
.line-dashed{border-top-style:dashed}.line-double{height:5px;border-bottom:2.5px solid #555}.line-elbow{height:14px;border-right:2.5px solid #555}
.symbol-menu{width:min(360px,94vw)}
.symbol-grid{display:grid;grid-template-columns:repeat(8,1fr);gap:2px}
.symbol-grid button{aspect-ratio:1;border:none;background:none;font-size:20px;cursor:pointer;border-radius:4px;color:#444}
.symbol-grid button:hover{background:#eaf2fd;color:#1559b8}

.main-menu{left:46px;top:50px;transform:none;width:min(400px,calc(100vw - 16px));max-height:calc(100dvh - 58px);overflow:auto;z-index:63}
.main-menu .menu-col-btn{display:flex;width:calc(100% - 16px);margin:0 8px;border:none;background:transparent;border-radius:0;padding:8px 10px;font-size:13px;color:#333;cursor:pointer;white-space:nowrap;line-height:1.3;text-align:left;align-items:center}
.main-menu .menu-col-btn:hover{background:#eaf2fd;color:#0037b0}
.main-menu hr{border:none;border-top:1px solid #e8e8e8;margin:6px 8px}
.export-menu{right:70px;left:auto;top:50px;transform:none;z-index:63}
.import-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:8px}
.import-card{border:1px solid #d7dde8;border-radius:10px;padding:16px 4px;text-align:center;cursor:pointer;font-size:12px}
.import-card:hover{border-color:#4182e0;color:#4182e0}
.table-grid{display:grid;grid-template-columns:repeat(10,22px);gap:2px;padding:8px}
.table-grid button{width:22px;height:22px;border:1px solid #d7dde8;background:#fff;padding:0}
.table-grid button.on{background:#dbeafe;border-color:#4182e0}
.dialog-backdrop{position:fixed;inset:0;background:#0f172a66;z-index:60;display:grid;place-items:center}
.dialog{position:relative;background:#fff;border-radius:14px;padding:20px;width:min(480px,92vw);max-height:86vh;overflow:auto;box-shadow:0 20px 60px #0004}
.dialog h3{margin:0 0 14px}.dialog label{display:block;margin:10px 0;font-size:13px}
.dialog input,.dialog select,.dialog textarea{width:100%;margin-top:5px;padding:8px;border:1px solid #d7dde8;border-radius:8px;box-sizing:border-box}
.dialog-x{position:absolute;right:10px;top:8px;border:0;background:transparent;font-size:22px;cursor:pointer}
.ai-test-msg{margin:12px 0 0;padding:10px 12px;border-radius:8px;font-size:13px;line-height:1.5}.ai-test-msg.ok{background:#f0fdf4;color:#166534;border:1px solid #bbf7d0}.ai-test-msg.err{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
.version-row{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:7px 0;border-bottom:1px solid #eef2f7;font-size:13px}
.library-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.library-grid button{border:0;padding:0;cursor:pointer;border-radius:10px;overflow:hidden}.library-grid img{width:100%;height:120px;object-fit:cover;display:block}
.ai-bar textarea{flex:1;min-width:220px;padding:8px;border:1px solid #d7dde8;border-radius:8px}
.topbar,.toolbar{position:relative;z-index:62}
.topbar .icon-btn.on{background:#eaf2fd;color:#1559b8}
.layer-panel .hint{margin:0 0 12px}
.layer-list{display:flex;flex-direction:column;gap:6px}
.layer-row{touch-action:none;display:flex;align-items:center;gap:8px;padding:8px;border:1px solid #e3e3e3;border-radius:6px;background:#fff;cursor:grab;user-select:none}
.layer-row:active{cursor:grabbing}
.layer-row.dragging{opacity:.45}
.layer-row.drop-before{box-shadow:inset 0 3px 0 #4182e0}
.layer-row.drop-after{box-shadow:inset 0 -3px 0 #4182e0}
.layer-grip{flex:none;color:#999;font-size:13px;letter-spacing:-2px;cursor:grab}
.layer-row:hover{border-color:#a9c6ee;background:#f5f9ff}
.layer-row.on{border-color:#4182e0;background:#eaf2fd;box-shadow:inset 3px 0 0 #4182e0}
.layer-index{flex:none;width:22px;height:22px;display:grid;place-items:center;border-radius:50%;background:#eef2f7;color:#555;font-size:11.5px;font-weight:700}
.layer-row.on .layer-index{background:#4182e0;color:#fff}
.layer-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.layer-main b{font-size:13px;color:#333}
.layer-main small{font-size:11.5px;color:#888;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.layer-lock{flex:none;font-size:12px}
.layer-btn{flex:none;width:26px;height:26px;border:1px solid #d9d9d9;border-radius:4px;background:#fff;color:#444;cursor:pointer}
.layer-btn:hover:not(:disabled){border-color:#4182e0;color:#1559b8;background:#eaf2fd}
.layer-btn:disabled{opacity:.35;cursor:default}
.text-ribbon{position:relative;z-index:61;height:44px;background:#fff;border-bottom:1px solid #e8e8e8;display:flex;align-items:center;gap:6px;padding:0 12px;overflow-x:auto;scrollbar-width:none}
.text-ribbon::-webkit-scrollbar{display:none}
.tr-label{font-size:13px;color:#555;white-space:nowrap;margin-right:4px}
.tr-btn{width:30px;height:30px;flex:none;border:0;background:transparent;color:#3d4451;border-radius:4px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;font-size:15px}
.tr-btn svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.tr-btn:hover,.tr-btn.on{background:#eaf2fd;color:#2f6fd0}
.tr-sep{width:1px;height:22px;background:#e3e6eb;flex:none;margin:0 4px}
.tr-font{height:30px;min-width:128px;border:1px solid #d8dce3;border-radius:4px;background:#fff;color:#333;padding:0 6px;font-size:13px}
.tr-size{height:30px;width:72px;border:1px solid #d8dce3;border-radius:4px;background:#fff;color:#333;padding:0 4px;font-size:13px}
.tr-b{font-weight:700}.tr-i{font-style:italic;font-family:Georgia,serif}.tr-u{text-decoration:underline}.tr-s{text-decoration:line-through}
.tr-case{font-size:13px;font-weight:600;width:34px}.tr-case.small{font-weight:400}
.tr-color{position:relative;width:30px;height:30px;flex:none;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;border-radius:4px;color:#3d4451}
.tr-color:hover{background:#f3f7fd}.tr-a{font-weight:700;border-bottom:3px solid #e53935;line-height:1;padding-bottom:1px}
.tr-color.hl .tr-a{border-bottom-color:#fdd835;background:#fff59d;padding:0 3px}
.tr-color input{position:absolute;inset:0;opacity:0;cursor:pointer}
.tr-insert{height:30px;flex:none;border:1px solid #2f6fd0;background:#2f6fd0;color:#fff;border-radius:4px;padding:0 12px;cursor:pointer;font-size:13px}

/* --- Thanh công cụ giống hệt ảnh bản cũ: trái / giữa / phải / tab panel cùng hàng --- */
.toolbar{padding:0;justify-content:flex-start;gap:0}
.tb-left{gap:13px;padding-left:0}
.tb-addsplit{display:inline-flex;align-items:stretch;height:40px;border-right:1px solid #e8e8e8;margin-right:4px}
.tb-add{border:0;background:transparent;font:inherit;font-size:13.5px;color:#333;padding:0 14px 0 16px;cursor:pointer;white-space:nowrap}
.tb-add:hover{color:#2f6fd0;background:#f3f7fd}
.tb-add-caret{border:0;border-left:1px solid #f0f0f0;background:transparent;color:#7a828e;padding:0 9px;cursor:pointer;display:inline-flex;align-items:center}
.tb-add-caret:hover,.tb-add-caret.on{color:#2f6fd0;background:#f3f7fd}
.tb-center{display:flex;align-items:center;justify-content:center;gap:17px;flex:1 1 auto;min-width:max-content;padding:0 24px}
.tb-actions{display:flex;align-items:center;gap:6px;flex:none;padding-right:10px}
.tb-action{display:inline-flex;align-items:center;gap:6px;height:32px;border:0;background:transparent;font:inherit;font-size:13.5px;color:#3d4451;padding:0 9px;border-radius:4px;cursor:pointer;white-space:nowrap}
.tb-action:hover,.tb-action.on{color:#2f6fd0;background:#f3f7fd}
.tb-ico.sm{width:17px;height:17px}
.tb-zoom{display:inline-flex;align-items:center;gap:2px;margin-left:6px}
.tb-zoom>button{border:0;background:transparent;font:inherit;font-size:15px;color:#555;min-width:24px;height:32px;padding:0 2px;border-radius:4px;cursor:pointer}
.tb-zoom>button:hover{color:#2f6fd0;background:#f3f7fd}
.tb-zoom .zoom-val{font-size:13px;min-width:42px}
.tb-tabs{width:260px;flex:none;height:40px;border-left:1px solid #e8e8e8;border-bottom:0;background:#fff}
.addslide-menu{left:8px;top:126px;transform:none;z-index:63}
.transition-menu,.effect-menu{left:auto;right:268px;top:126px;transform:none;z-index:63;max-height:calc(100dvh - 142px);overflow-y:auto}
.list-menu>button.sel{color:#2f6fd0;font-weight:600;background:#eaf2fd}
.list-menu>button:disabled{opacity:.45;cursor:default}
.menu-check{display:inline-block;width:16px;flex:none;color:#2f6fd0}
.menu-hint{margin:2px 10px 8px;font-size:12.5px;color:#888;line-height:1.45}
@media(max-width:1100px){.tb-center{padding:0 12px;gap:13px}.tb-action{padding:0 5px}}

/* --- Thanh Chèn chữ gọn như bản cũ: chỉ hiện khi bấm T, nổi ngay dưới thanh
   công cụ, không đẩy canvas/panel xuống, nút chèn nằm sát nhóm định dạng --- */
.text-ribbon{position:absolute;top:124px;left:160px;right:auto;z-index:63;width:fit-content;max-width:100vw;height:42px;padding:0 8px 0 12px;gap:4px;justify-content:flex-start;border:1px solid #e3e6eb;border-left:0;border-top:0;border-radius:0 0 6px 0;box-shadow:0 8px 28px rgba(0,0,0,.14)}
.text-ribbon>*{flex:none}
.tr-label{color:#2f6fd0;font-weight:600;margin-right:6px}
.tr-btn{width:28px;height:28px}
.tr-font{min-width:118px;height:28px}
.tr-size{width:66px;height:28px}
.tr-color{width:28px;height:28px}
.tr-insert{height:28px;margin-left:2px;white-space:nowrap}
.tr-close{font-size:17px;color:#888}

/* --- Thanh công cụ chính: đủ Thêm slide / icon giữa / Chuyển slide /
   Hiệu ứng / zoom / tab panel trên cùng một hàng, không cuộn mất nút --- */
.toolbar{overflow:hidden;flex-wrap:nowrap;width:100%;box-sizing:border-box}
.tb-left{flex:0 0 auto;gap:10px}
.tb-center{flex:1 1 auto;min-width:0;gap:clamp(6px,1.1vw,17px);padding:0 clamp(6px,1.2vw,24px)}
.tb-actions{flex:0 0 auto}
.tb-tabs{flex:0 0 260px}
@media(max-width:1280px){
  .tb-add{padding:0 8px 0 10px}
  .tb-left{gap:8px}.tb-gap{width:8px}
  .tb-action{padding:0 5px;font-size:13px}
  .tb-tabs{flex-basis:230px;width:230px}
  .panel{width:230px}
}
@media(max-width:1080px){
  .tb-tabs{flex-basis:200px;width:200px}
  .panel{width:200px}
  .tb-action .tb-ico{display:none}
  .tb-zoom{margin-left:2px}
}
@media(max-width:900px){
  .toolbar{overflow-x:auto}
  .tb-center{min-width:max-content}
  .panel{width:auto}
}
@media print{.text-ribbon{display:none!important}}

/* --- Font / cỡ chữ / màu chữ / màu icon giống bản cũ ---
   Font hệ thống gọn, thanh công cụ + panel 13px, chữ đen/xám,
   tab đang chọn xanh, icon xám đen nét mảnh, hover xanh nhạt.
   Chỉ áp cho giao diện, không đụng cỡ/màu chữ trên slide. */
.app{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,'Noto Sans',sans-serif;font-size:13px;color:#333}
.app button,.app input,.app select,.app textarea{font-family:inherit}
.ms{font-variation-settings:'wght' 300}
.topbar,.tabrow,.toolbar,.text-ribbon{font-size:13px;color:#333}
.deck-title{font-size:13px;color:#333}
.brand{font-size:13px;color:#333}
.saved{font-size:12px;color:#999}
.ai-text{font-size:13px;color:#4182e0}
.deck-tab{font-size:13px;color:#333}
.tb-add,.tb-action,.tool-add,.tool-text,.zoom-val{font-size:13px;color:#333}
.tb-zoom>button{font-size:13px;color:#555}
.tr-label,.tr-font,.tr-size,.tr-case,.tr-insert{font-size:13px}
.tr-label{color:#4182e0}
.tr-font,.tr-size{color:#333}
.tr-btn{font-size:13px;color:#444}
.notes-head{font-size:13px;color:#333}
.notes-area textarea{font-size:13px;color:#555}
.panel{font-size:13px;color:#333}
.panel-tabs>button{font-size:13px;color:#444}
.panel-tabs>button.on{color:#4182e0;font-weight:600;box-shadow:inset 0 -2px 0 #4182e0}
.panel-head h2{font-size:13px;color:#333}
.panel label{font-size:13px;color:#555}
.panel h3,.panel h3.sec{font-size:13px;color:#333}
.panel input,.panel textarea,.panel select{font-size:13px;color:#333}
.hint,.master-note,.sec-more,.ratio-row span{font-size:13px;color:#888}
.btn{font-size:13px;color:#333}
.ctx-menu,.list-menu>button,.list-menu>.menu-item,.menu-head,.dialog label,.version-row{font-size:13px;color:#333}
.dialog h3{font-size:14px;color:#333}
.layer-main b{font-size:13px;color:#333}
.layer-main small{color:#888}
/* Icon: xám đen, nét mảnh; hover/chọn mới xanh nhạt */
.tb-btn,.tb-action,.tr-btn,.tr-color,.topbar .icon-btn,.home-btn,.tool-text,.layer-btn{color:#444}
.tb-ico,.tr-btn svg{stroke-width:1.5}
.tb-caret{color:#999}
.tb-btn:hover:not(:disabled),.tb-btn.on,.tb-action:hover,.tb-action.on,.tr-btn:hover,.tr-btn.on,.tr-color:hover,.topbar .icon-btn:hover:not(:disabled),.topbar .icon-btn.on,.home-btn:hover,.tool-text:hover,.layer-btn:hover:not(:disabled),.tb-add:hover,.tb-add-caret:hover,.tb-add-caret.on,.tb-zoom>button:hover{color:#4182e0;background:#eaf2fd}
.tb-btn:disabled{color:#c8c8c8}
.shape-icon{stroke:#999}
.shape-grid button:hover .shape-icon{stroke:#4182e0;fill:rgba(65,130,224,.08)}

/* --- Thanh công cụ con sát cạnh trái như bản cũ (Chèn chữ / Chèn hình / Hợp nhất) --- */
.sub-ribbon{position:absolute;top:124px;left:160px;right:auto;z-index:63;width:fit-content;max-width:100vw;height:42px;background:#fff;display:flex;align-items:center;gap:4px;padding:0 8px 0 12px;border:1px solid #e3e6eb;border-left:0;border-top:0;border-radius:0 0 6px 0;box-shadow:0 8px 28px rgba(0,0,0,.14);font-size:13px;color:#333}
.sub-ribbon>*{flex:none}
.sub-btn{display:inline-flex;align-items:center;gap:6px;height:30px;border:0;background:transparent;font:inherit;font-size:13px;color:#333;padding:0 10px;border-radius:4px;cursor:pointer;white-space:nowrap}
.sub-btn svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.sub-btn:hover:not(:disabled){color:#4182e0;background:#eaf2fd}
.sub-btn:disabled{opacity:.4;cursor:default}
.sub-menu-left{left:160px;top:166px;transform:none;z-index:63}
/* Navi tầng 2 sát Navi trái như PPTist (panel 160px) */
@media(max-width:900px){.text-ribbon,.sub-ribbon,.sub-menu-left{left:0}}
.canvas.drawing{cursor:crosshair}
.canvas.drawing .el{pointer-events:none}
.freehand-svg{width:100%;height:100%;display:block;overflow:visible}
.ctx-menu .ctx-item{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;text-align:left;background:none;border:none;padding:8px 14px;cursor:pointer;font:inherit;box-sizing:border-box}
.ctx-menu .ctx-item:hover{background:#eaf2fd;color:#4182e0}
@media print{.sub-ribbon{display:none!important}}

.tb-master-title{font-weight:700;font-size:14px;color:#222;padding:0 10px;white-space:nowrap}
.slides.master-slides{width:176px;padding:10px 8px 0;overflow-y:auto;overflow-x:hidden}
.master-banner{display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:#e8f1fd;border-bottom:1px solid #c7dcf7;padding:7px 14px;font-size:13px}
.master-banner-text{color:#1559b8;font-weight:600;white-space:nowrap}
.master-pill{background:#fff;border:1px solid #c9ced6;color:#333;border-radius:999px;padding:4px 12px;font:inherit;font-size:12.5px;cursor:pointer;white-space:nowrap}
.master-pill:hover{border-color:#4182e0;color:#1559b8}
.master-save{background:#1a73e8;border:1px solid #1a73e8;color:#fff;border-radius:6px;padding:5px 18px;font:inherit;font-size:13px;font-weight:600;cursor:pointer}
.master-save:hover{background:#1559b8}
.master-close{background:#fff;border:1px solid #c9ced6;color:#333;border-radius:6px;padding:5px 14px;font:inherit;font-size:13px;cursor:pointer;white-space:nowrap}
.master-close:hover{border-color:#4182e0;color:#1559b8}
.master-tree{display:flex;flex-direction:column}
.master-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:6px 8px;border-radius:6px;cursor:pointer;font-size:13px;color:#333;line-height:1.35}
.master-row:hover{background:#f2f6fd}
.master-row.on{background:#e3eefc;color:#1559b8;font-weight:600}
.master-row.layout-row{margin-left:22px}
.master-caret{color:#888;font-size:11px;flex:none}
.master-row-name{overflow-wrap:anywhere}
.master-name-input{flex:1;min-width:0;border:1px solid #4182e0;border-radius:4px;font:inherit;font-size:13px;padding:2px 5px;background:#fff;color:#222}
.master-badge{background:#4182e0;color:#fff;border-radius:999px;padding:1px 8px;font-size:10.5px;font-weight:700;white-space:nowrap}
.master-tree-add{display:flex;flex-direction:column;gap:7px;padding:12px 2px 4px}
.master-tree-add .btn{width:100%;text-align:center}
.master-library{margin-top:14px;border-top:1px solid #eee;padding:12px 2px 10px}
.master-library-head{font-size:12px;font-weight:700;letter-spacing:.04em;color:#555;text-transform:uppercase;margin-bottom:8px}
.master-library-empty{font-size:12.5px;color:#999;line-height:1.55;margin:0}
.master-library-row{display:flex;align-items:center;gap:6px;padding:6px 8px;border-radius:6px;cursor:pointer;font-size:13px;color:#333}
.master-library-row:hover{background:#e3eefc;color:#1559b8}
.master-library-row .master-row-name{flex:1;min-width:0}
.master-lib-del{border:0;background:transparent;color:#999;cursor:pointer;font-size:15px;line-height:1;padding:2px 5px;border-radius:5px;flex:none}
.master-lib-del:hover{background:#fef2f2;color:#dc2626}
.master-ctx-menu{width:196px;padding:6px 0;border-radius:8px;font-size:13.5px;z-index:80}
.master-el{pointer-events:none}
.ctx-sub-head{font-size:11px;font-weight:700;color:#888;padding:6px 12px 2px}
@media print{.master-banner{display:none!important}}

/* Icon Trang chủ đồng nhất toàn Office: nút xanh nổi bật, cùng icon nhà/cỡ/màu/vị trí đầu thanh trên */
.topbar .home-btn.icon-btn{width:31px;height:31px;flex:none;display:grid;place-items:center;padding:0;border:1px solid #1559b8;border-radius:9px;background:#1559b8;color:#fff;cursor:pointer;box-shadow:none}
.topbar .home-btn.icon-btn:hover{background:#0f47a0;border-color:#0f47a0;color:#fff}
.topbar .home-btn.icon-btn .ms{font-family:'Material Symbols Outlined';font-weight:400;font-style:normal;font-size:22px;line-height:1;letter-spacing:normal;text-transform:none;display:inline-block;white-space:nowrap;direction:ltr;-webkit-font-smoothing:antialiased;font-variation-settings:'FILL' 1,'wght' 500,'GRAD' 0,'opsz' 24}
/* Header đồng bộ chiều cao 48px như trang PPT/Slide */
.topbar{height:48px;min-height:48px;box-sizing:border-box;align-items:center}

/* Menu chính kiểu PPTist */
.main-menu{width:min(420px,calc(100vw - 16px));padding:10px 0 12px;border-radius:12px;box-shadow:0 10px 36px rgba(15,35,75,.18)}
.main-menu .menu-head{background:transparent;color:#666;font-size:13px;font-weight:400;padding:2px 18px 8px}
.main-menu .import-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:0 14px 12px}
.main-menu .import-card{display:flex;flex-direction:column;align-items:center;gap:3px;border:1px solid #e3e8f0;border-radius:10px;padding:14px 2px 12px;cursor:pointer;background:#fff}
.main-menu .import-card:hover{border-color:#4182e0;background:#f5f9ff}
.main-menu .import-card b{font-size:13px;font-weight:600;color:#222}
.main-menu .import-card small{font-size:10.5px;color:#9aa3b2;text-align:center;line-height:1.25}
.file-ic{display:grid;place-items:center;width:30px;height:36px;border-radius:4px 10px 4px 4px;color:#fff;font-weight:700;font-size:16px;margin-bottom:5px;box-shadow:inset 0 -8px 0 rgba(0,0,0,.12)}
.file-ic.ppt{background:#d24726}.file-ic.json{background:#e8a13a}.file-ic.pptist{background:#e07a4a}.file-ic.word{background:#2b579a}
.main-menu .menu-col-btn{display:flex;align-items:center;gap:14px;width:calc(100% - 16px);margin:1px 8px;border:none;background:transparent;border-radius:8px;padding:9px 12px;font-size:14px;color:#222;cursor:pointer;text-align:left}
.main-menu .menu-col-btn .ms{font-size:20px;color:#333}
.main-menu .menu-col-btn:hover{background:#f2f4f8;color:#111}
.main-menu .menu-col-btn.on{background:#eef1f6;font-weight:600}
.main-menu hr{border:none;border-top:1px solid #eceff4;margin:8px 18px}

/* Hộp mở từ Drive */
.drive-list{display:flex;flex-direction:column;gap:6px;max-height:min(56vh,520px);overflow:auto;padding:2px}
.drive-row{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:1px solid #e3e8f0;border-radius:10px;background:#fff;padding:10px 12px;cursor:pointer}
.drive-row:hover{border-color:#4182e0;background:#f5f9ff}
.drive-row .file-ic{width:26px;height:32px;font-size:14px;margin:0;flex:none}
.drive-meta{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.drive-meta b{font-size:13.5px;font-weight:600;color:#1c2733;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.drive-meta small{font-size:11.5px;color:#8a94a6}
.drive-open{font-size:17px;color:#b6bfce;flex:none}
.drive-row:hover .drive-open{color:#4182e0}
.drive-empty{color:#8a94a6;font-size:13px;text-align:center;padding:18px 0}

.tabrow{align-items:center}
.tab-add{display:grid;place-items:center;width:28px;height:28px;padding:0;line-height:1;border-radius:6px}
.tab-add:hover{background:#eef3fb;color:#4182e0}
.deck-tab button{display:grid;place-items:center;width:22px;height:22px;padding:0;line-height:1}

.text-el{white-space:pre-wrap;word-break:break-word;overflow:visible}
.theme-colors{flex-wrap:wrap}
.theme-colors>span{white-space:nowrap}
.deck-tab{cursor:pointer;opacity:.65}.deck-tab.on{opacity:1}
.tabrow{overflow-x:auto;overflow-y:hidden}.deck-tab{flex:none}.tab-add{flex:none}
.align-tools{display:inline-flex;gap:2px;background:#fff;border:1px solid #cbd5e1;border-radius:9px;padding:2px;margin-left:8px;vertical-align:middle}
.align-tools button{border:none;background:none;padding:4px 6px;display:grid;place-items:center;cursor:pointer;border-radius:6px}
.align-tools button:hover:not(:disabled){background:#eef3fb}
.align-tools button:disabled{opacity:.35;cursor:not-allowed}
.align-tools svg{width:18px;height:18px;fill:none;stroke:#0037b0;stroke-width:1.7;stroke-linecap:round}
</style>
