<template>
  <div class="app">
    <div v-if="notice" class="toast">{{ notice }}</div>
    <header class="topbar">
      <button class="icon-btn home-btn" title="Trang chủ" @click="$emit('home')"><span class="ms">home</span></button>
      <button class="icon-btn" :class="{on:openMenu==='main'}" aria-haspopup="menu" :aria-expanded="openMenu==='main'" @click.stop="toggleMenu('main')" title="Menu chính"><span class="ms">menu</span></button>
      
      <span class="saved">{{ savedAt ? 'Đã lưu ' + savedAt : 'Đã lưu' }} · {{ driveStatus }}</span>
      <span class="spacer"></span>
      <button class="icon-btn" @click="startPresent" title="Trình chiếu"><span class="ms">slideshow</span></button>
      <button class="ai-text" @click="showAi = !showAi" title="AI tạo slide">AI</button>
      <button class="icon-btn" @click="designFix" title="AI sửa thiết kế một chạm"><span class="ms">auto_fix_high</span></button>
      <button class="icon-btn" :class="{on:openMenu==='export'}" aria-haspopup="menu" :aria-expanded="openMenu==='export'" @click.stop="toggleMenu('export')" title="Xuất file"><span class="ms">download</span></button>
      <button class="icon-btn" @click="dialog='history'" title="Lịch sử phiên bản"><span class="ms">history</span></button>
    </header>
    <div class="tabrow">
      <div v-for="t in deckTabs" :key="t.id" class="deck-tab" :class="{on:t.id===activeDeckId}" @click="switchDeck(t.id)"><input v-if="t.id===activeDeckId" ref="deckTitleRef" class="deck-tab-title" v-model="deckTitle" placeholder="Đặt tên file mới" @click.stop @keydown.enter="($event.target as HTMLInputElement).blur();flash('Đã đặt tên: '+deckTitle)" /><span v-else>{{ t.title }}</span><button title="Đóng tab" @click.stop="closeDeck(t.id)">×</button></div>
      <button class="tab-add" title="Bài mới" @click="newDeck()">+</button>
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
      <button class="sub-btn" @click="openMenu='';unmergeShapes()"><svg viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="1"/><path d="M4 16V5a1 1 0 0 1 1-1h11"/></svg>Chia nhỏ</button>
      <button class="sub-btn" @click="openMenu='';cropSelected()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M2 6h14a2 2 0 0 1 2 2v14"/></svg>Cắt hình</button>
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
      <button class="tr-btn" :class="{on:fmtView.dir==='vertical'}" title="Hướng chữ dọc/ngang" @click="toggleTextDir"><svg viewBox="0 0 24 24"><path d="M5 4h14M12 4v13M8 13l4 4 4-4"/></svg></button>
      <button class="tr-btn" :class="{on:fmtView.list==='bullet'}" title="Danh sách dấu đầu dòng" @click="toggleTextList('bullet')"><svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg></button>
      <button class="tr-btn" :class="{on:fmtView.list==='number'}" title="Danh sách đánh số" @click="toggleTextList('number')"><svg viewBox="0 0 24 24"><path d="M10 6h10M10 12h10M10 18h10M4 4v4M3 6h2M3 11h2l-2 3h2M3 17h2l-2 3h2"/></svg></button>
      <span class="tr-sep"></span>
      <select class="tr-font" :value="fmtView.fontFamily" @change="setTextFont(($event.target as HTMLSelectElement).value)" title="Font chữ">
        <option v-for="f in ribbonFonts" :key="f" :value="f">{{ f }}</option>
      </select>
      <select class="tr-size" :value="fmtView.fontSize" @change="setTextSize(Number(($event.target as HTMLSelectElement).value))" title="Cỡ chữ">
        <option v-for="n in ribbonSizes" :key="n" :value="n">{{ n }}px</option>
      </select>
      <span class="tr-sep"></span>
      <button class="tr-btn tr-b" :class="{on:fmtView.bold}" title="Đậm" @click="toggleTextFmt('bold')">B</button>
      <button class="tr-btn tr-i" :class="{on:fmtView.italic}" title="Nghiêng" @click="toggleTextFmt('italic')">I</button>
      <button class="tr-btn tr-u" :class="{on:fmtView.underline}" title="Gạch chân" @click="toggleTextFmt('underline')">U</button>
      <button class="tr-btn tr-s" :class="{on:fmtView.strike}" title="Gạch ngang" @click="toggleTextFmt('strike')">S</button>
      <span class="tr-sep"></span>
      <button class="tr-btn tr-case" title="CHỮ HOA" @click="setTextCase(true)">AA</button>
      <button class="tr-btn tr-case small" title="chữ thường" @click="setTextCase(false)">aa</button>
      <span class="tr-sep"></span>
      <label class="tr-color" title="Màu chữ"><span class="tr-a">A</span><input type="color" :value="fmtColor" @input="setTextColor(($event.target as HTMLInputElement).value)" /></label>
      <label class="tr-color hl" title="Tô sáng chữ"><span class="tr-a">A</span><input type="color" :value="fmtHighlight" @input="setTextHighlight(($event.target as HTMLInputElement).value)" /></label>
      <span class="tr-sep"></span>
      <button v-for="a in (['left','center','right','justify'] as const)" :key="a" class="tr-btn" :class="{on:fmtView.align===a}" :title="{left:'Căn trái',center:'Căn giữa',right:'Căn phải',justify:'Căn đều'}[a]" @click="setTextAlign(a)"><svg viewBox="0 0 24 24"><path :d="a==='left'?'M4 6h16M4 12h10M4 18h14':a==='center'?'M4 6h16M7 12h10M5 18h14':a==='right'?'M4 6h16M10 12h10M6 18h14':'M4 6h16M4 12h16M4 18h16'"/></svg></button>
      <span class="tr-sep"></span>
      <button class="tr-insert" @click="insertFormattedText">+ Chèn hộp chữ</button>
      <button class="tr-btn tr-close" title="Đóng thanh Chèn chữ" @click="openMenu=''">×</button>
    </div>
    <div v-else-if="openMenu==='image'" class="sub-ribbon" @click.stop>
      <span class="tr-label">Ảnh</span><span class="tr-sep"></span>
      <label class="sub-btn">Tải ảnh từ máy<input type="file" accept="image/*" hidden @change="addImageFile;openMenu=''" /></label>
      <button class="sub-btn" @click="openMenu='';addImageUrl()">Ảnh từ link…</button><button class="sub-btn" @click="openMenu='';dialog='library'">Thư viện ảnh…</button>
      <label class="sub-btn">Đặt ảnh nền slide<input type="file" accept="image/*" hidden @change="setBgImage;openMenu=''" /></label><button class="sub-btn" @click="openMenu='';removeBg()">Xóa nền ảnh</button>
    </div>
    <div v-else-if="openMenu==='line'" class="sub-ribbon" @click.stop>
      <span class="tr-label">Đường kẻ</span><span class="tr-sep"></span>
      <button class="sub-btn" v-for="l in lineItems" :key="l.k" @click="addLineKind(l.k)"><span class="line-preview" :class="'line-'+l.k"></span>{{ l.label }}</button>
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
        <label class="import-card"><span class="ic ic-p">P</span>PPTX<input type="file" accept=".pptx" hidden @change="openPptx($event);openMenu=''" /></label>
        <label class="import-card"><span class="ic ic-j">{ }</span>JSON<small>(Chỉ để thử nghiệm)</small><input type="file" accept=".json" hidden @change="importJson($event);openMenu=''" /></label>
        <label class="import-card"><span class="ic ic-t">▦</span>PPTIST<small>(Định dạng riêng)</small><input type="file" accept=".pptist,.json" hidden @change="importJson($event);openMenu=''" /></label>
        <label class="import-card"><span class="ic ic-w">W</span>Word<small>(.docx)</small><input type="file" accept=".docx" hidden @change="importWord($event);openMenu=''" /></label>
      </div>
      <button class="menu-col-btn" @click="openMenu='';toggleMenu('export')">⬇ Xuất file</button>
      <button class="menu-col-btn" @click="openMenu='';checkDeck()">✓ Kiểm tra lỗi</button>
      <button class="menu-col-btn" @click="openMenu='';grayImages()">▦ Đổi hình → khối xám</button>
      <button class="menu-col-btn" @click="driveToggleAuto">{{ driveAuto ? "✓" : "○" }} Tự lưu lên Drive{{ driveEmail ? " ("+driveEmail+")" : "" }}</button>
      <button class="menu-col-btn" @click="openMenu='';driveSave()">⬆ Lưu lên Drive ngay</button>
      <button class="menu-col-btn" @click="openMenu='';driveOpen()">📂 Mở từ Drive</button>
      <hr>
      <button class="menu-col-btn" @click="openMenu='';translateDeck('ja')">文 Việt → Nhật</button>
      <button class="menu-col-btn" @click="openMenu='';translateDeck('vi')">文 Nhật → Việt</button>
      <button class="menu-col-btn" @click="openMenu='';imageToLayout()">🖼 Ảnh → Layout</button>
      <hr>
      <button class="menu-col-btn" @click="openMenu='';resetSlide()">↺ Đặt lại slide</button>
      <button class="menu-col-btn" @click="openMasterEdit()">▦ Slide Master</button>
      <button class="menu-col-btn" @click="openMenu='';newDeck()">+ Bài mới</button>
      <button class="menu-col-btn" @click="openMenu='';dialog='tag'">⚑ Gắn nhãn loại slide</button>
      <button class="menu-col-btn" @click="openMenu='';dialog='shortcuts'">⌘ Thao tác nhanh</button>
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
    <div v-if="showAi" class="ai-bar">
      <span class="ms ai-spark">auto_awesome</span>
      <select v-model="aiMode"><option value="topic">Chủ đề</option><option value="long">Văn bản dài</option></select><input v-if="aiMode==='topic'" v-model="aiPrompt" placeholder="Nhập chủ đề, ví dụ: Báo cáo tăng trưởng doanh thu quý IV" @keydown.enter="aiCreate" /><textarea v-else v-model="aiLong" placeholder="Dán văn bản dài, AI tự chia slide…" rows="2"></textarea>
      <select v-model="aiStyle" title="Phong cách sáng"><option value="Sáng trắng">Sáng trắng</option><option value="Sáng xanh">Sáng xanh</option><option value="Sáng cam">Sáng cam</option><option value="Sáng hồng">Sáng hồng</option><option value="Sáng tím">Sáng tím</option><option value="Sáng xanh lá">Sáng xanh lá</option></select><select v-model.number="aiCount"><option :value="5">5 slide</option><option :value="8">8 slide</option><option :value="10">10 slide</option></select>
      <button class="btn primary" :disabled="aiBusy" @click="aiMode==='long'?aiFromLong():aiCreate()">{{ aiBusy ? 'Đang tạo…' : 'Tạo bài mới' }}</button>
      <button class="btn" @click="aiReview=!aiReview">Duyệt từng slide AI</button><button class="btn" @click="undo()">↩ Gỡ lượt AI</button><button class="btn" @click="redo()">↪ Áp lại</button><small>AI dùng cài đặt chung gắn ở trang chủ. Nếu dịch vụ bận, app tự dựng dàn ý mẫu để chủ sửa tiếp.</small>
    </div><div v-if="showAi&&aiReview" class="ai-bar"><b>Duyệt sửa AI:</b><span v-for="(sl,i) in slides" :key="sl.id">{{ i+1 }}. {{ sl.title }} <button class="btn" @click="dropAiSlide(i)">Bỏ slide này</button></span></div>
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
                <div v-if="e.shape==='formula'" class="text-el" :style="textStyle(e)" v-html="formulaHtml(e.text)"></div><div v-else-if="e.type === 'text'" class="text-el" :style="textStyle(e)"><template v-if="e.runs?.length"><span v-for="(r,ri) in e.runs" :key="ri" :style="runStyle(e,r)">{{ r.text }}</span></template><template v-else>{{ e.text }}</template></div>
                <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="shapeStyle(e)" @pointerdown.stop="startDrag($event, e)"><svg v-if="shapeHasCurve(e)" class="bezier-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs v-if="e.fillSrc"><clipPath :id="'cp'+e.id"><path :d="shapePathD(e)"/></clipPath></defs><image v-if="e.fillSrc" :href="e.fillSrc" :x="fillImgX(e)" :y="fillImgY(e)" :width="fillImgW(e)" :height="fillImgH(e)" preserveAspectRatio="none" :clip-path="'url(#cp'+e.id+')'"/><path :d="shapePathD(e)" :fill="e.fillSrc?'none':(e.shape==='merged'?'transparent':e.fill)" :stroke="e.borderWidth>0?(e.borderColor||'#333333'):'none'" :stroke-width="e.borderWidth||0" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><div v-for="part in e.parts || []" :key="part.id" class="merged-part" :style="partStyle(part)"><svg v-if="shapeHasCurve(part)" class="bezier-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path :d="shapePathD(part)" :fill="part.fill"/></svg></div></div>
                <img v-else-if="e.type === 'image'" class="img-el" :style="imgStyle(e)" :src="e.src" alt="" draggable="false" />
                <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }"><colgroup><col v-for="(w, c) in (e.rows[0] || [])" :key="c" :style="{ width: tableColW(e, c) }" /></colgroup><tbody><tr v-for="(row, r) in e.rows" :key="r" :style="tableRowH(e, r)"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0 }" :style="tableCellStyle(e, r, c)">{{ cell }}</td></tr></tbody></table>
                <div v-else-if="e.type === 'chart'" class="chart-el" v-html="chartSvg(e)"></div>
              </div>
              <div v-for="e in s.els" :key="e.id" class="mini-el" :style="elStyle(e)">
                <div v-if="e.shape==='formula'" class="text-el" :style="textStyle(e)" v-html="formulaHtml(e.text)"></div><div v-else-if="e.type === 'text'" class="text-el" :style="textStyle(e)"><template v-if="e.runs?.length"><span v-for="(r,ri) in e.runs" :key="ri" :style="runStyle(e,r)">{{ r.text }}</span></template><template v-else>{{ e.text }}</template></div>
                <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="shapeStyle(e)" @pointerdown.stop="startDrag($event, e)"><svg v-if="shapeHasCurve(e)" class="bezier-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs v-if="e.fillSrc"><clipPath :id="'cp'+e.id"><path :d="shapePathD(e)"/></clipPath></defs><image v-if="e.fillSrc" :href="e.fillSrc" :x="fillImgX(e)" :y="fillImgY(e)" :width="fillImgW(e)" :height="fillImgH(e)" preserveAspectRatio="none" :clip-path="'url(#cp'+e.id+')'"/><path :d="shapePathD(e)" :fill="e.fillSrc?'none':(e.shape==='merged'?'transparent':e.fill)" :stroke="e.borderWidth>0?(e.borderColor||'#333333'):'none'" :stroke-width="e.borderWidth||0" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><svg v-if="e.shape==='freehand'" class="freehand-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline :points="freehandPoints(e)" fill="none" :stroke="e.fill" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg><div v-for="part in e.parts || []" :key="part.id" class="merged-part" :style="partStyle(part)"><svg v-if="shapeHasCurve(part)" class="bezier-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path :d="shapePathD(part)" :fill="part.fill"/></svg></div></div>
                <img v-else-if="e.type === 'image'" class="img-el" :style="imgStyle(e)" :src="e.src" alt="" draggable="false" />
                <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }">
                  <colgroup><col v-for="(w, c) in (e.rows[0] || [])" :key="c" :style="{ width: tableColW(e, c) }" /></colgroup><tbody><tr v-for="(row, r) in e.rows" :key="r" :style="tableRowH(e, r)"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0 }" :style="tableCellStyle(e, r, c)">{{ cell }}</td></tr></tbody>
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
        <div v-if="masterMode" class="master-banner">
          <span class="master-banner-text">{{ editingLayout ? 'Đang sửa Layout: ' + editingLayout.name : 'Đang sửa Master: ' + (editingMaster?.name || 'Master') }}</span>
          <button class="master-pill" @click="insertMasterField('page')">+ Số trang</button>
          <button class="master-pill" @click="insertMasterField('date')">+ Ngày tháng</button>
          <span class="spacer"></span>
          <button class="master-save" @click="saveMasterToLibrary">Save</button>
          <button class="master-close" @click="closeMasterEdit">Đóng Master</button>
        </div>
        <div class="canvas-wrap"><div class="canvas-zoom" :style="{ width: 'min(' + (1120 * zoom / 84) + 'px, ' + Math.max(100, zoom) + '%)' }">
          <div ref="canvasRef" class="canvas" :class="{drawing:!!drawKind}" :style="slideStyle(slide)" @pointerdown.capture="onCanvasPointerDown" @contextmenu.prevent="openCtx($event, null)">
            <div v-for="e in masterMode ? parentLayerEls : masterElsFor(realSlide, cur)" :key="'m'+e.id" class="mini-el master-el" :style="elStyle(e)">
                <div v-if="e.shape==='formula'" class="text-el" :style="textStyle(e)" v-html="formulaHtml(e.text)"></div><div v-else-if="e.type === 'text'" class="text-el" :style="textStyle(e)"><template v-if="e.runs?.length"><span v-for="(r,ri) in e.runs" :key="ri" :style="runStyle(e,r)">{{ r.text }}</span></template><template v-else>{{ e.text }}</template></div>
                <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="shapeStyle(e)" @pointerdown.stop="startDrag($event, e)"><svg v-if="shapeHasCurve(e)" class="bezier-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs v-if="e.fillSrc"><clipPath :id="'cp'+e.id"><path :d="shapePathD(e)"/></clipPath></defs><image v-if="e.fillSrc" :href="e.fillSrc" :x="fillImgX(e)" :y="fillImgY(e)" :width="fillImgW(e)" :height="fillImgH(e)" preserveAspectRatio="none" :clip-path="'url(#cp'+e.id+')'"/><path :d="shapePathD(e)" :fill="e.fillSrc?'none':(e.shape==='merged'?'transparent':e.fill)" :stroke="e.borderWidth>0?(e.borderColor||'#333333'):'none'" :stroke-width="e.borderWidth||0" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><div v-for="part in e.parts || []" :key="part.id" class="merged-part" :style="partStyle(part)"><svg v-if="shapeHasCurve(part)" class="bezier-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path :d="shapePathD(part)" :fill="part.fill"/></svg></div></div>
                <img v-else-if="e.type === 'image'" class="img-el" :style="imgStyle(e)" :src="e.src" alt="" draggable="false" />
                <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }"><colgroup><col v-for="(w, c) in (e.rows[0] || [])" :key="c" :style="{ width: tableColW(e, c) }" /></colgroup><tbody><tr v-for="(row, r) in e.rows" :key="r" :style="tableRowH(e, r)"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0 }" :style="tableCellStyle(e, r, c)">{{ cell }}</td></tr></tbody></table>
                <div v-else-if="e.type === 'chart'" class="chart-el" v-html="chartSvg(e)"></div>
              </div>
              <div v-for="e in slide.els" :key="e.id" class="el" :class="{ selected: selIds.includes(e.id) || allSel, locked: e.locked, grouped: !!e.groupId }"
              :style="elStyle(e)" @pointerdown.stop="startDrag($event, e)" @dblclick.stop="editElement(e, $event)" @contextmenu.prevent.stop="openCtx($event, e)">
              <div v-if="e.shape==='formula'" class="text-el" :style="textStyle(e)" v-html="formulaHtml(e.text)"></div><div v-else-if="e.type === 'text'" class="text-el" :class="{ editing: editingId === e.id }" :data-el-id="e.id" :style="textStyle(e)" :contenteditable="editingId === e.id" spellcheck="false" @pointerdown="onInlinePointerDown($event, e)" @keydown="onInlineKeydown($event, e)" @paste="onInlinePaste" @blur="commitInlineEdit(e, $event)"><template v-if="e.runs?.length"><span v-for="(r,ri) in e.runs" :key="ri" :style="runStyle(e,r)">{{ r.text }}</span></template><template v-else>{{ e.text }}</template></div>
              <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="shapeStyle(e)" @pointerdown.stop="startDrag($event, e)"><svg v-if="shapeHasCurve(e)" class="bezier-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs v-if="e.fillSrc"><clipPath :id="'cp'+e.id"><path :d="shapePathD(e)"/></clipPath></defs><image v-if="e.fillSrc" :href="e.fillSrc" :x="fillImgX(e)" :y="fillImgY(e)" :width="fillImgW(e)" :height="fillImgH(e)" preserveAspectRatio="none" :clip-path="'url(#cp'+e.id+')'"/><path :d="shapePathD(e)" :fill="e.fillSrc?'none':(e.shape==='merged'?'transparent':e.fill)" :stroke="e.borderWidth>0?(e.borderColor||'#333333'):'none'" :stroke-width="e.borderWidth||0" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><svg v-if="e.shape==='freehand'" class="freehand-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline :points="freehandPoints(e)" fill="none" :stroke="e.fill" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg><div v-for="part in e.parts || []" :key="part.id" class="merged-part" :style="partStyle(part)"><svg v-if="shapeHasCurve(part)" class="bezier-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path :d="shapePathD(part)" :fill="part.fill"/></svg></div></div>
              <img v-else-if="e.type === 'image'" class="img-el" :style="imgStyle(e)" :src="e.src" alt="Ảnh trong slide" draggable="false" /><video v-else-if="e.type==='media' && e.shape==='video'" class="img-el" :src="e.src" controls></video><audio v-else-if="e.type==='media'" class="img-el" :src="e.src" controls></audio>
              <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }">
                <colgroup><col v-for="(w, c) in (e.rows[0] || [])" :key="c" :style="{ width: tableColW(e, c) }" /></colgroup><tbody><tr v-for="(row, r) in e.rows" :key="r" :style="tableRowH(e, r)"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0, editing: editingId === e.id }" :style="tableCellStyle(e, r, c)" :contenteditable="editingId === e.id" spellcheck="false" @pointerdown="onInlinePointerDown($event, e)" @keydown="onInlineCellKeydown($event, e, r, c)" @paste="onInlinePaste" @blur="commitInlineCell(e, r, c, $event)">{{ cell }}</td></tr></tbody>
              </table>
              <div v-else-if="e.type === 'chart'" class="chart-el" v-html="chartSvg(e)"></div>
              <input v-if="e.type === 'chart' && editingId === e.id" class="chart-title-editor" :data-el-id="e.id" :value="e.text" :style="{ color: e.color, fontFamily: e.fontFamily }" aria-label="Tiêu đề biểu đồ" @pointerdown.stop @dblclick.stop @keydown="onChartTitleKeydown($event, e)" @blur="commitChartTitle(e, $event)" />
              <template v-if="e.id === selId">
                <span v-if="e.locked" class="lock-badge" title="Phần tử đang khóa">🔒</span><span v-else-if="e.groupId" class="group-badge" title="Phần tử thuộc nhóm">⛓</span>
                <template v-else>
                  <span class="rotate-stem"></span>
                  <span class="rotate-handle" title="Kéo để xoay (giữ Shift: từng 15°)" @pointerdown.stop="startRotate($event, e)">↻</span>
                  <span v-for="hd in handles" :key="hd" class="node" :class="'node-' + hd" :title="'Kéo để đổi cỡ'" @pointerdown.stop="startResize($event, e, hd)"></span>
                  <span v-if="e.type==='shape' && e.shape==='rect' && editingId===e.id" class="adj-node" title="Kéo chỉnh node: bo góc hình" :style="{left:(e.adj??18)+'%'}"
                    @pointerdown.stop="startAdj($event, e)"></span>
                  <template v-if="e.type==='shape' && editingId===e.id && canEditNodes(e)">
                    <span v-for="(pt,i) in editPts(e)" :key="'pt'+i" class="pt-node"
                      :style="{left:pt.x+'%',top:pt.y+'%'}" title="Kéo chỉnh node · Giữ Alt rồi kéo để tạo tay cầm cong" @pointerdown.stop="selPt=i;startPt($event,e,i)"></span>
                    <svg class="hd-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                      <template v-for="(pt,i) in editPts(e)" :key="'hl'+i">
                        <line v-if="pt.cx1!=null && pt.cy1!=null && (pt.cx1!==pt.x||pt.cy1!==pt.y)" :x1="pt.x" :y1="pt.y" :x2="pt.cx1" :y2="pt.cy1" />
                        <line v-if="pt.cx2!=null && pt.cy2!=null && (pt.cx2!==pt.x||pt.cy2!==pt.y)" :x1="pt.x" :y1="pt.y" :x2="pt.cx2" :y2="pt.cy2" />
                      </template>
                    </svg>
                    <template v-for="(pt,i) in editPts(e)" :key="'hd'+i">
                      <span v-if="pt.cx1!=null && pt.cy1!=null && (pt.cx1!==pt.x||pt.cy1!==pt.y)" class="hd-node" :style="{left:pt.cx1+'%',top:pt.cy1+'%'}" title="Kéo tay cầm cong (vào)" @pointerdown.stop="startHandle($event,e,i,1)"></span>
                      <span v-if="pt.cx2!=null && pt.cy2!=null && (pt.cx2!==pt.x||pt.cy2!==pt.y)" class="hd-node" :style="{left:pt.cx2+'%',top:pt.cy2+'%'}" title="Kéo tay cầm cong (ra)" @pointerdown.stop="startHandle($event,e,i,2)"></span>
                    </template>
                    <button class="add-node" title="Thêm node" @pointerdown.stop @click.stop="addPt(e)">+ node</button>
                  </template>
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
          <span class="status-sel">{{ selected?.groupId ? 'Đang chọn nhóm ' + selIds.length + ' phần tử' : selIds.length > 1 ? 'Đang chọn ' + selIds.length + ' phần tử (Shift+click chọn thêm)' : selected ? 'Đang chọn: ' + typeName(selected.type) : 'Chưa chọn phần tử' }}</span>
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
            <div v-for="(e,i) in [...slide.els].reverse()" :key="e.id" class="layer-row" :class="{on:e.id===selId,dragging:dragLayerId===e.id,'drop-before':dropLayerId===e.id&&dropLayerBefore,'drop-after':dropLayerId===e.id&&!dropLayerBefore}" :data-layer-id="e.id" title="Cầm cả hàng kéo lên/xuống để đổi thứ tự lớp" @click="selectElement(e)" @pointerdown="layerPointerDown(e.id,$event)">
              <span class="layer-grip" aria-hidden="true">⋮⋮</span>
              <span class="layer-index">{{ slide.els.length-i }}</span>
              <span class="layer-main"><b>{{ typeName(e.type) }}</b><small>{{ e.text ? e.text.slice(0,36) : (e.type==='shape' ? e.shape : e.type==='image' ? 'Ảnh' : '') }}</small></span>
              <span v-if="e.locked" class="layer-lock" title="Đang khóa">🔒</span><span v-else-if="e.groupId" class="layer-lock" title="Thuộc nhóm">⛓</span>
              <button class="layer-btn" title="Đưa lớp lên" :disabled="i===0" @click.stop="selId=e.id;layer(1)">↑</button>
              <button class="layer-btn" title="Đưa lớp xuống" :disabled="i===slide.els.length-1" @click.stop="selId=e.id;layer(-1)">↓</button>
            </div>
          </div>
          <p v-else class="hint">Slide chưa có phần tử nào.</p>
        </div>
        <div v-show="panelTab==='design'">
        <p class="master-note">{{ currentLayoutNote }}</p>
        <h3 class="sec">Bố cục slide</h3>
        <label><select :key="realSlide.id" @change="applyLayout(($event.target as HTMLSelectElement).value);($event.target as HTMLSelectElement).value=''"><option value="">Gợi ý bố cục</option><option value="title">Trang bìa</option><option value="bullets">Tiêu đề + ý chính</option><option value="two">Hai cột</option><option value="quote">Câu trích dẫn lớn</option><option value="blank">Trống</option></select></label>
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
        <div class="color-row theme-colors"><span>108 theme:</span><div class="theme-sw"><button v-for="t in themes" :key="t.name" :title="t.name" :style="{ background: t.accent }" @click="applyTheme(t)"></button></div></div>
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
        <button class="btn wide" @click="checkDeck">Kiểm tra lỗi slide</button>
        <div v-if="issues.length" class="issues"><b>{{ issues.length }} điểm cần xem:</b><ul><li v-for="(it,i) in issues" :key="i" @click="cur=it.slide">{{ it.text }}</li></ul></div>
        <p v-else-if="checked" class="hint">Không phát hiện lỗi rõ ràng.</p>
        </div>
        <template v-if="selected && (panelTab==='style' || panelTab==='position')">
          <h3>{{ panelTab==='style' ? 'Kiểu' : 'Vị trí' }} — {{ typeName(selected.type) }}</h3>
          <div v-if="panelTab==='position'" class="row group-row"><button class="btn" :class="{ on: selected.locked }" @click="toggleLock">{{ selected.locked ? '🔓 Mở khóa' : '🔒 Khóa' }}{{ selIds.length > 1 ? ' nhóm' : ' phần tử' }}</button><button class="btn" :disabled="!canGroup" @click="groupElements">⛓ Nhóm</button><button class="btn" :disabled="!canUngroup" @click="ungroupElements">Bỏ nhóm</button></div>
          <div :class="{ 'locked-panel': selected.locked }">
          <template v-if="panelTab==='style'">
          <label v-if="selected.type === 'text' || selected.type === 'chart'">Nội dung<textarea v-model="selected.text" rows="3"></textarea></label>
          <label v-if="selected.type === 'table'">Dữ liệu bảng (mỗi dòng một hàng, cách nhau dấu |)<textarea :value="tableDraft ?? tableText" rows="5" @focus="pushHistory()" @input="tableDraft=($event.target as HTMLTextAreaElement).value;setTableText(tableDraft)" @blur="tableDraft=null"></textarea></label>
          <label v-if="selected.type === 'chart'">Loại biểu đồ<select :value="chartKind(selected)" @change="setChartKind(($event.target as HTMLSelectElement).value)"><option v-for="c in chartItems" :key="c.k" :value="c.k">{{ c.label }}</option></select></label>
          <label v-if="selected.type === 'chart'">Dữ liệu biểu đồ (Nhãn: số, mỗi dòng một cột)<textarea :value="chartDraft ?? chartText" rows="5" @focus="pushHistory()" @input="chartDraft=($event.target as HTMLTextAreaElement).value;setChartText(chartDraft)" @blur="chartDraft=null"></textarea></label>
          <template v-if="selected.type === 'image' || selected.type === 'shape'">
            <h3>Cắt hình (%)</h3>
            <label>Cắt trên {{ Math.round(selected.cropTop || 0) }}%<input type="range" min="0" max="90" :value="selected.cropTop || 0" @input="setCrop('cropTop', $event)" /></label>
            <label>Cắt dưới {{ Math.round(selected.cropBottom || 0) }}%<input type="range" min="0" max="90" :value="selected.cropBottom || 0" @input="setCrop('cropBottom', $event)" /></label>
            <label>Cắt trái {{ Math.round(selected.cropLeft || 0) }}%<input type="range" min="0" max="90" :value="selected.cropLeft || 0" @input="setCrop('cropLeft', $event)" /></label>
            <label>Cắt phải {{ Math.round(selected.cropRight || 0) }}%<input type="range" min="0" max="90" :value="selected.cropRight || 0" @input="setCrop('cropRight', $event)" /></label>
            <button class="btn wide" @click="resetCrop">Đặt lại cắt hình (0%)</button>
          </template>
          <label>Hiệu ứng phần tử<select :value="selected.anim || 'none'" @change="setAnim(($event.target as HTMLSelectElement).value)"><option v-for="a in animations" :key="a.value" :value="a.value">{{ a.label }}</option></select></label>
          <label>Font chữ
            <select v-model="selected.fontFamily"><option v-for="f in panelFonts" :key="f" :value="f">{{ f }}</option></select>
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
          <template v-if="selected.type==='shape'"><label class="btn wide file-btn">Chèn hình vào shape<input type="file" accept="image/*" hidden @change="fillShapeImage" /></label>
          <template v-if="selected.fillSrc"><label>Phóng/thu hình {{ selected.fillZoom||100 }}%<input type="range" min="50" max="300" :value="selected.fillZoom||100" @input="selected.fillZoom=Number(($event.target as HTMLInputElement).value)" /></label>
          <label>Dịch ngang {{ selected.fillX??50 }}%<input type="range" min="0" max="100" :value="selected.fillX??50" @input="selected.fillX=Number(($event.target as HTMLInputElement).value)" /></label>
          <label>Dịch dọc {{ selected.fillY??50 }}%<input type="range" min="0" max="100" :value="selected.fillY??50" @input="selected.fillY=Number(($event.target as HTMLInputElement).value)" /></label>
          <button class="btn wide" @click="selected.fillZoom=100;selected.fillX=50;selected.fillY=50">Vừa khung shape</button>
          <button class="btn wide" @click="selected.fillSrc=''">Bỏ hình trong shape</button></template></template>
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
            <button class="btn" title="Căn dưới" @click="alignElement('bottom')">⤓ Dưới</button><button class="btn" @click="distribute('h')">Phân bố ngang</button><button class="btn" @click="distribute('v')">Phân bố dọc</button><button class="btn" @click="addQr">Thêm QR</button><button class="btn" @click="shareDeck">Chia sẻ</button><button class="btn" @click="aiImage">Ảnh AI</button><button class="btn" @click="removeBg">Xóa nền ảnh</button>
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
      <template v-if="dialog==='drive'"><h3>Mở từ Google Drive</h3><p v-if="!driveFiles.length">Chưa có file bài thuyết trình nào trên Drive.</p><button v-for="f in driveFiles" :key="f.id" class="wide" @click="driveLoad(f)">{{ f.name }} · {{ f.modifiedTime }}</button></template>
      <template v-else-if="dialog==='history'"><h3>Lịch sử phiên bản</h3>
        <button class="btn wide" @click="saveVersion">+ Lưu phiên bản hiện tại</button>
        <div v-for="(v,i) in versions" :key="i" class="version-row"><span>{{ v.at }} · {{ v.title }}</span><button class="btn" @click="restoreVersion(i)">Khôi phục</button></div>
        <p v-if="!versions.length" class="hint">Chưa có phiên bản nào.</p></template>
      <template v-else-if="dialog==='newDeck'"><h3>Tạo bài mới?</h3>
        <p class="hint">Bài hiện tại sẽ được lưu vào Lịch sử phiên bản để khôi phục bất cứ lúc nào.</p>
        <div class="row"><button class="btn" @click="dialog=''">Hủy</button><button class="btn primary" @click="confirmNewDeck">Tạo bài mới</button></div></template>
      <template v-else-if="dialog==='find'"><h3>Tìm &amp; thay</h3>
        <label>Tìm<input v-model="findText" /></label><label>Thay bằng<input v-model="replaceText" /></label>
        <button class="btn primary wide" @click="findReplace">Thay tất cả trong bài</button></template>
      <template v-else-if="dialog==='selection'"><h3>Ngăn chọn — phần tử slide {{ cur+1 }}</h3>
        <div v-for="(e,i) in [...slide.els].reverse()" :key="e.id" class="version-row"><button class="btn wide" :class="{on:e.id===selId}" @click="selId=e.id;showPanel=true;panelTab='style'">{{ slide.els.length-i }}. {{ typeName(e.type) }} {{ e.text.slice(0,28) }}</button></div></template>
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
        <div class="library-grid"><button v-for="u in libraryImages" :key="u" @click="addLibraryImage(u)"><img :src="u" alt="Ảnh thư viện" loading="lazy" @error="($event.target as HTMLImageElement).src='img/hero-office.svg'"></button></div></template>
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
        <button v-if="selected && selected.type==='media' && selected.shape==='video'" @click="ctx = null; saveElementClip()">Lưu clip về PC</button><label v-if="selected && selected.type==='shape'" class="ctx-item">Chèn hình vào shape<input type="file" accept="image/*" hidden @change="ctx = null; fillShapeImage($event)" /></label>
        <button v-else @click="ctx = null; saveElementImage()">Lưu hình về PC</button>
        <label class="ctx-item">Chèn hình từ PC<input type="file" accept="image/*" hidden @change="ctx = null; selected && selected.type==='shape' ? fillShapeImage($event) : addImageFile($event)" /></label>
        <button v-if="canRemoveBg" @click="ctx = null; removeBg()">Remove bg</button>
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
          <button class="ctx-submenu-btn" aria-haspopup="menu" @click="ctx = null; layerTo(1)">Đưa lên trên cùng <span aria-hidden="true">›</span></button>
          <div class="ctx-submenu" role="menu">
            <button @click="ctx = null; layer(1)">Đưa lên một lớp</button>
            <button @click="ctx = null; layerTo(1)">Đưa lên trên cùng</button>
          </div>
        </div>
        <div class="ctx-submenu-wrap">
          <button class="ctx-submenu-btn" aria-haspopup="menu" @click="ctx = null; layerTo(-1)">Đưa xuống dưới cùng <span aria-hidden="true">›</span></button>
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
        <button :disabled="!canGroup" @click="ctx = null; groupElements()">Nhóm <small>Ctrl + G</small></button>
        <button :disabled="!canUngroup" @click="ctx = null; ungroupElements()">Bỏ nhóm <small>Ctrl + Shift + G</small></button>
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
        <button v-if="selected && selected.type==='media' && selected.shape==='video'" @click="ctx = null; saveElementClip()">Lưu clip về PC</button><label v-if="selected && selected.type==='shape'" class="ctx-item">Chèn hình vào shape<input type="file" accept="image/*" hidden @change="ctx = null; fillShapeImage($event)" /></label>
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
          <div v-if="e.shape==='formula'" class="text-el" :style="textStyle(e)" v-html="formulaHtml(e.text)"></div><div v-else-if="e.type === 'text'" class="text-el" :style="textStyle(e)"><template v-if="e.runs?.length"><span v-for="(r,ri) in e.runs" :key="ri" :style="runStyle(e,r)">{{ r.text }}</span></template><template v-else>{{ e.text }}</template></div>
          <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="shapeStyle(e)" @pointerdown.stop="startDrag($event, e)"><svg v-if="shapeHasCurve(e)" class="bezier-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs v-if="e.fillSrc"><clipPath :id="'cp'+e.id"><path :d="shapePathD(e)"/></clipPath></defs><image v-if="e.fillSrc" :href="e.fillSrc" :x="fillImgX(e)" :y="fillImgY(e)" :width="fillImgW(e)" :height="fillImgH(e)" preserveAspectRatio="none" :clip-path="'url(#cp'+e.id+')'"/><path :d="shapePathD(e)" :fill="e.fillSrc?'none':(e.shape==='merged'?'transparent':e.fill)" :stroke="e.borderWidth>0?(e.borderColor||'#333333'):'none'" :stroke-width="e.borderWidth||0" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><div v-for="part in e.parts || []" :key="part.id" class="merged-part" :style="partStyle(part)"><svg v-if="shapeHasCurve(part)" class="bezier-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path :d="shapePathD(part)" :fill="part.fill"/></svg></div></div>
          <img v-else-if="e.type === 'image'" class="img-el" :style="imgStyle(e)" :src="e.src" alt="" />
          <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }"><colgroup><col v-for="(w, c) in (e.rows[0] || [])" :key="c" :style="{ width: tableColW(e, c) }" /></colgroup><tbody><tr v-for="(row, r) in e.rows" :key="r" :style="tableRowH(e, r)"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0 }" :style="tableCellStyle(e, r, c)">{{ cell }}</td></tr></tbody></table>
          <div v-else-if="e.type === 'chart'" class="chart-el" v-html="chartSvg(e)"></div>
        </div>
        <div v-for="(e, ei) in realSlide.els" :key="e.id" class="el" :class="'anim-' + (e.anim || 'none')" :style="{ ...elStyle(e), animationDelay: (ei * 0.15) + 's', cursor: e.link ? 'pointer' : undefined }" @click="onPresentElClick($event, e)">
          <div v-if="e.shape==='formula'" class="text-el" :style="textStyle(e)" v-html="formulaHtml(e.text)"></div><div v-else-if="e.type === 'text'" class="text-el" :style="textStyle(e)"><template v-if="e.runs?.length"><span v-for="(r,ri) in e.runs" :key="ri" :style="runStyle(e,r)">{{ r.text }}</span></template><template v-else>{{ e.text }}</template></div>
          <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="shapeStyle(e)" @pointerdown.stop="startDrag($event, e)"><svg v-if="shapeHasCurve(e)" class="bezier-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs v-if="e.fillSrc"><clipPath :id="'cp'+e.id"><path :d="shapePathD(e)"/></clipPath></defs><image v-if="e.fillSrc" :href="e.fillSrc" :x="fillImgX(e)" :y="fillImgY(e)" :width="fillImgW(e)" :height="fillImgH(e)" preserveAspectRatio="none" :clip-path="'url(#cp'+e.id+')'"/><path :d="shapePathD(e)" :fill="e.fillSrc?'none':(e.shape==='merged'?'transparent':e.fill)" :stroke="e.borderWidth>0?(e.borderColor||'#333333'):'none'" :stroke-width="e.borderWidth||0" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><svg v-if="e.shape==='freehand'" class="freehand-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline :points="freehandPoints(e)" fill="none" :stroke="e.fill" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg><div v-for="part in e.parts || []" :key="part.id" class="merged-part" :style="partStyle(part)"><svg v-if="shapeHasCurve(part)" class="bezier-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path :d="shapePathD(part)" :fill="part.fill"/></svg></div></div>
          <img v-else-if="e.type === 'image'" class="img-el" :style="imgStyle(e)" :src="e.src" alt="" />
          <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }"><colgroup><col v-for="(w, c) in (e.rows[0] || [])" :key="c" :style="{ width: tableColW(e, c) }" /></colgroup><tbody><tr v-for="(row, r) in e.rows" :key="r" :style="tableRowH(e, r)"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0 }" :style="tableCellStyle(e, r, c)">{{ cell }}</td></tr></tbody></table>
          <div v-else-if="e.type === 'chart'" class="chart-el" v-html="chartSvg(e)"></div>
        </div>
      </div>
      <div class="present-bar" @click.stop>
        <button @click="presentPrev">‹ Trước</button><span>{{ cur + 1 }} / {{ slides.length }}</span>
        <button @click="presentNext">Tiếp ›</button><button @click="exitPresent">✕ Thoát (Esc)</button>
      </div>
      
    </div>

    <div class="print-area">
      <div v-for="(s, si) in slides" :key="s.id" class="print-slide canvas" :style="slideStyle(s)">
        <div v-for="e in masterElsFor(s, si)" :key="'m'+e.id" class="mini-el master-el" :style="elStyle(e)">
          <div v-if="e.shape==='formula'" class="text-el" :style="textStyle(e)" v-html="formulaHtml(e.text)"></div><div v-else-if="e.type === 'text'" class="text-el" :style="textStyle(e)"><template v-if="e.runs?.length"><span v-for="(r,ri) in e.runs" :key="ri" :style="runStyle(e,r)">{{ r.text }}</span></template><template v-else>{{ e.text }}</template></div>
          <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="shapeStyle(e)" @pointerdown.stop="startDrag($event, e)"><svg v-if="shapeHasCurve(e)" class="bezier-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs v-if="e.fillSrc"><clipPath :id="'cp'+e.id"><path :d="shapePathD(e)"/></clipPath></defs><image v-if="e.fillSrc" :href="e.fillSrc" :x="fillImgX(e)" :y="fillImgY(e)" :width="fillImgW(e)" :height="fillImgH(e)" preserveAspectRatio="none" :clip-path="'url(#cp'+e.id+')'"/><path :d="shapePathD(e)" :fill="e.fillSrc?'none':(e.shape==='merged'?'transparent':e.fill)" :stroke="e.borderWidth>0?(e.borderColor||'#333333'):'none'" :stroke-width="e.borderWidth||0" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><div v-for="part in e.parts || []" :key="part.id" class="merged-part" :style="partStyle(part)"><svg v-if="shapeHasCurve(part)" class="bezier-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path :d="shapePathD(part)" :fill="part.fill"/></svg></div></div>
          <img v-else-if="e.type === 'image'" class="img-el" :style="imgStyle(e)" :src="e.src" alt="" />
          <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }"><colgroup><col v-for="(w, c) in (e.rows[0] || [])" :key="c" :style="{ width: tableColW(e, c) }" /></colgroup><tbody><tr v-for="(row, r) in e.rows" :key="r" :style="tableRowH(e, r)"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0 }" :style="tableCellStyle(e, r, c)">{{ cell }}</td></tr></tbody></table>
          <div v-else-if="e.type === 'chart'" class="chart-el" v-html="chartSvg(e)"></div>
        </div>
        <div v-for="e in s.els" :key="e.id" class="el" :style="elStyle(e)">
          <div v-if="e.shape==='formula'" class="text-el" :style="textStyle(e)" v-html="formulaHtml(e.text)"></div><div v-else-if="e.type === 'text'" class="text-el" :style="textStyle(e)"><template v-if="e.runs?.length"><span v-for="(r,ri) in e.runs" :key="ri" :style="runStyle(e,r)">{{ r.text }}</span></template><template v-else>{{ e.text }}</template></div>
          <div v-else-if="e.type === 'shape'" class="shape-el" :class="'shape-' + e.shape" :style="shapeStyle(e)" @pointerdown.stop="startDrag($event, e)"><svg v-if="shapeHasCurve(e)" class="bezier-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs v-if="e.fillSrc"><clipPath :id="'cp'+e.id"><path :d="shapePathD(e)"/></clipPath></defs><image v-if="e.fillSrc" :href="e.fillSrc" :x="fillImgX(e)" :y="fillImgY(e)" :width="fillImgW(e)" :height="fillImgH(e)" preserveAspectRatio="none" :clip-path="'url(#cp'+e.id+')'"/><path :d="shapePathD(e)" :fill="e.fillSrc?'none':(e.shape==='merged'?'transparent':e.fill)" :stroke="e.borderWidth>0?(e.borderColor||'#333333'):'none'" :stroke-width="e.borderWidth||0" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><svg v-if="e.shape==='freehand'" class="freehand-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline :points="freehandPoints(e)" fill="none" :stroke="e.fill" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg><div v-for="part in e.parts || []" :key="part.id" class="merged-part" :style="partStyle(part)"><svg v-if="shapeHasCurve(part)" class="bezier-svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path :d="shapePathD(part)" :fill="part.fill"/></svg></div></div>
          <img v-else-if="e.type === 'image'" class="img-el" :style="imgStyle(e)" :src="e.src" alt="" />
          <table v-else-if="e.type === 'table'" class="table-el" :style="{ fontSize: fs(e.fontSize), fontFamily: e.fontFamily, color: e.color }"><colgroup><col v-for="(w, c) in (e.rows[0] || [])" :key="c" :style="{ width: tableColW(e, c) }" /></colgroup><tbody><tr v-for="(row, r) in e.rows" :key="r" :style="tableRowH(e, r)"><td v-for="(cell, c) in row" :key="c" :class="{ head: r === 0 }" :style="tableCellStyle(e, r, c)">{{ cell }}</td></tr></tbody></table>
          <div v-else-if="e.type === 'chart'" class="chart-el" v-html="chartSvg(e)"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { aiSettings, askAiText } from '@/utils/ai'
import { resolveAiShape, saveLearnedShape, fallbackPath, buildSvgPrompt, sanitizeSvgPath, pathToParts } from '@/utils/aiShape'

defineEmits<{ home: [] }>()

type ElType = 'text' | 'shape' | 'image' | 'table' | 'chart' | 'media'
interface ChartDatum { label: string; value: number }
// Điểm của shape: x/y là đỉnh; cx1/cy1 là tay cầm cong ĐI VÀO node, cx2/cy2 là tay cầm cong ĐI RA khỏi node (cùng đơn vị % như x/y).
// Không có tay cầm = góc thẳng (dữ liệu cũ {x,y} thuần vẽ y hệt như trước).
interface ShapePt { x: number; y: number; cx1?: number; cy1?: number; cx2?: number; cy2?: number }
interface El {
  id: string; type: ElType; x: number; y: number; w: number; h: number
  text: string; src: string; shape: string; fill: string; color: string
  fontSize: number; fontFamily: string; bold: boolean; italic: boolean
  underline: boolean; strike?: boolean; highlight?: string; dir?: 'horizontal'|'vertical'; list?: 'none'|'bullet'|'number'; align: 'left' | 'center' | 'right' | 'justify'
  rows: string[][]; colWidths?: number[]; rowHeights?: number[]; cellFills?: string[][]; cellColors?: string[][]; cellAligns?: string[][]; cellBold?: boolean[][]; data: ChartDatum[]; opacity: number; rotate: number; anim: string
  borderColor: string; borderWidth: number; borderStyle: string; shadow: boolean; locked: boolean
  cropTop: number; cropRight: number; cropBottom: number; cropLeft: number
  link?: string; smooth?: boolean; volume?: number; adj?: number; pts?: ShapePt[]; points?: { x: number; y: number }[]
  parts?: El[]; groupId?: string; runs?: { text: string; color?: string; fontSize?: number; bold?: boolean; italic?: boolean; underline?: boolean; fontFamily?: string }[]; lineHeight?: number; fillSrc?: string; fillZoom?: number; fillZoomY?: number; fillX?: number; fillY?: number; stretchImg?: boolean; letterSpacing?: number; wrap?: boolean
}
type Transition = string
interface Slide { id: string; title: string; bg: string; bgImage?: string; notes: string; transition: Transition; els: El[]; section?: string; layoutId?: string; hideMaster?: boolean }
interface MasterLayout { id: string; name: string; els: El[] }
interface Master { id: string; name: string; els: El[]; layouts: MasterLayout[] }

const W = 960, H = 540
const uid = () => Math.random().toString(36).slice(2, 10)
const fonts = ['Segoe UI', 'Arial', 'Times New Roman', 'Calibri', 'Georgia', 'Verdana', 'Tahoma', 'Roboto', 'Be Vietnam Pro', 'Courier New']
const palette = ['#091540', '#0037b0', '#38bdf8', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed', '#ec4899', '#ffffff', '#f8fafc', '#1a1b23', '#64748b']
const themeBases = [
  { name: 'Sáng trắng', bg: '#ffffff', text: '#1a1b23', accent: '#0037b0' },
  { name: 'Sáng xanh', bg: '#eff6ff', text: '#172554', accent: '#2563eb' },
  { name: 'Sáng cam', bg: '#fff7ed', text: '#431407', accent: '#ea580c' },
  { name: 'Sáng hồng', bg: '#fdf2f8', text: '#500724', accent: '#db2777' },
  { name: 'Sáng tím', bg: '#f5f3ff', text: '#2e1065', accent: '#7c3aed' },
  { name: 'Sáng xanh lá', bg: '#f0fdf4', text: '#052e16', accent: '#16a34a' },
  { name: 'Cobalt', bg: '#091540', text: '#ffffff', accent: '#38bdf8' },
  { name: 'Xanh lá', bg: '#052e16', text: '#ffffff', accent: '#4ade80' },
  { name: 'Cam đậm', bg: '#431407', text: '#ffffff', accent: '#fb923c' },
  { name: 'Tím', bg: '#2e1065', text: '#ffffff', accent: '#c4b5fd' },
  { name: 'Tối sang', bg: '#111827', text: '#f9fafb', accent: '#d4af37' },
  { name: 'Đỏ đô', bg: '#450a0a', text: '#ffffff', accent: '#f87171' },
]
const themeAccents = ['#0037b0','#2563eb','#ea580c','#db2777','#7c3aed','#16a34a','#0891b2','#d4af37','#dc2626']
const themes = themeBases.flatMap((b,i)=>themeAccents.map((a,j)=>({name:b.name+' '+(j+1),bg:b.bg,text:b.text,accent:j===0?b.accent:a})))

const CHART_KINDS = ['bar', 'hbar', 'line', 'area', 'pie', 'donut', 'scatter', 'radar', 'combo']
function clampCrop(v: unknown): number { const n = Number(v); return Number.isFinite(n) ? Math.min(90, Math.max(0, n)) : 0 }
function clampCropN(v: unknown): number { const n = Number(v); return Number.isFinite(n) ? Math.min(95, Math.max(-400, n)) : 0 }
let measureCtx: CanvasRenderingContext2D | null | undefined
function measureTextW(text: string, family: string, fs: number, bold: boolean, italic: boolean): number {
  try {
    if (measureCtx === undefined) measureCtx = document.createElement('canvas').getContext('2d')
    if (!measureCtx || !text) return 0
    const fam = String(family || '').replace(/\(MS\)/g, '').trim()
    measureCtx.font = `${italic ? 'italic ' : ''}${bold ? '700 ' : '400 '}${fs}px ${fam ? `'${fam}',` : ''} sans-serif`
    return measureCtx.measureText(text).width
  } catch { return 0 }
}
function mkEl(partial: Partial<El>): El {
  return {
    id: uid(), type: 'text', x: 80, y: 80, w: 420, h: 70, text: '', src: '', shape: 'rect',
    fill: '#0037b0', color: '#1a1b23', fontSize: 28, fontFamily: 'Segoe UI', bold: false,
    italic: false, underline: false, strike: false, highlight: '', dir: 'horizontal', list: 'none', align: 'left', rows: [], data: [], opacity: 1, rotate: 0, anim: 'none',
    borderColor: '#333333', borderWidth: 0, borderStyle: 'solid', shadow: false, locked: false,
    cropTop: 0, cropRight: 0, cropBottom: 0, cropLeft: 0, link: '', smooth: false, points: [], parts: [], groupId: '',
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
  return [mkSlide('Slide 1', '#ffffff', [])]
  return [
    mkSlide('Trang bìa', '#091540', [
      mkEl({ type: 'shape', shape: 'round', x: 64, y: 64, w: 120, h: 10, fill: '#38bdf8' }),
      mkEl({ text: 'Bài thuyết trình của bạn', x: 64, y: 110, w: 832, h: 130, fontSize: 56, bold: true, color: '#ffffff' }),
      mkEl({ text: 'Bấm đúp để sửa chữ · kéo để di chuyển · AI tạo slide ở thanh trên', x: 64, y: 270, w: 800, h: 80, fontSize: 26, color: '#bae6fd' }),
    ]),
    mkSlide('Nội dung chính', '#ffffff', [
      titleEl('Ý chính nổi bật, chữ phụ nhỏ hơn', '#091540'),
      bodyEl(['Phần chính dùng chữ đậm và cỡ lớn', 'Phần phụ giải thích ngắn gọn, dễ đọc', 'Mỗi slide chỉ giữ một thông điệp'], '#334155'),
    ]),
  ]
}
function normalizeEls(raw: unknown): El[] {
  return (Array.isArray(raw) ? raw : []).map((e: any) => mkEl({
        ...e, id: String(e?.id || uid()),
        shape: e?.type === 'chart' ? (CHART_KINDS.includes(e?.shape) ? e.shape : 'bar') : (e?.shape || 'rect'),
        cropTop: clampCrop(e?.cropTop), cropRight: clampCrop(e?.cropRight), cropBottom: clampCrop(e?.cropBottom), cropLeft: clampCrop(e?.cropLeft),
        rows: Array.isArray(e?.rows) ? e.rows.map((r: any) => (Array.isArray(r) ? r.map(String) : [String(r)])) : [],
        data: Array.isArray(e?.data) ? e.data.map((d: any) => ({ label: String(d?.label || ''), value: Number(d?.value) || 0 })) : [],
        parts: Array.isArray(e?.parts) ? e.parts.map((part: any) => mkEl({ ...part, id: String(part?.id || uid()), type: 'shape', parts: [], groupId: '' })) : [],
        groupId: String(e?.groupId || ''), locked: !!e?.locked,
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
// Lưu trữ lớn (bài, tab, hoàn tác, phiên bản) vào IndexedDB: hạn mức hàng trăm MB,
// thay localStorage (~5MB) vốn bị đầy khi bài nhiều ảnh.
function idbOpen(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const rq = indexedDB.open('office-slide-idb', 1)
    rq.onupgradeneeded = () => { rq.result.createObjectStore('kv') }
    rq.onsuccess = () => res(rq.result)
    rq.onerror = () => rej(rq.error)
  })
}
async function idbSet(key: string, val: unknown): Promise<boolean> {
  const str = JSON.stringify(val)
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const db = await idbOpen()
      await new Promise<void>((res, rej) => { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(str, key); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error) })
      db.close(); return true
    } catch { /* thử lại một lần */ }
  }
  return false
}
async function idbGet<T>(key: string): Promise<T | null> {
  try {
    const db = await idbOpen()
    const v = await new Promise<any>((res, rej) => { const rq = db.transaction('kv').objectStore('kv').get(key); rq.onsuccess = () => res(rq.result ?? null); rq.onerror = () => rej(rq.error) })
    db.close()
    if (typeof v === 'string') { try { return JSON.parse(v) as T } catch { return null } }
    return (v as T) ?? null
  } catch { return null }
}
let editedSinceLoad = false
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
const aiShapeText=ref('');const deckTitleRef = ref<HTMLInputElement|null>(null)
const deckTabs = ref<any[]>((()=>{try{const a=JSON.parse(localStorage.getItem('office-deck-tabs')||'null');if(a?.length)return a}catch{}return [{id:'d1',title:localStorage.getItem('office-slides-new-title')||'Bài thuyết trình chưa đặt tên',data:null}]})())
const activeDeckId = ref('d1')
function syncTab(){const t=deckTabs.value.find(x=>x.id===activeDeckId.value);if(t){t.title=deckTitle.value;t.data=snapshot()}void idbSet('deck-tabs', JSON.parse(JSON.stringify(deckTabs.value)))}
function switchDeck(id:string){if(id===activeDeckId.value)return;clearIssues();syncTab();const t=deckTabs.value.find(x=>x.id===id);if(!t)return;activeDeckId.value=id;if(t.data)restore(t.data);cur.value=0;selId.value=''}
function closeDeck(id:string){if(deckTabs.value.length<=1){newDeck();return}const i=deckTabs.value.findIndex(x=>x.id===id);deckTabs.value.splice(i,1);if(id===activeDeckId.value){const t=deckTabs.value[Math.max(0,i-1)];activeDeckId.value=t.id;if(t.data)restore(t.data)}flash('Đã đóng bài, các bài còn lại vẫn ở tab bên cạnh.')}
function deckHasContent(){return slides.value.length>1||slides.value.some(s=>s.els.length>0)}
function openInNewTab(title:string){if(!deckHasContent())return false;syncTab();const id='d'+Date.now();deckTabs.value.push({id,title,data:null});activeDeckId.value=id;return true}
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
const showAi = ref(false); const aiReview = ref(false)
function dropAiSlide(i:number){ if(slides.value.length<=1){flash('Bài phải còn ít nhất 1 slide.');return} pushHistory(); slides.value.splice(i,1); cur.value=Math.min(cur.value,slides.value.length-1); flash('Đã bỏ slide AI số '+(i+1)+', giữ phần còn lại.') }
const aiPrompt = ref('')
const aiCount = ref(8)
const aiStyle = ref(localStorage.getItem('office-ai-style') || 'Sáng trắng')
const aiBusy = ref(false)
const notice = ref('')
const savedAt = ref('')
const driveStatus = ref(localStorage.getItem('office-drive-file-id') ? 'Drive: đã kết nối trước đó' : 'Drive: chưa kết nối')
const driveAuto = ref(localStorage.getItem('office-drive-auto')==='1')
const driveEmail = ref(localStorage.getItem('pptist_drive_account_hint')||'')
const driveFiles = ref<{id:string;name:string;modifiedTime:string}[]>([])
const shapeKind = ref('rect')
const drawKind = ref('') // '' | tên shape | 'line' | 'freehand': đang chờ kéo vẽ trên slide
const drawLineKind = ref('line')
const allSel = ref(false)
const dialog = ref('')
const editingId = ref('')
const selPt = ref(-1)
const urlInput = ref('')
const latexInput = ref('')
const findText = ref(''); const replaceText = ref('')
const aiLong = ref(''); const aiMode = ref('topic')
const tableHover = ref({r:3,c:3})
const versions = ref<{at:string;title:string;data:string}[]>(JSON.parse(localStorage.getItem('office-slides-versions')||'[]'))
const slideTag = ref('')
const grayMode = ref(false)
const currentTheme = ref<typeof themes[number] | null>(null)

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
  { name: 'Sơ đồ + khác', items: [
    ['flowProcess','Quy trình'],['flowDecision','Quyết định'],['flowData','Dữ liệu'],['flowDocument','Tài liệu'],['flowTerminator','Kết thúc'],['flowDelay','Chờ'],['gear6','Bánh răng 6'],['gear9','Bánh răng 9'],['funnel','Phễu'],
    ['braceLeft','Ngoặc trái'],['braceRight','Ngoặc phải'],['bracketLeft','Ngoặc vuông trái'],['bracketRight','Ngoặc vuông phải'],['star10','Sao 10 cánh'],['star32','Sao 32 cánh'],['nonagon','Cửu giác'],['arrowCurvedLeft','Cong trái'],['arrowCurvedRight','Cong phải'],['actionHome','Nút nhà'],['actionBack','Nút lùi'],['actionForward','Nút tới'],['actionHelp','Nút trợ giúp'],['actionInfo','Nút thông tin'],['actionSound','Nút âm thanh'],['actionMovie','Nút phim'],['actionDocument','Nút tài liệu'],['chartX','Biểu đồ X'],['chartStar','Biểu đồ sao'],['chartPlus','Biểu đồ cộng'],['cornerTabs','Tab góc'],['squareTabs','Tab vuông'],['plaqueTabs','Tab bảng'],['doubleBrace','Ngoặc đôi'],['doubleBracket','Ngoặc vuông đôi'],['flowAlternate','Quy trình thay thế'],['flowCard','Thẻ sơ đồ'],['flowCollate','Đối chiếu'],['flowConnector','Nối sơ đồ'],['flowDisplay','Hiển thị'],['flowExtract','Trích xuất'],['flowInternal','Lưu nội bộ'],['flowMagneticDisk','Đĩa từ'],['flowMagneticDrum','Trống từ'],['flowMagneticTape','Băng từ'],['flowManualInput','Nhập tay'],['flowManualOperation','Thao tác tay'],['flowMerge','Gộp sơ đồ'],['flowMultiDocument','Nhiều tài liệu'],['flowOffpage','Ngoài trang'],['flowOr','Hoặc'],['flowPredefined','Định sẵn'],['flowPreparation','Chuẩn bị'],['flowPunchedTape','Băng đục'],['flowSort','Sắp xếp'],['flowStoredData','Dữ liệu lưu'],['flowSumming','Tổng'],['arrowCalloutUp','Thoại mũi tên lên'],['arrowCalloutDown','Thoại mũi tên xuống'],['arrowCalloutLeft','Thoại mũi tên trái'],['arrowCalloutRight','Thoại mũi tên phải'],['lineCallout1','Thoại kẻ 1'],['lineCallout2','Thoại kẻ 2'],['lineCallout3','Thoại kẻ 3'],['lineCallout4','Thoại kẻ 4'],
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
  callout:'polygon(0 0,100% 0,100% 76%,38% 76%,18% 100%,18% 76%,0 76%)', calloutRound:'polygon(0 0,100% 0,100% 76%,38% 76%,18% 100%,18% 76%,0 76%)', calloutOval:'polygon(50% 2%,78% 8%,96% 28%,98% 50%,84% 68%,46% 74%,20% 96%,26% 70%,6% 52%,10% 24%,28% 8%)', calloutCloud:'polygon(20% 70%,8% 58%,14% 38%,32% 28%,48% 14%,68% 18%,84% 32%,88% 52%,76% 70%,40% 70%,22% 92%,24% 70%)', wave:'polygon(0 34%,22% 16%,44% 34%,66% 52%,88% 34%,100% 44%,100% 78%,78% 62%,56% 78%,34% 96%,12% 78%,0 66%)', doubleWave:'polygon(0 28%,22% 10%,44% 28%,66% 46%,88% 28%,100% 38%,100% 82%,78% 66%,56% 82%,34% 100%,12% 82%,0 72%)', scrollH:'polygon(8% 12%,92% 12%,100% 32%,92% 88%,8% 88%,0 68%)', scrollV:'polygon(12% 8%,88% 0,88% 92%,68% 100%,12% 92%,0 32%)', ribbon:'polygon(0 22%,18% 34%,18% 18%,82% 18%,82% 34%,100% 22%,92% 58%,100% 82%,82% 70%,82% 82%,18% 82%,18% 70%,0 82%,8% 58%)',
  pentagonRegular:'polygon(50% 2%,98% 38%,80% 98%,20% 98%,2% 38%)', heptagon:'polygon(50% 2%,86% 20%,98% 58%,76% 94%,24% 94%,2% 58%,14% 20%)', decagon:'polygon(50% 2%,79% 10%,98% 35%,98% 65%,79% 90%,50% 98%,21% 90%,2% 65%,2% 35%,21% 10%)', dodecagon:'polygon(50% 2%,75% 8%,92% 25%,98% 50%,92% 75%,75% 92%,50% 98%,25% 92%,8% 75%,2% 50%,8% 25%,25% 8%)',
  star7:'polygon(50% 0,61% 32%,94% 20%,74% 48%,100% 66%,66% 66%,74% 100%,50% 76%,26% 100%,34% 66%,0 66%,26% 48%,6% 20%,39% 32%)', star8:'polygon(50% 0,61% 32%,88% 12%,68% 40%,100% 50%,68% 60%,88% 88%,61% 68%,50% 100%,39% 68%,12% 88%,32% 60%,0 50%,32% 40%,12% 12%,39% 32%)', star12:'polygon(50% 0,58% 28%,82% 10%,72% 38%,100% 34%,78% 54%,98% 72%,70% 68%,76% 96%,56% 74%,50% 100%,44% 74%,24% 96%,30% 68%,2% 72%,22% 54%,0 34%,28% 38%,18% 10%,42% 28%)', star16:'polygon(50% 0,56% 26%,74% 8%,68% 34%,92% 24%,78% 46%,100% 50%,78% 56%,92% 78%,68% 68%,74% 94%,56% 76%,50% 100%,44% 76%,26% 94%,32% 68%,8% 78%,22% 56%,0 50%,22% 46%,8% 24%,32% 34%,26% 8%,44% 26%)', star24:'polygon(50% 0,55% 24%,68% 6%,66% 30%,86% 16%,76% 38%,98% 34%,82% 50%,98% 66%,76% 62%,86% 84%,66% 70%,68% 94%,55% 76%,50% 100%,45% 76%,32% 94%,34% 70%,14% 84%,24% 62%,2% 66%,18% 50%,2% 34%,24% 38%,14% 16%,34% 30%,32% 6%,45% 24%)',
  frame2:'polygon(0 0,100% 0,100% 100%,0 100%,0 0,10% 10%,10% 90%,90% 90%,90% 10%,10% 10%,10% 10,20% 20%,20% 80%,80% 80%,80% 20%,20% 20%)', corner2:'polygon(0 0,58% 0,58% 42%,100% 42%,100% 100%,0 100%,0 0,18% 18%,18% 82%,82% 82%,82% 60%,40% 60%,40% 18%,18% 18%)', plaque2:'polygon(14% 0,86% 0,100% 14%,100% 86%,86% 100%,14% 100%,0 86%,0 14%,14% 14%,86% 14%,86% 86%,14% 86%)', teardrop2:'polygon(50% 100%,0 45%,18% 0,82% 0,100% 45%)', diagCross:'polygon(0 0,22% 0,50% 28%,78% 0,100% 0,100% 22%,72% 50%,100% 78%,100% 100%,78% 100%,50% 72%,22% 100%,0 100%,0 78%,28% 50%,0 22%)', rightAngle:'polygon(0 0,36% 0,36% 64%,100% 64%,100% 100%,0 100%)', trapezoid2:'polygon(0 0,100% 0,78% 100%,22% 100%)', parallelogram2:'polygon(0 0,78% 0,100% 100%,22% 100%)', diamondThin:'polygon(50% 0,72% 50%,50% 100%,28% 50%)',
  arrowDiagUp:'polygon(18% 82%,62% 38%,44% 38%,82% 0,100% 44%,62% 44%,36% 82%)', arrowDiagDown:'polygon(18% 18%,62% 62%,44% 62%,82% 100%,100% 56%,62% 56%,36% 18%)', arrowLeftUp:'polygon(82% 82%,38% 38%,56% 38%,18% 0,0 44%,38% 44%,64% 82%)', arrowRightDown:'polygon(18% 18%,62% 62%,44% 62%,82% 100%,100% 56%,62% 56%,36% 18%)', arrowUpRight:'polygon(18% 100%,18% 38%,0 38%,38% 0,76% 38%,58% 38%,58% 62%,100% 62%,100% 100%)', arrowDownLeft:'polygon(82% 0,82% 62%,100% 62%,62% 100%,24% 62%,42% 62%,42% 38%,0 38%,0 0)', arrowSplit:'polygon(38% 100%,38% 58%,14% 34%,0 48%,38% 8%,62% 48%,48% 34%,62% 58%,62% 100%)', arrowMerge:'polygon(38% 0,62% 0,62% 42%,86% 66%,100% 52%,62% 92%,24% 52%,38% 66%)', arrowLoop:'polygon(72% 6%,94% 34%,70% 34%,58% 20%,32% 30%,28% 66%,56% 82%,88% 68%,96% 96%,38% 96%,6% 66%,18% 20%)',
  calloutLine:'polygon(0 0,100% 0,100% 70%,30% 70%,12% 100%,14% 70%,0 70%)', calloutDown:'polygon(0 0,100% 0,100% 72%,62% 72%,50% 100%,38% 72%,0 72%)', calloutRight:'polygon(0 0,76% 0,76% 38%,100% 50%,76% 62%,76% 100%,0 100%)', explosion:'polygon(50% 0,58% 26%,84% 8%,74% 34%,100% 38%,80% 54%,98% 76%,70% 68%,72% 98%,54% 76%,38% 100%,36% 70%,8% 84%,24% 58%,0 44%,28% 38%,14% 12%,40% 28%)', burst:'polygon(50% 0,57% 30%,80% 12%,70% 40%,100% 50%,70% 60%,80% 88%,57% 70%,50% 100%,43% 70%,20% 88%,30% 60%,0 50%,30% 40%,20% 12%,43% 30%)', ribbon2:'polygon(0 16%,20% 28%,20% 12%,80% 12%,80% 28%,100% 16%,90% 50%,100% 84%,80% 72%,80% 88%,20% 88%,20% 72%,0 84%,10% 50%)', wave2:'polygon(34% 0,52% 22%,34% 44%,16% 66%,34% 88%,44% 100%,78% 100%,62% 78%,78% 56%,94% 34%,78% 12%,66% 0)', scrollDiag:'polygon(16% 4%,92% 16%,84% 92%,8% 80%)', banner:'polygon(0 18%,100% 18%,88% 50%,100% 82%,0 82%,12% 50%)',
  flowProcess:'polygon(0 0,100% 0,100% 100%,0 100%)', flowDecision:'polygon(50% 0,100% 50%,50% 100%,0 50%)', flowData:'polygon(22% 0,100% 0,78% 100%,0 100%)', flowDocument:'polygon(0 0,100% 0,100% 82%,50% 100%,0 82%)', flowTerminator:'polygon(22% 0,78% 0,100% 50%,78% 100%,22% 100%,0 50%)', flowDelay:'polygon(0 0,72% 0,100% 50%,72% 100%,0 100%)', gear6:'polygon(42% 0,58% 0,62% 18%,82% 10%,92% 24%,78% 36%,100% 42%,100% 58%,78% 64%,92% 76%,82% 90%,62% 82%,58% 100%,42% 100%,38% 82%,18% 90%,8% 76%,22% 64%,0 58%,0 42%,22% 36%,8% 24%,18% 10%,38% 18%)', gear9:'polygon(44% 0,56% 0,60% 16%,78% 8%,88% 20%,74% 32%,96% 36%,100% 50%,96% 64%,74% 68%,88% 80%,78% 92%,60% 84%,56% 100%,44% 100%,40% 84%,22% 92%,12% 80%,26% 68%,4% 64%,0 50%,4% 36%,26% 32%,12% 20%,22% 8%,40% 16%)', funnel:'polygon(0 0,100% 0,62% 58%,62% 100%,38% 100%,38% 58%)',
  braceLeft:'polygon(62% 0,38% 8%,38% 38%,12% 50%,38% 62%,38% 92%,62% 100%,44% 100%,24% 88%,24% 58%,0 50%,24% 42%,24% 12%,44% 0)', braceRight:'polygon(38% 0,62% 8%,62% 38%,88% 50%,62% 62%,62% 92%,38% 100%,56% 100%,76% 88%,76% 58%,100% 50%,76% 42%,76% 12%,56% 0)', bracketLeft:'polygon(72% 0,28% 0,28% 100%,72% 100%,72% 86%,44% 86%,44% 14%,72% 14%)', bracketRight:'polygon(28% 0,72% 0,72% 100%,28% 100%,28% 86%,56% 86%,56% 14%,28% 14%)', star10:'polygon(50% 0,58% 30%,88% 16%,72% 42%,100% 50%,72% 58%,88% 84%,58% 70%,50% 100%,42% 70%,12% 84%,28% 58%,0 50%,28% 42%,12% 16%,42% 30%)', star32:'polygon(50% 0,54% 24%,66% 6%,64% 28%,82% 16%,74% 36%,96% 32%,82% 48%,100% 50%,82% 54%,96% 70%,74% 66%,82% 86%,64% 74%,66% 96%,54% 78%,50% 100%,46% 78%,34% 96%,36% 74%,18% 86%,26% 66%,4% 70%,18% 54%,0 50%,18% 48%,4% 32%,26% 36%,18% 16%,36% 28%,34% 6%,46% 24%)', nonagon:'polygon(50% 2%,82% 14%,98% 44%,90% 78%,64% 98%,36% 98%,10% 78%,2% 44%,18% 14%)', arrowCurvedLeft:'polygon(100% 18%,44% 42%,44% 18%,0 58%,44% 98%,44% 74%,100% 82%)', arrowCurvedRight:'polygon(0 18%,56% 42%,56% 18%,100% 58%,56% 98%,56% 74%,0 82%)',actionHome:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',actionBack:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',actionForward:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',actionHelp:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',actionInfo:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',actionSound:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',actionMovie:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',actionDocument:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',chartX:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',chartStar:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',chartPlus:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',cornerTabs:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',squareTabs:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',plaqueTabs:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',doubleBrace:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',doubleBracket:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowAlternate:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowCard:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowCollate:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowConnector:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowDisplay:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowExtract:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowInternal:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowMagneticDisk:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowMagneticDrum:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowMagneticTape:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowManualInput:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowManualOperation:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowMerge:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowMultiDocument:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowOffpage:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowOr:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowPredefined:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowPreparation:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowPunchedTape:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowSort:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowStoredData:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',flowSumming:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',arrowCalloutUp:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',arrowCalloutDown:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',arrowCalloutLeft:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',arrowCalloutRight:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',lineCallout1:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',lineCallout2:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',lineCallout3:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',lineCallout4:'polygon(8% 8%,92% 8%,92% 92%,8% 92%)',
}
function shapeIconStyle(k: string) { return { clipPath: shapeClips[k], borderRadius: k==='round'||k==='round1'||k==='round2'||k==='calloutRound' ? '28%' : ['circle','ellipse','oval','smiley'].includes(k) ? '50%' : '2px' } }
// Đỉnh thật của hình đa giác (đọc từ clip-path): node chỉnh phải nằm đúng đỉnh hình, không lấy 4 góc khung bao.
// Hình không chỉnh node được: tròn/bo góc/đường/vẽ tay/gộp (không phải đa giác) và hình có lỗ (donut/frame...).
const noNodeShapes = ['circle','ellipse','oval','smiley','round','round1','round2','calloutRound','line','arrowLine','dashed','double','elbow','freehand','donut','donut2','frame','frame2','corner2','plaque2','teardrop2','diagCross']
function clipPts(shape: string): { x: number, y: number }[] { const c = shapeClips[shape] || ''; const m = c.match(/polygon\(([^)]+)\)/); if (!m) return []; return m[1].split(',').map(s => { const p = s.trim().replace(/%/g, '').split(/\s+/).map(Number); return { x: p[0] || 0, y: p[1] || 0 } }) }
function canEditNodes(e: El): boolean { if (e.shape==='merged') return !!e.parts?.length; if (noNodeShapes.includes(e.shape)) return false; return !!e.pts?.length || shapeHasCurve(e) || e.shape === 'rect' || clipPts(e.shape).length > 0 }
function shapeIconPoints(k: string) { const c = shapeClips[k] || ''; const m = c.match(/polygon\(([^)]+)\)/); if (!m) return '8,8 92,8 92,92 8,92'; return m[1].split(',').map(pt => pt.trim().replace(/%/g,'').split(/\s+/).join(',')).join(' ') }
const lineItems = [{k:'line',label:'Đường thẳng'},{k:'arrowLine',label:'Đường mũi tên'},{k:'dashed',label:'Đường đứt nét'},{k:'double',label:'Đường đôi'},{k:'elbow',label:'Đường gấp khúc'}]
const tableSizes = [{r:2,c:2,label:'2 hàng × 2 cột'},{r:3,c:3,label:'3 hàng × 3 cột'},{r:4,c:3,label:'4 hàng × 3 cột'},{r:5,c:4,label:'5 hàng × 4 cột'},{r:6,c:5,label:'6 hàng × 5 cột'}]
const chartItems = [{k:'bar',label:'Cột dọc',icon:'bar_chart'},{k:'hbar',label:'Cột ngang',icon:'align_horizontal_left'},{k:'line',label:'Đường',icon:'show_chart'},{k:'area',label:'Vùng',icon:'area_chart'},{k:'pie',label:'Tròn',icon:'pie_chart'},{k:'donut',label:'Vành khuyên',icon:'donut_large'},{k:'scatter',label:'Phân tán',icon:'scatter_plot'},{k:'radar',label:'Radar',icon:'radar'},{k:'combo',label:'Kết hợp cột + đường',icon:'stacked_bar_chart'}]
const formulaItems = ['E = mc²','a² + b² = c²','x = (−b ± √Δ) / 2a','S = πr²','∫ f(x) dx','∑ xᵢ / n','v = s / t','F = m × a']
const symbolItems = 'Ω π √ ∞ ∑ ∫ Δ α β γ θ λ μ σ φ ° ± × ÷ ≤ ≥ ≠ ≈ → ← ↑ ↓ ↔ ★ ♥ ● ■ ▲ ◆ ✓ ✗ ☀ ☁ ⚡ ✈ ☎ ✉ ⚙'.split(' ')
const pptxBusy = ref(false)
const showPanel = ref(false)
const panelTab = ref('design')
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
function applyGlobal() { pushHistory(); currentTheme.value = { name: 'Tùy chỉnh', bg: globalBg.value, text: globalText.value, accent: currentTheme.value?.accent || '#0037b0' }; slides.value.forEach(x => { x.bg = globalBg.value; x.els.forEach(e => { e.fontFamily = globalFont.value; if (e.type === 'text' || e.type === 'chart' || e.type === 'table') e.color = globalText.value }) }) }
function unifyFont() { pushHistory(); slides.value.forEach(x => x.els.forEach(e => { e.fontFamily = globalFont.value })) }
function swapColors() { pushHistory(); const o = oldColor.value.toLowerCase(); slides.value.forEach(x => { if (x.bg.toLowerCase() === o) x.bg = newColor.value; x.els.forEach(e => { if (e.fill.toLowerCase() === o) e.fill = newColor.value; if (e.color.toLowerCase() === o) e.color = newColor.value; if (e.borderColor.toLowerCase() === o) e.borderColor = newColor.value }) }) }
const deckRatio = ref(localStorage.getItem('office-slides-ratio') || '16:9')
const issues = ref<{ slide: number; text: string }[]>([])
function clearIssues(){ issues.value = []; checked.value = false }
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
const undoStack = ref<string[]>(JSON.parse(localStorage.getItem('office-slides-undo')||'[]'))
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
const selectedEls = computed(() => slide.value.els.filter(e => selIds.value.includes(e.id)))
const canRemoveBg = computed(() => {
  const isImg = (t: El) => t.type === 'image' || (t.type === 'shape' && !!t.fillSrc)
  if (selectedEls.value.some(isImg)) return true
  const s = selected.value
  if (!s) return false
  if (isImg(s)) return true
  return !!s.groupId && slide.value.els.some(t => t.groupId === s.groupId && isImg(t))
})
const canGroup = computed(() => selectedEls.value.length > 1 && !selectedEls.value.every(e => e.groupId && e.groupId === selectedEls.value[0].groupId))
const canUngroup = computed(() => selectedEls.value.some(e => !!e.groupId))
function groupMemberIds(e: El): string[] { return e.groupId ? slide.value.els.filter(x => x.groupId === e.groupId).map(x => x.id) : [e.id] }
function selectElement(e: El) { selIds.value = groupMemberIds(e); selId.value = e.id }
function groupElements() {
  const targets = selectedEls.value
  if (targets.length < 2) { flash('Chọn ít nhất 2 phần tử bằng Shift+click rồi mới nhóm được.'); return }
  if (!canGroup.value) { flash('Các phần tử này đã cùng một nhóm.'); return }
  pushHistory(); const gid = uid(); targets.forEach(e => { e.groupId = gid })
  selIds.value = targets.map(e => e.id); flash('Đã nhóm ' + targets.length + ' phần tử. Kéo một phần tử sẽ kéo cả nhóm.')
}
function ungroupElements() {
  const targets = selectedEls.value.filter(e => e.groupId)
  if (!targets.length) { flash('Phần tử đang chọn chưa thuộc nhóm nào.'); return }
  pushHistory(); const gids = new Set(targets.map(e => e.groupId))
  slide.value.els.forEach(e => { if (e.groupId && gids.has(e.groupId)) e.groupId = '' })
  flash('Đã bỏ nhóm, các phần tử tách riêng.')
}
const tableText = computed(() => selected.value?.rows.map(r => r.join(' | ')).join('\n') || '')
const chartText = computed(() => selected.value?.data.map(d => `${d.label}: ${d.value}`).join('\n') || '')
const tableDraft = ref<string | null>(null)
const chartDraft = ref<string | null>(null)
watch(selId, () => { tableDraft.value = null; chartDraft.value = null })

const fs = (px: number) => (px / 9.6) + 'cqw'
function elStyle(e: El) {
  return {
    left: (e.x / W * 100) + '%', top: (e.y / H * 100) + '%',
    width: (e.w / W * 100) + '%', height: (e.h / H * 100) + '%',
    opacity: e.opacity, transform: `rotate(${e.rotate}deg)`,
    clipPath: e.type === 'shape' && (e.cropTop || e.cropBottom || e.cropLeft || e.cropRight) ? `inset(${e.cropTop || 0}% ${e.cropRight || 0}% ${e.cropBottom || 0}% ${e.cropLeft || 0}%)` : undefined,
    border: e.type !== 'shape' && e.borderWidth > 0 ? `${e.borderWidth / 9.6}cqw ${e.borderStyle || 'solid'} ${e.borderColor || '#333333'}` : undefined,
    filter: e.shadow ? 'drop-shadow(0 1.04cqw 2.08cqw rgba(0,0,0,.35))' : undefined,
  }
}
function partStyle(part: El) {
  return {
    left: (part.x * 100) + '%', top: (part.y * 100) + '%',
    width: (part.w * 100) + '%', height: (part.h * 100) + '%',
    background: shapeHasCurve(part) ? 'transparent' : part.fill, clipPath: shapeHasCurve(part) ? 'none' as const : part.pts?.length ? `polygon(${part.pts.map(pt=>pt.x+'% '+pt.y+'%').join(',')})` : shapeClips[part.shape], opacity: part.opacity,
    borderRadius: ['round','round1','round2','calloutRound'].includes(part.shape) ? '18px' : ['circle','ellipse','oval','smiley'].includes(part.shape) ? '50%' : '2px',
    border: part.borderWidth > 0 ? `${part.borderWidth / 9.6}cqw ${part.borderStyle || 'solid'} ${part.borderColor || '#333333'}` : undefined,
    boxSizing: 'border-box' as const, transform: `rotate(${part.rotate}deg)`,
  }
}
function freehandPoints(e: El) { return (e.points || []).map(pt => (pt.x * 100).toFixed(1) + ',' + (pt.y * 100).toFixed(1)).join(' ') }
// Tay cầm cong có thật = đã định nghĩa và không trùng node (trùng node = góc thẳng).
function ptHasCurve(p: ShapePt) { return (p.cx1 != null && p.cy1 != null && (p.cx1 !== p.x || p.cy1 !== p.y)) || (p.cx2 != null && p.cy2 != null && (p.cx2 !== p.x || p.cy2 !== p.y)) }
function shapeHasCurve(e: El) { return !!e.pts?.some(ptHasCurve) || (!!e.pts?.length && e.borderWidth > 0 && (!e.fill || e.fill === 'transparent')) }
function fillImgW(e: El) { return 100 * Math.max(0.2, (e.fillZoom || 100) / 100) }
function fillImgH(e: El) { return 100 * Math.max(0.2, (e.fillZoomY || e.fillZoom || 100) / 100) }
function fillImgX(e: El) { return (100 - fillImgW(e)) * ((e.fillX ?? 50) / 100) }
function fillImgY(e: El) { return (100 - fillImgH(e)) * ((e.fillY ?? 50) / 100) }
// Đường SVG (viewBox 0 0 100 100) vẽ shape có tay cầm: đoạn cong dùng C, đoạn thẳng dùng L.
function shapePathD(e: El): string {
  const pts = e.pts?.length ? e.pts : [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }]
  const n = pts.length
  let d = `M${pts[0].x} ${pts[0].y}`
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n]
    const c2x = p.cx2 ?? p.x, c2y = p.cy2 ?? p.y, c1x = q.cx1 ?? q.x, c1y = q.cy1 ?? q.y
    const curved = (c2x !== p.x || c2y !== p.y) || (c1x !== q.x || c1y !== q.y)
    d += curved ? ` C${c2x} ${c2y},${c1x} ${c1y},${q.x} ${q.y}` : ` L${q.x} ${q.y}`
  }
  return d + ' Z'
}
// Làm phẳng đường cong thành đoạn thẳng (dùng cho xuất ảnh PNG) — shape xuất ra vẫn giống trên màn hình.
function flattenShapePts(pts: ShapePt[], steps = 12): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = []
  const n = pts.length
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n]
    const c2x = p.cx2 ?? p.x, c2y = p.cy2 ?? p.y, c1x = q.cx1 ?? q.x, c1y = q.cy1 ?? q.y
    const curved = (c2x !== p.x || c2y !== p.y) || (c1x !== q.x || c1y !== q.y)
    if (i === 0) out.push({ x: p.x, y: p.y })
    if (!curved) { out.push({ x: q.x, y: q.y }); continue }
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, mt = 1 - t
      out.push({
        x: mt * mt * mt * p.x + 3 * mt * mt * t * c2x + 3 * mt * t * t * c1x + t * t * t * q.x,
        y: mt * mt * mt * p.y + 3 * mt * mt * t * c2y + 3 * mt * t * t * c1y + t * t * t * q.y,
      })
    }
  }
  return out
}
// Danh sách điểm để vẽ node khi chỉnh (chưa có pts thì lấy đỉnh thật của hình, khớp ensurePts).
function editPts(e: El): ShapePt[] { if (e.shape==='merged'&&e.pts?.length) return e.pts; if (e.shape==='merged'&&e.parts?.length) return e.parts.flatMap(part=>(part.pts?.length?part.pts:clipPts(part.shape).length?clipPts(part.shape):[{x:0,y:0},{x:100,y:0},{x:100,y:100},{x:0,y:100}]).map(pt=>({x:part.x*100+pt.x*part.w,y:part.y*100+pt.y*part.h}))); if (e.pts?.length) return e.pts; const c = clipPts(e.shape); return c.length ? c : [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }] }
function shapeStyle(e: El) {
  if (e.shape === 'freehand') return { background: 'transparent', clipPath: undefined, borderRadius: '0', border: undefined, boxSizing: 'border-box' as const }
  if (e.shape === 'merged') return { background: 'transparent', clipPath: undefined, borderRadius: '0', border: undefined, boxSizing: 'border-box' as const }
  // Có tay cầm cong: vẽ bằng đường SVG path (xem template), nền + clip-path cũ bỏ để khỏi vẽ đè.
  // clipPath:'none' (không phải undefined) để đè class CSS .shape-triangle/.shape-arrow có clip-path riêng.
  if (shapeHasCurve(e)) return { background: 'transparent', clipPath: 'none' as const, borderRadius: '0', border: undefined, boxSizing: 'border-box' as const }
  return {
    background: e.fillSrc ? 'transparent' : e.fill, ...(e.fillSrc ? { backgroundImage: `url(${e.fillSrc})`, backgroundSize: (e.fillZoom||100)+'% '+(e.fillZoomY||e.fillZoom||100)+'%', backgroundPosition: (e.fillX??50)+'% '+(e.fillY??50)+'%', backgroundRepeat:'no-repeat' } : {}),
    clipPath: e.pts?.length ? `polygon(${e.pts.map(pt=>pt.x+'% '+pt.y+'%').join(',')})` : e.shape === 'arrow' ? (() => { const n = Math.min(38, Math.max(8, Math.round(5000 * e.h / Math.max(1, e.w)) / 100)); return `polygon(0 35%,${100 - n}% 35%,${100 - n}% 8%,100% 50%,${100 - n}% 92%,${100 - n}% 65%,0 65%)` })() : e.shape === 'arrowLeft' ? (() => { const n = Math.min(38, Math.max(8, Math.round(5000 * e.h / Math.max(1, e.w)) / 100)); return `polygon(100% 35%,${n}% 35%,${n}% 8%,0 50%,${n}% 92%,${n}% 65%,100% 65%)` })() : e.shape === 'chevron' ? (() => { const n = Math.min(42, Math.round(5000 * e.h / Math.max(1, e.w)) / 100); return `polygon(0 0,${100 - n}% 0,100% 50%,${100 - n}% 100%,0 100%,${n}% 50%)` })() : e.shape === 'pentagon' ? (() => { const n = Math.min(42, Math.round(5000 * e.h / Math.max(1, e.w)) / 100); return `polygon(0 0,${100 - n}% 0,100% 50%,${100 - n}% 100%,0 100%)` })() : shapeClips[e.shape],
    borderRadius: e.adj != null ? e.adj + '%' : e.smooth ? '28px' : ['round','round1','round2','calloutRound'].includes(e.shape) ? '18px' : ['circle','ellipse','oval','smiley'].includes(e.shape) ? '50%' : '2px',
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
function fitFontSize(e: El) {
  const text = String(e.text || '')
  if (!text || e.dir === 'vertical') return e.fontSize
  const cjk = /[\u1100-\u11FF\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60]/
  const availW = Math.max(12, e.w - (e.wrap === false ? Math.max(56, e.w * 0.14) : 6))
  // Dấu tiếng Việt xếp tầng (ắ/ộ/ệ...) cần line-height tối thiểu, font gốc thiếu trên máy
  // sẽ fallback từng ký tự có dấu sang font khác rộng/cao hơn: chừa hệ số an toàn riêng.
  const hasViet = /[\u00C0-\u024F\u1EA0-\u1EF9]/.test(text)
  const lh = Math.max(e.lineHeight || 1.2, hasViet ? 1.18 : 0)
  let lines = 0, widthScale = 1
  for (const l of text.split('\n')) {
    if (!l) { lines += 1; continue }
    let mw = measureTextW(l, e.fontFamily, e.fontSize, !!e.bold || !!(e.runs || []).some(r => r.bold), !!e.italic)
    // Font CJK gốc (Meiryo/Yu Gothic) thường không có trên máy: canvas đo bằng font dự phòng
    // hẹp hơn lúc vẽ thật. Lấy max với ước lượng đơn vị CJK để không tràn khung (callout).
    let units = 0; for (const ch of l) units += cjk.test(ch) ? 1.04 : ch === ' ' ? 0.3 : /[A-Z\u00C0-\u024F\u1EA0-\u1EF9]/.test(ch) && ch === ch.toUpperCase() ? 0.68 : /[\u00C0-\u024F\u1EA0-\u1EF9]/.test(ch) ? 0.57 : 0.54
    mw = Math.max(mw, units * e.fontSize)
    mw += Math.max(0, (e.letterSpacing || 0)) * l.length
    if (hasViet) mw *= 1.07
    mw *= e.wrap === false ? 1.32 : 1.03
    if (mw <= availW) { lines += 1; continue }
    const ratio = mw / availW
    if (e.wrap === false || ratio <= 1.38) {
      // Dòng gốc trong PPTX gần vừa khung: co nhẹ cho vừa một dòng, không để trình duyệt
      // tự xuống dòng thêm rồi chồng lên phần tử dưới (slogan header, callout).
      widthScale = Math.min(widthScale, Math.max(e.wrap === false ? 0.45 : 0.72, availW / mw))
      lines += 1
    } else {
      // Văn bản dài thật sự phải xuống dòng: đếm dòng ước lượng, không co theo chiều ngang.
      lines += Math.max(1, Math.ceil(ratio - 0.08))
    }
  }
  const base = e.fontSize * widthScale
  const needH = lines * base * lh
  // Hộp PPTX thường chật chiều cao (spAutoFit/normAutofit đã tính trong file gốc):
  // chỉ co thêm khi tràn rõ rệt, tránh co hai lần làm tiêu đề nhỏ bất thường.
  if (needH <= e.h * 1.04) return Math.max(6, Math.floor(base))
  // Hộp thấp hơn một dòng chữ (nhãn Magic Design h14/font16): co đủ để không tràn chồng dòng dưới.
  return Math.max(6, Math.floor(base * Math.max(0.5, (e.h * 1.04) / needH)))
}
function textStyle(e: El) {
  return {
    fontSize: fs(fitFontSize(e)), fontFamily: `'${e.fontFamily}', 'Segoe UI', Arial, sans-serif`, color: e.color, whiteSpace: (e.wrap === false ? 'pre' : 'pre-wrap') as 'pre' | 'pre-wrap', wordBreak: 'break-word' as const, overflow: 'visible' as const, lineHeight: Math.max(e.lineHeight || 1.2, /[\u00C0-\u024F\u1EA0-\u1EF9]/.test(e.text || '') ? 1.18 : 0),
    fontWeight: e.bold ? '700' : '400', fontStyle: e.italic ? 'italic' : 'normal', letterSpacing: e.letterSpacing ? (e.letterSpacing / 9.6) + 'cqw' : undefined,
    textDecoration: [e.underline?'underline':'',e.strike?'line-through':''].filter(Boolean).join(' ')||'none', textAlign: e.align, background: e.highlight||'transparent', writingMode: e.dir==='vertical' ? 'vertical-rl' as const : 'horizontal-tb' as const,
  }
}
function runStyle(e: El, r: NonNullable<El['runs']>[number]) {
  const base = fitFontSize(e) || e.fontSize || 28
  return {
    color: r.color || undefined,
    fontSize: r.fontSize ? (r.fontSize / (e.fontSize || base)) + 'em' : undefined,
    fontWeight: r.bold === undefined ? undefined : r.bold ? '700' : '400',
    fontStyle: r.italic === undefined ? undefined : r.italic ? 'italic' : 'normal',
    textDecoration: r.underline ? 'underline' : undefined,
    fontFamily: r.fontFamily ? `'${r.fontFamily}', 'Segoe UI', Arial, sans-serif` : undefined,
  }
}
function chartKind(e: El): string { return CHART_KINDS.includes(e.shape) ? e.shape : 'bar' }
function setChartKind(k: string) { if (selected.value?.type === 'chart' && CHART_KINDS.includes(k)) { pushHistory(); selected.value.shape = k } }
function imgStyle(e: El) {
  const t = clampCropN(e.cropTop), r = clampCropN(e.cropRight), b = clampCropN(e.cropBottom), l = clampCropN(e.cropLeft)
  if (!e.stretchImg) return (t || r || b || l) ? { clipPath: `inset(${Math.max(0, t)}% ${Math.max(0, r)}% ${Math.max(0, b)}% ${Math.max(0, l)}%)` } : undefined
  const sxv = Math.max(0.05, 1 - (l + r) / 100), syv = Math.max(0.05, 1 - (t + b) / 100)
  // Crop PPTX: ảnh phóng 1/(phần còn lại), dịch đúng % crop của chính ảnh, clip đúng % crop.
  // Nhân thêm sxv/syv sẽ dịch/clip thiếu, ảnh tràn khỏi khung (logo footer lặp/cắt).
  return { width: (100 / sxv) + '%', height: (100 / syv) + '%', maxWidth: 'none', objectFit: 'fill' as const, transform: `translate(${-l}%, ${-t}%)`, clipPath: `inset(${Math.max(0, t)}% ${Math.max(0, r)}% ${Math.max(0, b)}% ${Math.max(0, l)}%)` }
}
function tableCellStyle(e: El, r: number, c: number) {
  return { background: e.cellFills?.[r]?.[c] || (r === 0 ? e.fill : '#fff'), color: e.cellColors?.[r]?.[c] || (r === 0 ? '#fff' : e.color), textAlign: (e.cellAligns?.[r]?.[c] || 'left') as 'left'|'center'|'right', fontWeight: e.cellBold?.[r]?.[c] || r === 0 ? '700' : '400' }
}
function tableColW(e: El, c: number) { const w = e.colWidths?.[c]; return w ? w + '%' : undefined }
function tableRowH(e: El, r: number) { const h = e.rowHeights?.[r]; return h ? { height: h + '%' } : undefined }
type CropField = 'cropTop' | 'cropRight' | 'cropBottom' | 'cropLeft'
function setCrop(field: CropField, ev: Event) {
  const e = selected.value; if (!e || (e.type !== 'image' && e.type !== 'shape')) return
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
function flash(msg: string) {
  notice.value = msg
  window.setTimeout(() => { if (notice.value === msg) notice.value = '' }, 5000)
}

// --- Lịch sử / lưu ---
function snapshot() { return JSON.stringify({ title: deckTitle.value, slides: slides.value, cur: cur.value, ratio: deckRatio.value, masters: masters.value, defaultLayoutId: defaultLayoutId.value, theme: currentTheme.value?.name || '' }) }
function pushHistory() {
  undoStack.value.push(snapshot())
  if (undoStack.value.length > 20) undoStack.value.shift(); void idbSet('undo', [...undoStack.value])
  redoStack.value = []
}
function restore(json: string) {
  const data = JSON.parse(json)
  const deck = normalize(data.slides)
  if (!deck) return
  deckTitle.value = data.title || deckTitle.value; if (data.ratio) deckRatio.value = data.ratio
  currentTheme.value = themes.find(t => t.name === data.theme) || currentTheme.value
  const nm = normalizeMasters(data); masters.value = nm.masters; defaultLayoutId.value = nm.defaultLayoutId
  deck.forEach(s => { if (!s.layoutId) s.layoutId = defaultLayoutId.value })
  slides.value = deck
  cur.value = Math.min(data.cur || 0, deck.length - 1)
  selId.value = ''
}
function undo() {
  const prev = undoStack.value.pop()
  if (!prev) return
  redoStack.value.push(snapshot()); restore(prev); flash('Đã hoàn tác.')
}
function redo() {
  const next = redoStack.value.pop()
  if (!next) return
  undoStack.value.push(snapshot()); restore(next); flash('Đã làm lại.')
}
async function save(manual = false) {
  const payload = { title: deckTitle.value, slides: slides.value, masters: masters.value, defaultLayoutId: defaultLayoutId.value, theme: currentTheme.value?.name || '', savedAt: Date.now() }
  const okIdb = await idbSet('deck-v2', payload)
  if (okIdb) {
    try { for (const k of ['office-slides-new-v2', 'office-deck-tabs', 'office-slides-undo', 'office-slides-versions']) localStorage.removeItem(k) } catch { /* bỏ qua */ }
  } else {
    try { localStorage.setItem('office-slides-new-v2', JSON.stringify(payload)) }
    catch { flash('Không lưu được: bộ nhớ trình duyệt đã đầy (ảnh quá lớn). Hãy xuất JSON để giữ bản sao.'); return }
  }
  try { localStorage.setItem('office-slides-new-title', deckTitle.value); localStorage.setItem('office-slides-ratio', deckRatio.value) } catch { /* bỏ qua */ }
  savedAt.value = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
  if (manual) flash('Đã lưu bài thuyết trình trên trình duyệt này.')
}
async function loadFromIdb() {
  const payload = await idbGet<any>('deck-v2')
  let legacySavedAt = 0
  try { legacySavedAt = Number(JSON.parse(localStorage.getItem('office-slides-new-v2') || 'null')?.savedAt) || 0 } catch { /* bỏ qua */ }
  if (payload?.slides && !editedSinceLoad && Number(payload.savedAt || 0) >= legacySavedAt) {
    const deck = normalize(payload.slides)
    if (deck) {
      slides.value = deck
      const m = normalizeMasters(payload); masters.value = m.masters; defaultLayoutId.value = m.defaultLayoutId
      if (payload.title) deckTitle.value = String(payload.title)
      cur.value = 0; selId.value = ''
    }
  } else if (!payload) {
    try {
      const legacy = JSON.parse(localStorage.getItem('office-slides-new-v2') || 'null')
      if (legacy?.slides) { await idbSet('deck-v2', { ...legacy, savedAt: Date.now() }); localStorage.removeItem('office-slides-new-v2') }
    } catch { /* bỏ qua */ }
  }
  const tabs = await idbGet<any[]>('deck-tabs')
  if (tabs?.length && !editedSinceLoad) deckTabs.value = tabs
  const undo = await idbGet<string[]>('undo')
  if (undo?.length) undoStack.value = undo.slice(-20)
  const vers = await idbGet<any[]>('versions')
  if (vers?.length) versions.value = vers
}
// Tự lưu 30 giây/lần (chỉ lưu khi có thay đổi) để khỏi lag khi vẽ/kéo.
let autoSaveDirty = false
let autoSaveTimer = 0
watch([slides, deckTitle, deckRatio, masters, defaultLayoutId], () => { autoSaveDirty = true; editedSinceLoad = true }, { deep: true })
function autoSaveTick() {
  if (!autoSaveDirty) return
  autoSaveDirty = false
  save()
  if (driveAuto.value) void driveSave(true)
}
function autoSaveNow() { if (autoSaveDirty) { autoSaveDirty = false; save() } }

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
  const th = currentTheme.value
  const s = mkSlide('Slide ' + (cur.value + 2), th?.bg ?? slide.value.bg, [
    titleEl('Tiêu đề mới', th?.text ?? (isDarkBg(slide.value.bg) ? '#ffffff' : '#091540')),
    bodyEl(['Ý chính thứ nhất', 'Ý chính thứ hai'], th?.text ?? (isDarkBg(slide.value.bg) ? '#e2e8f0' : '#334155')),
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
  if (!confirm('Xóa slide ' + (i + 1) + '?')) return; removeSlides([i], 'Đã xóa trang ' + (i + 1) + '.')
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
  enterPresent()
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
  dropSlideBefore.value = window.innerWidth <= 900 ? (ev.clientX - r.left) < r.width / 2 : (ev.clientY - r.top) < r.height / 2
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
  const texts = target.els.filter(e => e.type === 'text' && e.text.trim()).slice().sort((a, b) => b.fontSize - a.fontSize || a.y - b.y)
  const keep = target.els.filter(e => e.type !== 'text')
  const titleText = texts[0]?.text || target.title
  const bodyTexts = texts.slice(1).map(e => e.text)
  const bodyLines = bodyTexts.flatMap(t => t.split('\n')).filter(l => l.trim())
  if (kind === 'blank' && target.els.length && recordHistory && !confirm('Bố cục Trống sẽ xóa mọi phần tử trên slide này. Tiếp tục?')) return
  if (recordHistory) pushHistory()
  const dark = isDarkBg(target.bg)
  const main = dark ? '#ffffff' : '#091540', sub = dark ? '#e2e8f0' : '#334155'
  if (kind === 'blank') target.els = []
  else if (kind === 'title') target.els = [
    mkEl({ text: titleText, x: 64, y: 150, w: 832, h: 140, fontSize: 60, bold: true, color: main, align: 'center' }),
    mkEl({ text: bodyTexts.join('\n') || 'Dòng giới thiệu ngắn', x: 164, y: 320, w: 632, h: 60, fontSize: 26, color: sub, align: 'center' }),
    ...keep,
  ]
  else if (kind === 'bullets') target.els = [titleEl(titleText, main), bodyEl(bodyLines.length ? bodyLines : ['Ý chính 1', 'Ý chính 2', 'Ý chính 3'], sub), ...keep]
  else if (kind === 'two') {
    const half = Math.ceil(bodyLines.length / 2)
    const left = bodyLines.slice(0, half), right = bodyLines.slice(half)
    target.els = [
      titleEl(titleText, main),
      mkEl({ text: left.length ? left.join('\n') : 'Cột trái\n• Ý A\n• Ý B', x: 64, y: 190, w: 400, h: 260, fontSize: 27, color: sub }),
      mkEl({ text: right.length ? right.join('\n') : 'Cột phải\n• Ý C\n• Ý D', x: 496, y: 190, w: 400, h: 260, fontSize: 27, color: sub }),
      ...keep,
    ]
  }
  else if (kind === 'quote') target.els = [
    mkEl({ text: titleText.startsWith('“') ? titleText : '“' + titleText + '”', x: 104, y: 170, w: 752, h: 160, fontSize: 46, bold: true, italic: true, color: main, align: 'center' }),
    mkEl({ text: bodyTexts.join('\n') || '— Nguồn trích dẫn', x: 304, y: 360, w: 352, h: 50, fontSize: 22, color: sub, align: 'center' }),
    ...keep,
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
  currentTheme.value = t
  globalBg.value = t.bg; globalText.value = t.text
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
function findFreeSpot(w: number, h: number, preferY = 210) {
  const els = slide.value.els
  const overlaps = (x: number, y: number) => els.some(e => x < e.x + e.w && x + w > e.x && y < e.y + e.h && y + h > e.y)
  for (let y = Math.max(40, preferY); y + h <= H - 24; y += 24) if (!overlaps(90, y)) return { x: 90, y }
  for (let y = 40; y + h <= H - 24; y += 24) if (!overlaps(90, y)) return { x: 90, y }
  const off = (els.length % 5) * 28
  return { x: Math.min(90 + off, W - w - 24), y: Math.min(preferY + off, H - h - 24) }
}
function addEl(e: El) { pushHistory(); slide.value.els.push(e); selId.value = e.id; showPanel.value = true; panelTab.value = 'style' }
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
  const spot = findFreeSpot(760, isTitle ? 100 : 70, isTitle ? 70 : 210)
  addEl(mkEl({
    text: isTitle ? 'Tiêu đề mới' : 'Chữ mới — bấm đúp để sửa',
    x: spot.x, y: spot.y, w: 760, h: isTitle ? 100 : 70,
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
  reader.onload = () => addEl(mkEl({ type: 'image', src: String(reader.result), x: 320, y: 160, w: 320, h: 227 }))
  reader.readAsDataURL(file)
  ;(ev.target as HTMLInputElement).value = ''
}
function addImageUrl() { urlInput.value = ''; dialog.value = 'imageUrl' }
function submitImageUrl() {
  const url = urlInput.value.trim()
  if (/^https?:\/\//.test(url)) { dialog.value = ''; addEl(mkEl({ type: 'image', src: url, x: 320, y: 160, w: 320, h: 227 })) }
  else flash('Link ảnh chưa đúng, cần bắt đầu bằng https://')
}
function addTable() {
  addEl(mkEl({
    type: 'table', x: 180, y: 180, w: 560, h: 220, fontSize: 24, color: '#1a1b23', fill: '#0037b0',
    rows: [['Hạng mục', 'Quý trước', 'Quý này'], ['Doanh thu', '100', '128'], ['Chi phí', '70', '76'], ['Lợi nhuận', '30', '52']],
  }))
}
function addChart() {
  addEl(mkEl({
    type: 'chart', shape: 'bar', text: 'Doanh thu theo quý', x: 220, y: 170, w: 520, h: 300, color: '#1a1b23', fill: '#0037b0',
    data: [{ label: 'Q1', value: 40 }, { label: 'Q2', value: 65 }, { label: 'Q3', value: 55 }, { label: 'Q4', value: 90 }],
  }))
}

const textDefaults = ref({ fontFamily:'Segoe UI', fontSize:16, bold:false, italic:false, underline:false, strike:false, color:'#1a1b23', highlight:'', align:'left' as El['align'], dir:'horizontal' as const, list:'none' as const })
const fmtTarget = computed(() => {
  const cur = selected.value || slide.value.els.find(e => e.id === editingId.value) || null
  return cur && ['text','shape','table','chart'].includes(cur.type) ? cur : null
})
function cleanFontName(v?: string): string {
  const first = String(v || '').split(',')[0].replace(/["']/g, '').trim()
  if (!first || first.startsWith('+')) return 'Segoe UI'
  return first
}
function toHexColor(v?: string, fallback = '#1a1b23'): string {
  const c = String(v || '').trim().toLowerCase()
  if (/^#[0-9a-f]{6}$/.test(c)) return c
  if (/^#[0-9a-f]{3}$/.test(c)) return '#' + c.slice(1).split('').map(x => x + x).join('')
  const m = c.match(/rgba?\(\s*(\d+)\D+(\d+)\D+(\d+)/)
  if (m) return '#' + [m[1], m[2], m[3]].map(x => Math.min(255, Number(x)).toString(16).padStart(2, '0')).join('')
  const named: Record<string,string> = { black:'#000000', white:'#ffffff', red:'#ff0000', blue:'#0000ff', green:'#008000', gray:'#808080', grey:'#808080' }
  return named[c] || fallback
}
// Giá trị hiển thị trên thanh Chèn chữ: luôn có font/size/màu, không để ô trống
const fmtView = computed(() => {
  const e = fmtTarget.value
  const d = textDefaults.value
  return {
    fontFamily: cleanFontName(e?.fontFamily || d.fontFamily),
    fontSize: Math.round(Number(e?.fontSize || d.fontSize) || 16),
    bold: e ? !!e.bold : d.bold, italic: e ? !!e.italic : d.italic,
    underline: e ? !!e.underline : d.underline, strike: e ? !!e.strike : d.strike,
    color: e?.color || d.color, highlight: e?.highlight || d.highlight,
    align: e?.align || d.align, dir: e?.dir || d.dir, list: e?.list || d.list,
  }
})
const ribbonFonts = computed(() => fonts.includes(fmtView.value.fontFamily) ? fonts : [fmtView.value.fontFamily, ...fonts])
const panelFonts = computed(() => selected.value && !fonts.includes(cleanFontName(selected.value.fontFamily)) ? [cleanFontName(selected.value.fontFamily), ...fonts] : fonts)
const ribbonSizes = computed(() => {
  const base = [8,9,10,11,12,13,14,15,16,18,20,22,24,28,32,36,40,48,60,72]
  return base.includes(fmtView.value.fontSize) ? base : [...base, fmtView.value.fontSize].sort((a,b)=>a-b)
})
const fmtColor = computed(() => toHexColor(fmtView.value.color))
const fmtHighlight = computed(() => toHexColor(fmtView.value.highlight, '#fff59d'))
// Chọn hộp chữ là đồng bộ ngay font/size/màu/đậm/nghiêng lên thanh Chèn chữ
watch(fmtTarget, e => { if (e) { e.fontFamily = cleanFontName(e.fontFamily); syncDefaults(e) } })
function ensureTextTarget(): El { if (fmtTarget.value) return fmtTarget.value; const spot = findFreeSpot(700, 70, 210); const e = mkEl({ text:'Chữ mới — bấm đúp để sửa', x:spot.x, y:spot.y, w:700, h:70, ...textDefaults.value, color: contrastTextColor(textDefaults.value.color) }); addEl(e); return e }
function syncDefaults(e:El){ Object.assign(textDefaults.value,{fontFamily:cleanFontName(e.fontFamily),fontSize:e.fontSize,bold:e.bold,italic:e.italic,underline:e.underline,strike:!!e.strike,color:e.color,highlight:e.highlight||'',align:e.align,dir:e.dir||'horizontal',list:e.list||'none'}) }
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
function insertFormattedText(){ openMenu.value=''; const spot=findFreeSpot(700,70,210); addEl(mkEl({ text:'Chữ mới — bấm đúp để sửa', x:spot.x, y:spot.y, w:700, h:70, ...textDefaults.value, color: contrastTextColor(textDefaults.value.color) })) }
function insertAiPath(path: string, msg: string) {
  const parts = pathToParts(path).filter(pts => pts.length > 2)
  if (!parts.length) { flash('Hình AI chưa vẽ được, thử tên khác.'); return }
  pushHistory()
  const e = parts.length > 1
    ? mkEl({ type:'shape', shape:'merged', x:380, y:170, w:200, h:200, fill:'#38bdf8', parts: parts.map(pts => mkEl({ type:'shape', shape:'custom', x:0, y:0, w:1, h:1, fill:'#38bdf8', pts })) })
    : mkEl({ type:'shape', shape:'custom', x:380, y:170, w:200, h:200, fill:'#38bdf8', pts: parts[0] })
  slide.value.els.push(e); selId.value = e.id; flash(msg)
}
async function aiShape(){
  openMenu.value=''
  const t=(aiShapeText.value||'').trim()
  if(!t){ flash('Gõ tên hình vào ô AI shape rồi Enter.'); return }
  const known=resolveAiShape(localStorage,t)
  if(known){ insertAiPath(known.path, known.kind==='learned' ? 'Đã dùng hình đã học: '+t : 'Đã tạo AI shape: '+t); return }
  const norm=(x:string)=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d')
  const q=norm(t); let kind=''
  for(const g of shapeGroups) for(const sh of g.items) if(q===norm(sh.label)) kind=sh.k
  if(!kind){ const map:[string,string][]=[['vuong','rect'],['tron','circle'],['sao','star5'],['tim','heart'],['mui ten','arrow'],['tam giac','triangle'],['thoi','diamond'],['luc giac','hexagon'],['ngu giac','pentagon'],['bau duc','ellipse'],['mat cuoi','smiley'],['mat troi','sun'],['dam may','cloud'],['set','lightning'],['mat trang','moon'],['talk','callout'],['chat','callout'],['thoai','callout'],['hop thoai','callout'],['bong bong','calloutOval'],['speech','callout'],['gear','gear6'],['funnel','funnel'],['flowchart','flowProcess'],['decision','flowDecision'],['document','flowDocument'],['brace','braceLeft'],['bracket','bracketLeft']]; kind=map.find(([k])=>q===k||q==='hinh '+k)?.[1]||'' }
  if(kind){ pushHistory(); const e=mkEl({type:'shape',shape:kind,x:380,y:170,w:200,h:200,fill:'#38bdf8'}); slide.value.els.push(e); selId.value=e.id; flash('Đã tạo AI shape: '+t); return }
  flash('AI đang học hình: '+t+'…')
  let path: string|null=null
  try{ path=sanitizeSvgPath(await askAiText(buildSvgPrompt(t),{timeoutMs:45000})) }catch{}
  if(path){ saveLearnedShape(localStorage,t,path,'ai'); insertAiPath(path,'Đã học hình mới: '+t+', lần sau gõ lại là có.'); return }
  const fb=fallbackPath(t); saveLearnedShape(localStorage,t,fb,'fallback')
  insertAiPath(fb,'AI chưa vẽ được đúng dáng, đã học hình tạm riêng cho: '+t+', lần sau gõ lại là có.')
}
function addShapeKind(k: string) { shapeKind.value = k; openMenu.value=''; drawKind.value = k; flash('Kéo chuột trên slide để vẽ hình lớn/nhỏ tùy ý (giữ Shift: hình vuông, Esc: hủy).') }
function startFreeDraw() { openMenu.value=''; drawKind.value = 'freehand'; flash('Giữ chuột và vẽ tự do trên slide (Esc: hủy).') }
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
  }
  const preset = { ...(presets[kind] || presets.body) }; const spot = findFreeSpot(Number(preset.w || 700), Number(preset.h || 70), Number(preset.y || 210)); preset.x = spot.x; preset.y = spot.y; addEl(mkEl(preset))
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
function distribute(dir:'h'|'v'){const els=slide.value.els.filter(e=>selIds.value.includes(e.id)&&!e.locked);if(els.length<3){flash('Chọn ít nhất 3 phần tử (Shift+bấm) để phân bố đều.');return}pushHistory();els.sort((a,b)=>dir==='h'?a.x-b.x:a.y-b.y);const first=els[0],last=els[els.length-1];const span=dir==='h'?(last.x+last.w-first.x):(last.y+last.h-first.y);const total=els.reduce((t,e)=>t+(dir==='h'?e.w:e.h),0);const gap=(span-total)/(els.length-1);let pos=dir==='h'?first.x:first.y;els.forEach(e=>{if(dir==='h'){e.x=pos;pos+=e.w+gap}else{e.y=pos;pos+=e.h+gap}});flash('Đã phân bố đều '+els.length+' phần tử.')}
function addQr(){const u='https://khoahuynhanh.github.io/office-tieng-viet/';addEl(mkEl({type:'image',src:'https://api.qrserver.com/v1/create-qr-code/?size=240x240&data='+encodeURIComponent(u),x:380,y:150,w:200,h:200}))}
async function shareDeck(){try{if(navigator.share)await navigator.share({title:deckTitle.value,url:location.href});else{await navigator.clipboard.writeText(location.href);flash('Đã chép link chia sẻ.')}}catch{}}
function formulaHtml(f:string){let h=f;for(let i=0;i<5;i++){h=h.replace(/&/g,'&amp;').replace(/</g,'&lt;');h=h.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g,'<span style="display:inline-block;text-align:center;vertical-align:middle"><span style="display:block;border-bottom:2px solid currentColor;padding:0 6px">$1</span><span style="display:block;padding:0 6px">$2</span></span>');h=h.replace(/\\sqrt\{([^{}]+)\}/g,'√<span style="border-top:2px solid currentColor;padding:0 4px">$1</span>');h=h.replace(/\^\{([^{}]+)\}/g,'<sup>$1</sup>').replace(/_\{([^{}]+)\}/g,'<sub>$1</sub>');h=h.replace(/\\(alpha|beta|gamma|delta|pi|theta|lambda|mu|sigma|phi|omega|infty|sum|int)/g,(m,g)=>({alpha:'α',beta:'β',gamma:'γ',delta:'δ',pi:'π',theta:'θ',lambda:'λ',mu:'μ',sigma:'σ',phi:'φ',omega:'ω',infty:'∞',sum:'∑',int:'∫'} as any)[g]||m)}return h}
function aiImage(){const q=prompt('Mô tả ảnh AI','phố đi bộ Nguyễn Huệ nắng sáng');if(!q)return;addEl(mkEl({type:'image',src:'https://image.pollinations.ai/prompt/'+encodeURIComponent(q)+'?width=1024&height=576&nologo=true',x:180,y:90,w:600,h:338}))}
function removeBgColorKey(e: El){
  const img=new Image();img.crossOrigin='anonymous';
  img.onload=()=>{const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const x=c.getContext('2d')!;x.drawImage(img,0,0);const d=x.getImageData(0,0,c.width,c.height);const r=d.data[0],g=d.data[1],b=d.data[2];for(let i=0;i<d.data.length;i+=4){if(Math.abs(d.data[i]-r)+Math.abs(d.data[i+1]-g)+Math.abs(d.data[i+2]-b)<90)d.data[i+3]=0}x.putImageData(d,0,0);pushHistory();e.src=c.toDataURL('image/png');flash('Đã xóa nền ảnh (chế độ màu nền).')};
  img.onerror=()=>flash('Không xóa được nền ảnh này.');img.src=e.src
}
function whiteFloodClean(dataUrl: string): Promise<string> {
  return new Promise(res => {
    const img = new Image()
    img.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight
        const x = c.getContext('2d'); if (!x) return res(dataUrl)
        x.drawImage(img, 0, 0)
        const d = x.getImageData(0, 0, c.width, c.height), px = d.data, Wd = c.width, Ht = c.height
        const isWhite = (i: number) => px[i + 3] > 200 && px[i] > 238 && px[i + 1] > 238 && px[i + 2] > 238
        const corners = [0, (Wd - 1) * 4, (Ht - 1) * Wd * 4, ((Ht - 1) * Wd + Wd - 1) * 4]
        if (!corners.some(isWhite)) return res(dataUrl)
        const seen = new Uint8Array(Wd * Ht), stack: number[] = []
        const push = (p: number) => { if (!seen[p] && isWhite(p * 4)) { seen[p] = 1; stack.push(p) } }
        for (let i = 0; i < Wd; i++) { push(i); push((Ht - 1) * Wd + i) }
        for (let j = 0; j < Ht; j++) { push(j * Wd); push(j * Wd + Wd - 1) }
        while (stack.length) {
          const p = stack.pop()!, pxX = p % Wd, pxY = (p / Wd) | 0
          px[p * 4 + 3] = 0
          if (pxX > 0) push(p - 1); if (pxX < Wd - 1) push(p + 1); if (pxY > 0) push(p - Wd); if (pxY < Ht - 1) push(p + Wd)
        }
        x.putImageData(d, 0, 0)
        res(c.toDataURL('image/png'))
      } catch { res(dataUrl) }
    }
    img.onerror = () => res(dataUrl)
    img.src = dataUrl
  })
}
async function removeBg(){
  const sel = selected.value
  let targets = selIds.value.map(id => slide.value.els.find(x => x.id === id)).filter(Boolean) as El[]
  if (!targets.length && sel) targets = [sel]
  targets = targets.filter(t => t.type === 'image' || (t.type === 'shape' && t.fillSrc))
  if (!targets.length && sel?.groupId) targets = slide.value.els.filter(t => t.groupId === sel.groupId && (t.type === 'image' || (t.type === 'shape' && t.fillSrc)))
  if (!targets.length) { flash('Chọn một ảnh trước để xóa nền.'); return }
  flash('Đang xóa nền…')
  try{
    pushHistory()
    for (const e of targets) {
      const srcOf = e.type === 'image' ? e.src : String(e.fillSrc)
      // Ảnh nền trắng (hình trang trí): tẩy trắng theo vùng nối từ mép giữ được màu nhạt tốt hơn AI.
      const flooded = await whiteFloodClean(srcOf)
      if (flooded !== srcOf) {
        if (e.type === 'image') { e.src = flooded; e.stretchImg = true } else { e.fillSrc = flooded; e.fillZoom = 100; e.fillZoomY = 100; e.fillX = 50; e.fillY = 50 }
        continue
      }
      const { removeBackground } = await import('@imgly/background-removal')
      const blob = await (await fetch(srcOf)).blob()
      const out = await removeBackground(blob, {
        model: 'isnet_fp16',
        output: { format: 'image/png', quality: 0.9 },
        progress: (key: string, current: number, total: number) => { if (total > 0) flash(`Đang tải model AI xóa nền… ${Math.round(current / total * 100)}%`) },
      })
      let url = await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(out) })
      url = await whiteFloodClean(url)
      if (e.type === 'image') { e.src = url; e.stretchImg = true } else { e.fillSrc = url; e.fillZoom = 100; e.fillZoomY = 100; e.fillX = 50; e.fillY = 50 }
    }
    flash('Đã xóa nền ảnh bằng AI.')
  }catch{
    flash('AI xóa nền không chạy được, chuyển sang xóa nền theo màu…')
    const t0 = targets[0]
    if (t0?.type === 'image') removeBgColorKey(t0); else flash('Không xóa được nền ảnh này.')
  }
}
function addFormula(f: string) { openMenu.value=''; addEl(mkEl({ shape:'formula', text:f, x:280, y:240, w:400, h:80, fontSize:40, italic:true, align:'center', color:'#1a1b23' })) }
function addSymbol(ch: string) { openMenu.value=''; addEl(mkEl({ text:ch, x:430, y:220, w:100, h:100, fontSize:64, align:'center', color:'#4182e0' })) }
// Sửa chữ trực tiếp trên slide (contenteditable), không dùng hộp thoại trình duyệt.
let inlineCancelled = false
async function editElement(e: El, ev?: MouseEvent) {
  selId.value = e.id
  if (e.locked) { flash('Phần tử đang khóa — mở khóa ở cột phải hoặc chuột phải.'); return }
  if (e.type === 'shape') { if (!canEditNodes(e)) { flash('Hình này không chỉnh node được.'); return } editingId.value = e.id; const pts=ensurePts(e); pts.forEach((pt,i)=>{const a=pts[(i-1+pts.length)%pts.length],b=pts[(i+1)%pts.length]; if(pt.cx1==null||(pt.cx1===pt.x&&pt.cy1===pt.y)){pt.cx1=Math.round(pt.x+(a.x-pt.x)*0.18);pt.cy1=Math.round(pt.y+(a.y-pt.y)*0.18)} if(pt.cx2==null||(pt.cx2===pt.x&&pt.cy2===pt.y)){pt.cx2=Math.round(pt.x+(b.x-pt.x)*0.18);pt.cy2=Math.round(pt.y+(b.y-pt.y)*0.18)}}); flash('Kéo node tím chỉnh hình · Alt+kéo node: tay cầm cong · Bấm cạnh: thêm node · Kéo thân: di chuyển.'); return }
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
function cleanInlineText(t: string) { return t.replace(/\u00a0/g, ' ').replace(/\\n/g, '\n').replace(/\r\n/g, '\n').replace(/\n+$/, '') }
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
    ev.preventDefault(); inlineCancelled = false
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
  const groupMap = new Map<string,string>(); const copies = targets.map(t => { const c: El = JSON.parse(JSON.stringify(t)); c.id = uid(); c.x += 28; c.y += 28; c.locked = false; if (c.groupId) { const gid = c.groupId; if (!groupMap.has(gid)) groupMap.set(gid, uid()); c.groupId = targets.filter(x => x.groupId === gid).length > 1 ? (groupMap.get(gid) ?? '') : '' } return c })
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
  const targets = selectedEls.value.length ? selectedEls.value : [selected.value]
  pushHistory()
  const lock = targets.some(e => !e.locked)
  targets.forEach(e => { e.locked = lock })
  flash(lock ? 'Đã khóa ' + (targets.length > 1 ? 'nhóm ' + targets.length + ' phần tử' : 'phần tử') + ': không kéo, đổi cỡ, xoay hay xóa được.' : 'Đã mở khóa ' + (targets.length > 1 ? 'nhóm.' : 'phần tử.'))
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
  copy.id = uid(); copy.x += 28; copy.y += 28; copy.locked = false; copy.groupId = ''
  slide.value.els.push(copy); selIds.value = [copy.id]; selId.value = copy.id
}
function alignElement(mode: 'left' | 'centerH' | 'right' | 'top' | 'middle' | 'bottom') {
  const e = selected.value
  if (!e) return
  if (e.locked) { flash('Phần tử đang khóa, không căn hàng được.'); return }
  pushHistory()
  if (mode === 'left') e.x = 0
  else if (mode === 'centerH') e.x = Math.round((W - e.w) / 2)
  else if (mode === 'right') e.x = W - e.w
  else if (mode === 'top') e.y = 0
  else if (mode === 'middle') e.y = Math.round((H - e.h) / 2)
  else e.y = H - e.h
}
function openCtx(ev: MouseEvent, e: El | null) {
  if (e) { if (!selIds.value.includes(e.id)) selectElement(e); else selId.value = e.id; thumbFocus.value = false }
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
  selected.value.rows = text.split('\n').filter(l => l.trim()).map(l => l.split('|').map(c => c.trim()))
}
function setChartText(text: string) {
  if (!selected.value) return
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
function pointerTrack(ev: PointerEvent, onMove: (dx: number, dy: number) => void, onEnd?: () => void) {
  const sx = ev.clientX, sy = ev.clientY, k = scaleFactor()
  // Gộp nhiều pointermove thành 1 lần cập nhật/khung hình: kéo mượt, ít render thừa
  let raf = 0, last: [number, number] | null = null
  const flush = () => { raf = 0; if (last) { onMove(last[0], last[1]); last = null } }
  const move = (e: PointerEvent) => {
    last = [(e.clientX - sx) * k, (e.clientY - sy) * k]
    if (!raf) raf = requestAnimationFrame(flush)
  }
  const up = () => {
    removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up)
    if (raf) cancelAnimationFrame(raf)
    flush()
    onEnd?.()
  }
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up)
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
    if (ev.target === canvasRef.value && ev.button === 0) { selId.value = ''; selIds.value = []; allSel.value = false; thumbFocus.value = false; const ed = slide.value.els.find(x => x.id === editingId.value); if (ed?.type === 'shape') editingId.value = ''
      const p0 = canvasPoint(ev); const move = (e2: PointerEvent) => { const p = canvasPoint(e2); const x1=Math.min(p0.x,p.x),x2=Math.max(p0.x,p.x),y1=Math.min(p0.y,p.y),y2=Math.max(p0.y,p.y); selIds.value = slide.value.els.filter(el=>el.x<x2&&el.x+el.w>x1&&el.y<y2&&el.y+el.h>y1).map(el=>el.id); selId.value = selIds.value[selIds.value.length-1]||'' }
      const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); if (selIds.value.length) flash('Đã chọn '+selIds.value.length+' phần tử bằng khung kéo.') }
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up) }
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
    if (tooSmall && kind !== 'freehand') {
      e.w = kind === 'line' ? 260 : 220; e.h = kind === 'line' ? e.h : 140
      e.x = Math.max(0, Math.min(1060, e.x)); e.y = Math.max(0, Math.min(580, e.y))
      flash('Đã thêm hình, kéo node để đổi cỡ.')
    } else if (tooSmall) {
      slide.value.els = slide.value.els.filter(x => x.id !== e.id)
      selId.value = ''; undoStack.value.pop()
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
    if (e.pts?.length) {
      // Shape đã chỉnh node: vẽ đúng hình đã chỉnh (cong làm phẳng thành đoạn thẳng), không vẽ lại hình gốc.
      const flat = flattenShapePts(e.pts, 12)
      g.beginPath(); flat.forEach((p, i) => i ? g.lineTo(p.x / 100 * cw, p.y / 100 * ch) : g.moveTo(p.x / 100 * cw, p.y / 100 * ch)); g.closePath(); g.fill()
    } else if (['circle','ellipse','oval','smiley'].includes(e.shape)) { g.beginPath(); g.ellipse(cw/2, ch/2, cw/2, ch/2, 0, 0, Math.PI*2); g.fill() }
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
  drawKind.value = ''
  thumbFocus.value = false
  ctx.value = null
  allSel.value = false
  if (ev.shiftKey && ev.button === 0 && editingId.value !== e.id) {
    // Shift+click: thêm/bỏ đối tượng (hoặc cả nhóm) khỏi vùng chọn, không kéo
    const ids = groupMemberIds(e)
    if (ids.every(id => selIds.value.includes(id))) {
      selIds.value = selIds.value.filter(id => !ids.includes(id))
      selId.value = selIds.value[selIds.value.length - 1] || ''
    } else {
      selIds.value = [...new Set([...selIds.value, ...ids])]
      selId.value = e.id
    }
    return
  }
  if (!selIds.value.includes(e.id)) selIds.value = groupMemberIds(e)
  selId.value = e.id
  if (e.locked || ev.button === 2) return
  // Thoát chế độ chỉnh node của shape khác khi bấm sang shape này (chữ/bảng/chart tự commit qua blur nên không đụng).
  if (editingId.value && editingId.value !== e.id) {
    const ed = slide.value.els.find(x => x.id === editingId.value)
    if (ed?.type === 'shape') editingId.value = ''
  }
  // Ở chế độ chỉnh node: kéo thân shape vẫn di chuyển (không thoát chế độ chỉnh);
  // bấm (không kéo) gần một cạnh thì chêm node mới ngay tại đó.
  const editingShape = e.type === 'shape' && editingId.value === e.id
  const clickPt = editingShape ? canvasPoint(ev) : null
  const group = slide.value.els.filter(x => selIds.value.includes(x.id) && !x.locked)
  const origins = group.map(x => ({ el: x, ox: x.x, oy: x.y }))
  let moved = false
  pointerTrack(ev, (dx, dy) => {
    if (!moved && Math.abs(dx) + Math.abs(dy) > 3) { pushHistory(); moved = true }
    for (const o of origins) {
      o.el.x = Math.round(Math.max(-o.el.w + 40, Math.min(W - 40, o.ox + dx)))
      o.el.y = Math.round(Math.max(0, Math.min(H - 24, o.oy + dy)))
    }
  }, () => { if (!moved && editingShape && clickPt) addPtOnEdge(e, clickPt.x, clickPt.y) })
}
function ensurePts(e: El) { if (e.shape==='merged'&&e.parts?.length) { if(e.pts?.length) return e.pts; e.pts=e.parts.flatMap(part=>{ if(!part.pts?.length){const c=clipPts(part.shape);part.pts=c.length?c:[{x:0,y:0},{x:100,y:0},{x:100,y:100},{x:0,y:100}]} return part.pts.map(pt=>({x:part.x*100+pt.x*part.w,y:part.y*100+pt.y*part.h})) }); return e.pts } if (!e.pts?.length) { const c = clipPts(e.shape); e.pts = c.length ? c : [{x:0,y:0},{x:100,y:0},{x:100,y:100},{x:0,y:100}] } return e.pts }
function addPt(e: El) { pushHistory(); const pts = ensurePts(e); const a = pts[pts.length-1], b = pts[0]; pts.push({x:Math.round((a.x+b.x)/2),y:Math.round((a.y+b.y)/2)}); flash('Đã thêm node, kéo node để chỉnh hình.') }
// Chuẩn hóa lại khung shape cho chứa hết các điểm + tay cầm: node kéo ra ngoài khung thì khung nở theo (đổi e.x/e.y/e.w/e.h, co pts về 0..100).
function normalizePtsFrame(e: El) {
  const pts = e.pts
  if (!pts?.length) return
  let minX = 0, maxX = 100, minY = 0, maxY = 100
  const consider = (x: number, y: number) => { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y }
  for (const p of pts) {
    consider(p.x, p.y)
    if (p.cx1 != null && p.cy1 != null) consider(p.cx1, p.cy1)
    if (p.cx2 != null && p.cy2 != null) consider(p.cx2, p.cy2)
  }
  if (minX === 0 && maxX === 100 && minY === 0 && maxY === 100) return
  const wSpan = maxX - minX, hSpan = maxY - minY
  if (wSpan <= 0 || hSpan <= 0) return
  const ox = e.x, oy = e.y, ow = e.w, oh = e.h
  e.x = Math.round(ox + ow * minX / 100)
  e.y = Math.round(oy + oh * minY / 100)
  e.w = Math.max(8, Math.round(ow * wSpan / 100))
  e.h = Math.max(8, Math.round(oh * hSpan / 100))
  const sx = 100 / wSpan, sy = 100 / hSpan
  const rs = (v: number, m: number, s: number) => Math.round((v - m) * s)
  for (const p of pts) {
    p.x = rs(p.x, minX, sx); p.y = rs(p.y, minY, sy)
    if (p.cx1 != null) p.cx1 = rs(p.cx1, minX, sx)
    if (p.cy1 != null) p.cy1 = rs(p.cy1, minY, sy)
    if (p.cx2 != null) p.cx2 = rs(p.cx2, minX, sx)
    if (p.cy2 != null) p.cy2 = rs(p.cy2, minY, sy)
  }
}
function startPt(ev: PointerEvent, e: El, i: number) {
  selPt.value = i
  if (e.locked) return
  const pts = ensurePts(e); const start = { ...pts[i] }; const syncMerged=()=>{ if(e.shape!=='merged'||!e.parts) return; let k=0; for(const part of e.parts){ for(const pt of part.pts||[]){ const q=pts[k++]; if(q){pt.x=(q.x-part.x*100)/Math.max(.01,part.w); pt.y=(q.y-part.y*100)/Math.max(.01,part.h)} } } }
  const h1 = start.cx1 != null && start.cy1 != null ? { x: start.cx1, y: start.cy1 } : null
  const h2 = start.cx2 != null && start.cy2 != null ? { x: start.cx2, y: start.cy2 } : null
  const alt = ev.altKey
  let moved = false
  pointerTrack(ev, (dx, dy) => {
    if (!moved && Math.abs(dx) + Math.abs(dy) > 2) { pushHistory(); moved = true }
    const px = dx / Math.max(1, e.w) * 100, py = dy / Math.max(1, e.h) * 100
    if (alt && !h1 && !h2) {
      // Giữ Alt rồi kéo node: node đứng yên, tạo cặp tay cầm đối xứng quanh node (kiểu Illustrator).
      pts[i].cx2 = Math.round(start.x + px); pts[i].cy2 = Math.round(start.y + py)
      pts[i].cx1 = Math.round(start.x - px); pts[i].cy1 = Math.round(start.y - py)
      return
    }
    // Node kéo thoải mái ra ngoài khung (không kẹp); thả chuột mới chuẩn hóa khung cho chứa hết.
    pts[i] = { ...pts[i], x: Math.round(start.x + px), y: Math.round(start.y + py) }
    if (h1) { pts[i].cx1 = Math.round(h1.x + px); pts[i].cy1 = Math.round(h1.y + py) }
    if (h2) { pts[i].cx2 = Math.round(h2.x + px); pts[i].cy2 = Math.round(h2.y + py) } syncMerged()
  }, () => { if (moved && e.shape!=='merged') normalizePtsFrame(e) })
}
// Kéo 1 tay cầm cong của node (1 = vào, 2 = ra).
function startHandle(ev: PointerEvent, e: El, i: number, which: 1 | 2) {
  if (e.locked) return
  const pts = ensurePts(e); const pt = pts[i]
  const start = which === 1 ? { x: pt.cx1 ?? pt.x, y: pt.cy1 ?? pt.y } : { x: pt.cx2 ?? pt.x, y: pt.cy2 ?? pt.y }
  let moved = false
  pointerTrack(ev, (dx, dy) => {
    if (!moved && Math.abs(dx) + Math.abs(dy) > 2) { pushHistory(); moved = true }
    const nx = Math.round(start.x + dx / Math.max(1, e.w) * 100)
    const ny = Math.round(start.y + dy / Math.max(1, e.h) * 100)
    if (which === 1) { pt.cx1 = nx; pt.cy1 = ny } else { pt.cx2 = nx; pt.cy2 = ny }
  }, () => { if (moved) normalizePtsFrame(e) })
}
// Bấm (không kéo) gần một cạnh của shape đang chỉnh: chêm node mới ngay tại điểm bấm trên cạnh gần nhất.
function addPtOnEdge(e: El, sx: number, sy: number) {
  if (e.type !== 'shape' || e.locked) return
  const pts = ensurePts(e)
  // Vị trí bấm theo % khung (chưa tính xoay — cùng cách tính như startPt).
  const px = (sx - e.x) / Math.max(1, e.w) * 100
  const py = (sy - e.y) / Math.max(1, e.h) * 100
  const qx = px / 100 * e.w, qy = py / 100 * e.h
  let best = -1, bestD = 12, bestT = 0
  const n = pts.length
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n]
    const ax = a.x / 100 * e.w, ay = a.y / 100 * e.h, bx = b.x / 100 * e.w, by = b.y / 100 * e.h
    const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy
    let t = len2 ? ((qx - ax) * dx + (qy - ay) * dy) / len2 : 0
    t = Math.max(0, Math.min(1, t))
    const d = Math.hypot(qx - (ax + t * dx), qy - (ay + t * dy))
    if (d < bestD) { bestD = d; best = i; bestT = t }
  }
  if (best < 0) return
  pushHistory()
  const a = pts[best], b = pts[(best + 1) % n]
  const c2x = a.cx2 ?? a.x, c2y = a.cy2 ?? a.y, c1x = b.cx1 ?? b.x, c1y = b.cy1 ?? b.y
  const curved = (c2x !== a.x || c2y !== a.y) || (c1x !== b.x || c1y !== b.y)
  if (!curved) {
    pts.splice(best + 1, 0, { x: Math.round(a.x + (b.x - a.x) * bestT), y: Math.round(a.y + (b.y - a.y) * bestT) })
  } else {
    // Đoạn cong: chia cubic tại t (de Casteljau) để đường cong không đổi hình.
    const t = bestT, mt = 1 - t
    const lp = (p: number, q: number) => p * mt + q * t
    const l1 = { x: lp(a.x, c2x), y: lp(a.y, c2y) }
    const l2 = { x: lp(c2x, c1x), y: lp(c2y, c1y) }
    const l3 = { x: lp(c1x, b.x), y: lp(c1y, b.y) }
    const m1 = { x: lp(l1.x, l2.x), y: lp(l1.y, l2.y) }
    const m2 = { x: lp(l2.x, l3.x), y: lp(l2.y, l3.y) }
    const m = { x: lp(m1.x, m2.x), y: lp(m1.y, m2.y) }
    a.cx2 = Math.round(l1.x); a.cy2 = Math.round(l1.y)
    b.cx1 = Math.round(l3.x); b.cy1 = Math.round(l3.y)
    pts.splice(best + 1, 0, { x: Math.round(m.x), y: Math.round(m.y), cx1: Math.round(m1.x), cy1: Math.round(m1.y), cx2: Math.round(m2.x), cy2: Math.round(m2.y) })
  }
  flash('Đã thêm node, kéo node để chỉnh hình.')
}
function startAdj(ev: PointerEvent, e: El) {
  if (e.locked) return
  selId.value = e.id
  const start = e.adj ?? 18
  let moved = false
  pointerTrack(ev, (dx) => {
    if (!moved && Math.abs(dx) > 2) { pushHistory(); moved = true }
    e.adj = Math.max(0, Math.min(50, Math.round(start + dx / Math.max(1, e.w) * 100)))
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

function deckFromOutline(topic: string, items: { title: string; bullets: string[] }[]): Slide[] {
  const th = themes.find(t=>t.name===aiStyle.value) || themes[0]; localStorage.setItem('office-ai-style', aiStyle.value); const out: Slide[] = [mkSlide(topic, th.bg, [
    mkEl({ type: 'shape', shape: 'round', x: 64, y: 64, w: 120, h: 10, fill: '#38bdf8' }),
    mkEl({ text: topic, x: 64, y: 110, w: 832, h: 160, fontSize: 54, bold: true, color: th.text }),
    mkEl({ text: 'Bài thuyết trình tạo bằng AI miễn phí — Office Tiếng Việt', x: 64, y: 300, w: 800, h: 60, fontSize: 25, color: '#bae6fd' }),
  ])]
  items.forEach((item, i) => {
    out.push(mkSlide(item.title, th.bg, [
      titleEl(item.title, th.text),
      bodyEl(item.bullets.slice(0, 4), th.text),
      mkEl({ type: 'shape', shape: 'round', x: 64, y: 478, w: 90, h: 8, fill: '#38bdf8' }),
    ]))
  })
  return out
}
async function aiCreate() {
  const topic = aiPrompt.value.trim()
  if (!topic) { flash('Nhập chủ đề trước rồi bấm Tạo bài mới.'); return }
  if (aiBusy.value) return
  aiBusy.value = true
  flash('AI đang tạo bài…')
  const prompt = `Tạo dàn ý bài thuyết trình tiếng Việt về: "${topic}". Đúng ${aiCount.value - 1} mục nội dung (không tính trang bìa). Mỗi slide một thông điệp, tiêu đề là khẳng định mạnh, tối đa 4 ý, mỗi ý dưới 16 từ, ý chính rõ ràng. Chỉ trả về JSON array, không giải thích, dạng: [{"title":"...","bullets":["...","..."]}]`
  try {
    const text = await askAiText(prompt)
    const match = text.match(/\[[\s\S]*\]/)
    const items = match ? JSON.parse(match[0]) : null
    if (!Array.isArray(items) || !items.length) throw new Error('AI trả về không đúng định dạng')
    pushHistory()
    deckTitle.value = topic
    slides.value = deckFromOutline(topic, items.map((it: any) => ({
      title: String(it?.title || 'Nội dung'),
      bullets: (Array.isArray(it?.bullets) ? it.bullets : []).map(String).filter(Boolean),
    })))
    resetMasters()
    cur.value = 0; selId.value = ''
    flash('AI đã tạo xong ' + slides.value.length + ' slide. Chủ sửa chữ/hình trực tiếp trên slide.')
  } catch (e: any) {
    if (aiSettings.provider !== 'free') {
      flash(e?.message || 'AI báo lỗi, chưa tạo được bài. Chủ về trang chủ bấm icon bánh răng kiểm tra key.')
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
    ].concat(Array.from({length:9},(_,i)=>({title:'Phần '+(i+6),bullets:['Ý chính '+(i+6),'Ví dụ minh họa','Kết luận nhỏ']}))).slice(0, Math.max(2, aiCount.value - 1)))
    resetMasters()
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
let origPptxBuf: ArrayBuffer | null = null; let origPptxSnap = ''
async function exportPptx() {
  if (origPptxBuf && JSON.stringify(slides.value) === origPptxSnap) { download((deckTitle.value||'bai-thuyet-trinh')+'.pptx', new Blob([origPptxBuf],{type:'application/vnd.openxmlformats-officedocument.presentationml.presentation'})); flash('Đã xuất PPTX nguyên gốc (chưa sửa, giữ nguyên mọi phần).'); return }
  if (pptxBusy.value) return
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
    const ptF = sizeIn[0] * 72 / W
    const hex = (c: string) => { const m = String(c || '').match(/#([0-9a-f]{6})/i); return m ? m[1].toUpperCase() : '000000' }
    const fillOf = (e: El) => {
      const f = String(e.fill || '')
      if (!f || f === 'transparent') return { color: 'FFFFFF', transparency: 100 }
      const am = f.match(/#[0-9a-f]{6}([0-9a-f]{2})/i)
      return { color: hex(f), ...(am ? { transparency: Math.round((1 - parseInt(am[1], 16) / 255) * 100) } : {}) }
    }
    const lineOf = (e: El) => e.borderWidth > 0 ? { color: hex(e.borderColor || '#333333'), width: Math.max(0.5, e.borderWidth * ptF), dashType: e.borderStyle === 'dashed' ? 'dash' : e.borderStyle === 'dotted' ? 'sysDot' : 'solid' } : { type: 'none' }
    const shapeMap: Record<string, string> = { rect: 'rect', round: 'roundRect', round1: 'roundRect', round2: 'roundRect', calloutRound: 'roundRect', circle: 'ellipse', ellipse: 'ellipse', oval: 'ellipse', triangle: 'triangle', rightTriangle: 'rtTriangle', isoTriangle: 'isoTriangle', line: 'rect', arrow: 'rightArrow', arrowLine: 'rightArrow', leftArrow: 'leftArrow', upArrow: 'upArrow', downArrow: 'downArrow', chevron: 'chevron', parallelogram: 'parallelogram', trapezoid: 'trapezoid', diamond: 'diamond', pentagon: 'pentagon', hexagon: 'hexagon', octagon: 'octagon', cross: 'cross', plus: 'plus', cube: 'cube', donut: 'donut', donut2: 'donut', frame: 'frame', frame2: 'frame', plaque: 'plaque', plaque2: 'plaque', teardrop: 'teardrop', teardrop2: 'teardrop', moon: 'moon', sun: 'sun', cloud: 'cloud', heart: 'heart', lightning: 'lightningBolt', smiley: 'smileyFace', snip1: 'snip1Rect', snip2: 'snip2DiagRect', snipRound: 'snipRoundRect', corner: 'corner', corner2: 'corner', diagStripe: 'diagStripe', blockArc: 'blockArc', arc: 'arc', pie: 'pie', chord: 'chord', star4: 'star4', star5: 'star5', star6: 'star6', star8: 'star8', star12: 'star12', star16: 'star16', star24: 'star24', star32: 'star32' }
    const cropImg = (src: string, l: number, t: number, r: number, b: number): Promise<string> => new Promise(res => {
      const needConvert = src.startsWith('data:image/webp') || src.startsWith('data:image/svg')
      if (!src.startsWith('data:image/') || (!needConvert && !l && !t && !r && !b)) return res(src)
      const img = new Image()
      img.onload = () => {
        try {
          const iw = img.naturalWidth || 1200, ih = img.naturalHeight || Math.round(iw * 0.6)
          const sw = iw * (1 - l - r), sh = ih * (1 - t - b)
          const sc = Math.min(1, 1600 / Math.max(sw, sh))
          const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(sw * sc)); c.height = Math.max(1, Math.round(sh * sc))
          const x = c.getContext('2d'); if (!x) return res(src)
          x.drawImage(img, iw * l, ih * t, sw, sh, 0, 0, c.width, c.height)
          res(c.toDataURL(src.startsWith('data:image/jpeg') ? 'image/jpeg' : 'image/png', 0.92))
        } catch { res(src) }
      }
      img.onerror = () => res(src)
      img.src = src
    })
    const shapeOpts = (e: El, box: any) => {
      const base = { ...box, fill: fillOf(e), line: lineOf(e) }
      if (e.pts?.length) {
        const points = e.pts.map((pt, i) => pt.cx1 !== undefined ? { x: pt.x / 100 * box.w, y: pt.y / 100 * box.h, curve: { type: 'cubic', x1: (pt.cx1 || 0) / 100 * box.w, y1: (pt.cy1 || 0) / 100 * box.h, x2: (pt.cx2 || pt.x) / 100 * box.w, y2: (pt.cy2 || pt.y) / 100 * box.h } } : { x: pt.x / 100 * box.w, y: pt.y / 100 * box.h, ...(i === 0 ? { moveTo: true } : {}) })
        return { name: 'customGeometry', opts: { ...base, points: [...points, { close: true }] } }
      }
      return { name: shapeMap[e.shape] || 'rect', opts: base }
    }
    const runOpts = (e: El) => ({ fontSize: Math.max(6, Math.round(e.fontSize * ptF)), fontFace: e.fontFamily, color: hex(e.color), ...((() => { const am = String(e.color || '').match(/#[0-9a-f]{6}([0-9a-f]{2})/i); return am ? { transparency: Math.round((1 - parseInt(am[1], 16) / 255) * 100) } : {} })()), bold: e.bold, italic: e.italic, underline: e.underline ? { style: 'sng' } : undefined, ...(e.highlight ? { highlight: hex(e.highlight) } : {}) })
    for (const [si, s] of slides.value.entries()) {
      const sl = pptx.addSlide()
      sl.background = s.bgImage ? (s.bgImage.startsWith('data:') ? { data: s.bgImage } : { path: s.bgImage }) : { color: hex(s.bg) }
      const elsAll = [...masterElsFor(s, si), ...s.els]
      // Gộp các hộp chữ cùng dòng/đoạn (chữ nhiều màu nhập từ PPTX) thành một hộp rich-text để PowerPoint không giãn khoảng cách.
      const mergedText = new Set<string>()
      const textGroups: El[][][] = []
      const wrapTextLines = (text: string, e: El, boxW: number): string[] => {
        const maxW = Math.max(20, boxW - 4)
        const out: string[] = []
        for (const para of String(text || '').split('\n')) {
          if (!para) { out.push(''); continue }
          const tokens = para.match(/[\u1100-\u11FF\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60]|[^\s\u1100-\u11FF\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60]+|\s+/g) || [para]
          let cur = ''
          for (const tk of tokens) {
            const trial = cur + tk
            const w = measureTextW(trial, e.fontFamily, e.fontSize, !!e.bold, !!e.italic) + (e.letterSpacing || 0) * trial.length
            if (cur && w > maxW) { out.push(cur.replace(/\s+$/, '')); cur = tk.replace(/^\s+/, '') } else cur = trial
          }
          out.push(cur)
        }
        return out.length ? out : ['']
      }
      {
        const estW = (e: El) => { let w = 0; for (const ch of e.text) w += (ch.charCodeAt(0) > 0x2e7f ? 1.02 : e.bold ? 0.68 : 0.52) * e.fontSize; return w }
        const glyphEnd = (e: El) => e.align === 'right' ? e.x + e.w : e.align === 'center' ? e.x + e.w / 2 + estW(e) / 2 : e.x + Math.min(e.w, estW(e) * 1.15)
        const glyphStart = (e: El) => e.align === 'right' ? e.x + e.w - Math.min(e.w, estW(e) * 1.15) : e.align === 'center' ? e.x + e.w / 2 - Math.min(e.w, estW(e) * 1.15) / 2 : e.x
        const texts = elsAll.filter(e => e.type === 'text' && e.dir !== 'vertical')
        const lines: El[][] = []
        for (const e of texts) {
          const line = lines.find(l => (l[0].rotate || 0) === (e.rotate || 0) && Math.abs(l[0].y - e.y) <= Math.max(3, e.fontSize * 0.3) && l.some(o => glyphStart(e) <= glyphEnd(o) + 60 && glyphEnd(e) >= glyphStart(o) - 60))
          if (line) line.push(e); else lines.push([e])
        }
        for (const line of lines) line.sort((a, b) => glyphStart(a) - glyphStart(b))
        lines.sort((a, b) => Math.min(...a.map(e => e.y)) - Math.min(...b.map(e => e.y)))
        for (const line of lines) {
          const lx = Math.min(...line.map(glyphStart)), rx = Math.max(...line.map(glyphEnd))
          const ly = Math.min(...line.map(e => e.y))
          const g = textGroups.find(gr => {
            const last = gr[gr.length - 1]
            const gx = Math.min(...last.map(glyphStart)), grx = Math.max(...last.map(glyphEnd))
            const gap = ly - (Math.min(...last.map(e => e.y)) + Math.max(...last.map(e => e.h)))
            const edgeAligned = Math.abs(lx - gx) <= 28 || Math.abs(rx - grx) <= 28
            const fsA = Math.max(...last.map(e => e.fontSize)), fsB = Math.max(...line.map(e => e.fontSize))
            const fsSimilar = Math.max(fsA, fsB) / Math.max(1, Math.min(fsA, fsB)) <= 1.6
            return (gr[0][0].rotate || 0) === (line[0].rotate || 0) && edgeAligned && fsSimilar && lx < grx && rx > gx && gap >= -4 && gap <= Math.max(...line.map(e => e.fontSize)) * 1.1
          })
          if (g) g.push(line); else textGroups.push([line])
        }
        for (const g of textGroups) if (g.flat().length > 1) g.flat().forEach(e => mergedText.add(e.id))
      }
      for (const e of elsAll) {
        const box = { x: sx(e.x), y: sy(e.y), w: Math.max(sx(e.w), 0.1), h: Math.max(sy(e.h), 0.05), rotate: e.rotate || 0, transparency: Math.round((1 - e.opacity) * 100) }
        try {
          if (e.type === 'text') {
            const g = textGroups.find(gr => gr[0][0].id === e.id)
            if (g && g.flat().length > 1) {
              const all = g.flat()
              const gx = Math.min(...all.map(x => x.x)), gy = Math.min(...all.map(x => x.y))
              const gw = Math.max(...all.map(x => x.x + x.w)) - gx, gh = Math.max(...all.map(x => x.y + x.h)) - gy
              const runs: any[] = []
              let estLines = 0
              g.forEach((line, li) => {
                const lineW = line.reduce((n, r) => n + measureTextW(r.text, r.fontFamily, r.fontSize, !!r.bold, !!r.italic) + (r.letterSpacing || 0) * r.text.length, 0)
                estLines += Math.max(1, Math.ceil(lineW / Math.max(20, gw - 4)))
                line.forEach((r, ri) => runs.push({ text: r.text, options: { ...runOpts(r), ...(li < g.length - 1 && ri === line.length - 1 ? { breakLine: true } : {}) } }))
              })
              const maxFs = Math.max(...all.map(x => x.fontSize))
              const needShrink = estLines * maxFs * 1.15 > gh * 1.05
              sl.addText(runs, { x: sx(gx), y: sy(gy), w: Math.max(sx(gw), 0.2), h: Math.max(sy(gh), 0.1), rotate: e.rotate || 0, transparency: box.transparency, align: e.align, valign: 'top', margin: 0, lineSpacingMultiple: 1.15, ...(needShrink ? { fit: 'shrink' as const } : {}) })
            } else if (!mergedText.has(e.id)) {
              const wrapped = wrapTextLines(e.text, e, e.w)
              const runs = wrapped.map((ln, li) => ({ text: ln, options: { ...runOpts(e), ...(li < wrapped.length - 1 ? { breakLine: true } : {}) } }))
              const needShrink = wrapped.length * e.fontSize * 1.15 > e.h * 1.05
              sl.addText(runs, { ...box, align: e.align, valign: 'top', margin: 0, lineSpacingMultiple: 1.15, ...(needShrink ? { fit: 'shrink' as const } : {}) })
            }
          } else if (e.type === 'shape' && e.shape === 'merged' && e.parts?.length) {
            for (const part of e.parts) {
              const pb = { x: box.x + part.x * box.w, y: box.y + part.y * box.h, w: Math.max(part.w * box.w, 0.05), h: Math.max(part.h * box.h, 0.03), rotate: (e.rotate || 0) + (part.rotate || 0), transparency: Math.round((1 - e.opacity * part.opacity) * 100) }
              const so = shapeOpts(part, pb)
              sl.addShape(so.name, so.opts)
            }
          } else if (e.type === 'shape' && e.fillSrc) {
            const z = Math.max(20, e.fillZoom || 100) / 100, zy = Math.max(20, e.fillZoomY || e.fillZoom || 100) / 100
            const l = Math.max(0, (1 - 1 / z) * ((e.fillX ?? 50) / 100)), r = Math.max(0, (1 - 1 / z) * (1 - (e.fillX ?? 50) / 100))
            const t = Math.max(0, (1 - 1 / zy) * ((e.fillY ?? 50) / 100)), b = Math.max(0, (1 - 1 / zy) * (1 - (e.fillY ?? 50) / 100))
            const src = await cropImg(e.fillSrc, l, t, r, b)
            sl.addImage(src.startsWith('data:') ? { data: src, ...box } : { path: src, ...box })
          } else if (e.type === 'shape') {
            const so = shapeOpts(e, box)
            sl.addShape(so.name, so.opts)
          } else if (e.type === 'image' && e.src) {
            const ct = clampCrop(e.cropTop) / 100, cr = clampCrop(e.cropRight) / 100, cb = clampCrop(e.cropBottom) / 100, cl = clampCrop(e.cropLeft) / 100
            const src = await cropImg(e.src, cl, ct, cr, cb)
            sl.addImage(src.startsWith('data:') ? { data: src, ...box } : { path: src, ...box })
          } else if (e.type === 'table' && e.rows.length) {
            const rows = e.rows.map((row, r) => row.map(cell => ({
              text: cell,
              options: { fontSize: Math.max(9, Math.round(e.fontSize * ptF * 0.85)), fontFace: e.fontFamily, bold: r === 0, color: r === 0 ? 'FFFFFF' : hex(e.color), fill: { color: r === 0 ? hex(e.fill) : 'FFFFFF' }, valign: 'middle' },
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
function xfrmOf(node: Element, cx: number, cy: number) {
  const xfrm = firstDesc(node, 'xfrm')
  const off = xfrm ? kids(xfrm, 'off')[0] : null, ext = xfrm ? kids(xfrm, 'ext')[0] : null
  const num = (el: Element | null, attr: string, fallback: number) => { const v = Number(el?.getAttribute(attr)); return Number.isFinite(v) && v !== 0 ? v : fallback }
  return {
    x: Math.round(num(off, 'x', cx * 0.08) / cx * W), y: Math.round(num(off, 'y', cy * 0.1) / cy * H),
    w: Math.max(30, Math.round(num(ext, 'cx', cx * 0.5) / cx * W)), h: Math.max(20, Math.round(num(ext, 'cy', cy * 0.15) / cy * H)),
    rotate: Math.round((Number(xfrm?.getAttribute('rot')) || 0) / 60000),
  }
}
function textOfBody(txBody: Element | null) {
  if (!txBody) return { text: '', props: {} as Partial<El> }
  const lines: string[] = []; let props: Partial<El> = {}; let bestRunLen = 0
  for (const p of kids(txBody, 'p')) {
    const pPr = kids(p, 'pPr')[0]
    const algn = pPr?.getAttribute('algn')
    let line = ''
    for (const r of kids(p)) {
      if (localName(r) === 'br') line += '\n'
      if (localName(r) !== 'r' && localName(r) !== 'fld') continue
      const t = kids(r, 't')[0]?.textContent || ''
      line += t
      if (t.trim() && t.trim().length > bestRunLen) {
        bestRunLen = t.trim().length
        const rPr = kids(r, 'rPr')[0]
        const defRPr = pPr ? kids(pPr, 'defRPr')[0] : null
        const endRPr = kids(p, 'endParaRPr')[0]
        const attr = (name: string) => rPr?.getAttribute(name) ?? defRPr?.getAttribute(name) ?? endRPr?.getAttribute(name)
        const face = (tag: string) => (rPr ? kids(rPr, tag)[0]?.getAttribute('typeface') : '') || (defRPr ? kids(defRPr, tag)[0]?.getAttribute('typeface') : '') || (endRPr ? kids(endRPr, tag)[0]?.getAttribute('typeface') : '') || ''
        const sz = Number(attr('sz'))
        props = {
          fontSize: sz ? Math.min(96, Math.max(8, Math.round(sz / 100 * 1.333))) : 28,
          bold: attr('b') === '1', italic: attr('i') === '1',
          underline: !!attr('u') && attr('u') !== 'none',
          color: (rPr ? colorOf(kids(rPr, 'solidFill')[0] || null) : '') || (defRPr ? colorOf(kids(defRPr, 'solidFill')[0] || null) : '') || '#1a1b23',
          fontFamily: cleanFontName(face('latin') || face('ea') || face('cs')),
          align: algn === 'ctr' ? 'center' : algn === 'r' ? 'right' : algn === 'just' ? 'justify' : 'left',
        }
      }
    }
    const lvl = Number(pPr?.getAttribute('lvl')) || 0
    const hasBullet = !!pPr && (kids(pPr, 'buChar').length > 0 || kids(pPr, 'buAutoNum').length > 0 || lvl > 0)
    if (line.trim()) lines.push((hasBullet ? '  '.repeat(lvl) + '• ' : '') + line)
  }
  return { text: lines.join('\n'), props }
}
async function openPptx(ev: Event) {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]; input.value = ''
  if (!file || pptxBusy.value) return
  pptxBusy.value = true; flash('Đang mở file PPTX…')
  try {
    const { parse } = await import('pptxtojson')
    const buf = await file.arrayBuffer()
    const parsed: any = await parse(buf, { imageMode: 'base64' })
    const sizeW = Number(parsed?.size?.width) || 960, sizeH = Number(parsed?.size?.height) || 540
    const sx = W / sizeW, sy = H / sizeH
    const X = (v: number) => Math.round((Number(v) || 0) * sx)
    const Y = (v: number) => Math.round((Number(v) || 0) * sy)
    const SW = (v: number) => Math.max(4, Math.round((Number(v) || 0) * sx))
    const SH = (v: number) => Math.max(4, Math.round((Number(v) || 0) * sy))
    let unsupported = 0
    // srcRect (crop) của ảnh tô trong shape: pptxtojson không trả, đọc trực tiếp từ XML slide.
    const cropQueues = new Map<string, { l: number; t: number; r: number; b: number; fr?: { l: number; t: number; r: number; b: number }; src?: string }[]>()
    const xmlOrder = new Map<number, { x: number; y: number; w: number; h: number; k: number }[]>()
    const arrowQueues = new Map<string, { head: boolean; tail: boolean }[]>()
    try {
      const { default: JSZip } = await import('jszip')
      const zip = await JSZip.loadAsync(buf)
      const presXml = await zip.file('ppt/presentation.xml')?.async('string')
      const relsXml = await zip.file('ppt/_rels/presentation.xml.rels')?.async('string')
      const relMap = new Map<string, string>()
      if (relsXml) for (const m of relsXml.matchAll(/Id="([^"]+)"[^>]*Target="([^"]+)"/g)) relMap.set(m[1], m[2])
      const slideFiles: string[] = []
      if (presXml) for (const m of presXml.matchAll(/<p:sldId[^>]*r:id="([^"]+)"/g)) { const t = relMap.get(m[1]); if (t) slideFiles.push('ppt/' + t.replace(/^\//, '').replace(/^ppt\//, '')) }
      const mimeOf = (p: string) => p.endsWith('.png') ? 'image/png' : p.endsWith('.jpg') || p.endsWith('.jpeg') ? 'image/jpeg' : p.endsWith('.gif') ? 'image/gif' : p.endsWith('.svg') ? 'image/svg+xml' : p.endsWith('.webp') ? 'image/webp' : ''
      for (let si = 0; si < slideFiles.length; si++) {
        const xml = await zip.file(slideFiles[si])?.async('string')
        if (!xml) continue
        const sDir = slideFiles[si].slice(0, slideFiles[si].lastIndexOf('/')), sBase = slideFiles[si].slice(slideFiles[si].lastIndexOf('/') + 1)
        const sRels = await zip.file(`${sDir}/_rels/${sBase}.rels`)?.async('string')
        const sRelMap = new Map<string, string>()
        if (sRels) for (const mm of sRels.matchAll(/Id="([^"]+)"[^>]*Target="([^"]+)"/g)) sRelMap.set(mm[1], mm[2])
        const ord: { x: number; y: number; w: number; h: number; k: number }[] = []
        const walkTree = (frag: string, tr: { ox: number; oy: number; gx: number; gy: number }, base: number, span: number) => {
          const tagRe = /<p:(pic|sp|grpSp|graphicFrame|cxnSp)>/g
          let m: RegExpExecArray | null
          const kids: { tag: string; start: number; inner: string }[] = []
          while ((m = tagRe.exec(frag))) {
            const tag = m[1]
            let depth = 1, pos = tagRe.lastIndex
            const closeRe = new RegExp(`<p:${tag}>|</p:${tag}>`, 'g'); closeRe.lastIndex = pos
            let cm: RegExpExecArray | null, end = frag.length
            while ((cm = closeRe.exec(frag))) { if (cm[0].startsWith('</')) { depth--; if (!depth) { end = cm.index; break } } else depth++ }
            kids.push({ tag, start: m.index, inner: frag.slice(pos, end) })
            tagRe.lastIndex = end
          }
          kids.forEach((kid, ki) => {
            const k = base + span * (ki + 1) / (kids.length + 1)
            const xf = kid.tag === 'grpSp' ? (kid.inner.match(/<p:grpSpPr>[\s\S]*?<a:xfrm[^>]*>([\s\S]*?)<\/a:xfrm>/)?.[1] || '') : (kid.inner.match(/<a:xfrm[^>]*>([\s\S]*?)<\/a:xfrm>/)?.[1] || '')
            const off = xf.match(/<a:off x="(-?\d+)" y="(-?\d+)"/), ext = xf.match(/<a:ext cx="(\d+)" cy="(\d+)"/)
            if (off && ext) {
              const bx = tr.ox + Number(off[1]) / 12700 * tr.gx, by = tr.oy + Number(off[2]) / 12700 * tr.gy
              const bw = Number(ext[1]) / 12700 * tr.gx, bh = Number(ext[2]) / 12700 * tr.gy
              ord.push({ x: bx, y: by, w: bw, h: bh, k })
              if (kid.tag === 'grpSp') {
                const cho = xf.match(/<a:chOff x="(-?\d+)" y="(-?\d+)"/), che = xf.match(/<a:chExt cx="(\d+)" cy="(\d+)"/)
                const cgx = che && Number(che[1]) ? bw / (Number(che[1]) / 12700) : tr.gx, cgy = che && Number(che[2]) ? bh / (Number(che[2]) / 12700) : tr.gy
                walkTree(kid.inner, { ox: bx - (cho ? Number(cho[1]) / 12700 : 0) * cgx, oy: by - (cho ? Number(cho[2]) / 12700 : 0) * cgy, gx: cgx, gy: cgy }, k, span / (kids.length + 1))
              }
            }
          })
        }
        const treeM = xml.match(/<p:spTree>([\s\S]*)<\/p:spTree>/)
        if (treeM) walkTree(treeM[1], { ox: 0, oy: 0, gx: 1, gy: 1 }, 0, 1000)
        if (ord.length) xmlOrder.set(si, ord)
        for (const m of xml.matchAll(/<p:cNvPr[^>]*name="([^"]*)"[^>]*(?:\/>|>)([\s\S]*?)(?=<p:cNvPr|$)/g)) {
          const head = /<a:headEnd type="(?!none")[^"]*"/.test(m[2]), tail = /<a:tailEnd type="(?!none")[^"]*"/.test(m[2])
          if (!head && !tail) continue
          const key = si + ':' + m[1]; if (!arrowQueues.has(key)) arrowQueues.set(key, []); arrowQueues.get(key)!.push({ head, tail })
        }
        for (const m of xml.matchAll(/<p:cNvPr[^>]*name="([^"]*)"[^>]*(?:\/>|>)([\s\S]*?)(?=<p:cNvPr|$)/g)) {
          const blip = m[2].match(/<a:blip[^>]*r:embed="([^"]+)"/)
          const sr = m[2].match(/<a:srcRect([^>]*)\/>/)
          if (!sr && !blip) continue
          const g = (k: string) => { const mm = sr?.[1].match(new RegExp(k + '="(-?\\d+)"')); return mm ? Number(mm[1]) / 100000 : 0 }
          const frM = m[2].match(/<a:fillRect([^>]*)\/>/)
          const gf = (k: string) => { const mm = frM?.[1].match(new RegExp(k + '="(-?\\d+)"')); return mm ? Number(mm[1]) / 100000 : 0 }
          let src = ''
          if (blip) {
            const target = sRelMap.get(blip[1]) || ''
            const part = target.startsWith('/') ? target.slice(1) : ('ppt/slides/' + target).replace(/ppt\/slides\/\.\.\//g, 'ppt/').replace(/[^/]+\/\.\.\//g, '')
            const mime = mimeOf(part.toLowerCase())
            const f = mime ? zip.file(part) : null
            if (f) { const b64 = await f.async('base64'); src = `data:${mime};base64,${b64}` }
          }
          const key = si + ':' + m[1]
          if (!cropQueues.has(key)) cropQueues.set(key, [])
          cropQueues.get(key)!.push({ l: g('l'), t: g('t'), r: g('r'), b: g('b'), ...(frM ? { fr: { l: gf('l'), t: gf('t'), r: gf('r'), b: gf('b') } } : {}), ...(src ? { src } : {}) })
        }
      }
    } catch { /* không đọc được crop thì bỏ qua */ }
    const takeCrop = (slideIdx: number, name: string) => { const q = cropQueues.get(slideIdx + ':' + name); return q && q.length ? q.shift() : undefined }
    // Ảnh SVG (logo master) mà pptxtojson bỏ qua: tự đọc <p:pic> từ master/layout/slide.
    interface PicInfo { x: number; y: number; w: number; h: number; src: string; layout: boolean; parts: string[]; frac: number; crop?: { l: number; t: number; r: number; b: number } }
    const recoveredPics = new Map<number, PicInfo[]>()
    try {
      const { default: JSZip } = await import('jszip')
      const zip = await JSZip.loadAsync(buf)
      const relsOf = async (part: string) => {
        const dir = part.slice(0, part.lastIndexOf('/')), base = part.slice(part.lastIndexOf('/') + 1)
        const rx = await zip.file(`${dir}/_rels/${base}.rels`)?.async('string')
        const m = new Map<string, string>()
        if (rx) for (const mm of rx.matchAll(/Id="([^"]+)"[^>]*Target="([^"]+)"/g)) m.set(mm[1], mm[2])
        return m
      }
      const resolvePart = (fromPart: string, target: string) => {
        if (target.startsWith('/')) return target.slice(1)
        const dir = fromPart.slice(0, fromPart.lastIndexOf('/'))
        const parts = (dir + '/' + target).split('/')
        const out: string[] = []
        for (const p of parts) { if (p === '..') out.pop(); else if (p !== '.') out.push(p) }
        return out.join('/')
      }
      const picsOf = async (part: string, isLayout: boolean): Promise<PicInfo[]> => {
        const xml = await zip.file(part)?.async('string')
        if (!xml) return []
        const rels = await relsOf(part)
        const doc = new DOMParser().parseFromString(xml, 'application/xml')
        const tree = desc(doc, 'spTree')[0]
        if (!tree) return []
        const topKids = kids(tree).filter(k => ['pic', 'sp', 'grpSp', 'graphicFrame', 'cxnSp'].includes(localName(k)))
        const out: PicInfo[] = []
        const walk = async (node: Element, tr: { ox: number; oy: number; gx: number; gy: number }, frac: number): Promise<void> => {
          for (const kid of kids(node)) {
            const tag = localName(kid)
            if (tag === 'grpSp') {
              const xf = childPath(kid, 'grpSpPr', 'xfrm')
              const off = xf ? kids(xf, 'off')[0] : null, ext = xf ? kids(xf, 'ext')[0] : null
              const cho = xf ? kids(xf, 'chOff')[0] : null, che = xf ? kids(xf, 'chExt')[0] : null
              const gx = ext && che && Number(che.getAttribute('cx')) ? Number(ext.getAttribute('cx')) / Number(che.getAttribute('cx')) : 1
              const gy = ext && che && Number(che.getAttribute('cy')) ? Number(ext.getAttribute('cy')) / Number(che.getAttribute('cy')) : 1
              await walk(kid, {
                ox: tr.ox + ((Number(off?.getAttribute('x')) || 0) - (Number(cho?.getAttribute('x')) || 0) * gx) / 12700 * tr.gx,
                oy: tr.oy + ((Number(off?.getAttribute('y')) || 0) - (Number(cho?.getAttribute('y')) || 0) * gy) / 12700 * tr.gy,
                gx: gx * tr.gx, gy: gy * tr.gy,
              }, frac)
            } else if (tag === 'pic') {
              const xf = childPath(kid, 'spPr', 'xfrm')
              const off = xf ? kids(xf, 'off')[0] : null, ext = xf ? kids(xf, 'ext')[0] : null
              if (!off || !ext) continue
              const ridOf = (el: Element | null) => el?.getAttribute('r:embed') || el?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'embed') || ''
              const blipId = ridOf(firstDesc(kid, 'blip')), svgId = ridOf(desc(kid, 'svgBlip')[0] || null)
              const blipPart = blipId && rels.get(blipId) ? resolvePart(part, rels.get(blipId)!) : ''
              const svgPart = svgId && rels.get(svgId) ? resolvePart(part, rels.get(svgId)!) : ''
              const imgPart = svgPart || blipPart
              if (!imgPart) continue
              const b64 = await zip.file(imgPart)?.async('base64')
              if (!b64) continue
              const extn = imgPart.split('.').pop()?.toLowerCase() || 'png'
              if (['wmf', 'emf', 'wdp'].includes(extn)) continue
              const mime = extn === 'svg' ? 'image/svg+xml' : extn === 'jpg' || extn === 'jpeg' ? 'image/jpeg' : extn === 'gif' ? 'image/gif' : extn === 'webp' ? 'image/webp' : 'image/png'
              const srEl = firstDesc(kid, 'srcRect')
              const srN = (k: string) => (Number(srEl?.getAttribute(k)) || 0) / 1000
              out.push({
                crop: srEl ? { l: srN('l'), t: srN('t'), r: srN('r'), b: srN('b') } : undefined,
                x: tr.ox + Number(off.getAttribute('x')) / 12700 * tr.gx, y: tr.oy + Number(off.getAttribute('y')) / 12700 * tr.gy,
                w: Number(ext.getAttribute('cx')) / 12700 * tr.gx, h: Number(ext.getAttribute('cy')) / 12700 * tr.gy,
                src: `data:${mime};base64,${b64}`, layout: isLayout,
                parts: [blipPart, svgPart].filter(Boolean), frac,
              })
            }
          }
        }
        for (let i = 0; i < topKids.length; i++) {
          const frac = topKids.length > 1 ? i / (topKids.length - 1) : 0
          await walk({ childNodes: [topKids[i]] } as unknown as Element, { ox: 0, oy: 0, gx: 1, gy: 1 }, frac)
        }
        return out
      }
      const presXml = await zip.file('ppt/presentation.xml')?.async('string')
      const presRels = await relsOf('ppt/presentation.xml')
      const sFiles: string[] = []
      if (presXml) for (const m of presXml.matchAll(/<p:sldId[^>]*r:id="([^"]+)"/g)) { const t = presRels.get(m[1]); if (t) sFiles.push(resolvePart('ppt/presentation.xml', t)) }
      for (let si = 0; si < sFiles.length; si++) {
        const sRels = await relsOf(sFiles[si])
        const layoutTarget = [...sRels.values()].find(t => t.includes('slideLayout'))
        const pics: PicInfo[] = []
        if (layoutTarget) {
          const layoutPart = resolvePart(sFiles[si], layoutTarget)
          const lRels = await relsOf(layoutPart)
          const masterTarget = [...lRels.values()].find(t => t.includes('slideMaster'))
          if (masterTarget) pics.push(...await picsOf(resolvePart(layoutPart, masterTarget), true))
          pics.push(...await picsOf(layoutPart, true))
        }
        pics.push(...await picsOf(sFiles[si], false))
        if (pics.length) recoveredPics.set(si, pics)
      }
    } catch { /* bỏ qua nếu không đọc được */ }

    const hexA = (c: string): { color: string; opacity: number } => {
      const v = String(c || '').trim()
      const m8 = v.match(/^#([0-9a-f]{6})([0-9a-f]{2})$/i)
      if (m8) return { color: v.toLowerCase(), opacity: Math.max(0, Math.min(1, parseInt(m8[2], 16) / 255)) }
      const mr = v.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\s*\)/i)
      if (mr) { const a = mr[4] === undefined ? 1 : Math.max(0, Math.min(1, parseFloat(mr[4]))); const hx = '#' + [mr[1], mr[2], mr[3]].map(n => Number(n).toString(16).padStart(2, '0')).join(''); return { color: a < 1 ? hx + Math.round(a * 255).toString(16).padStart(2, '0') : hx, opacity: a } }
      return { color: toHexColor(v, '#ffffff'), opacity: 1 }
    }
    const fillOfParsed = (fill: any): { fill: string; fillSrc: string; opacity: number } => {
      if (!fill) return { fill: 'transparent', fillSrc: '', opacity: 1 }
      if (fill.type === 'color') { const h = hexA(fill.value); return { fill: h.color.slice(0, 7), fillSrc: '', opacity: h.opacity } }
      if (fill.type === 'image') return { fill: '#ffffff', fillSrc: String(fill.value?.base64 || ''), opacity: Number(fill.value?.opacity ?? 1) }
      if (fill.type === 'gradient') {
        const cols = (fill.value?.colors || []).map((c: any) => `${hexA(c.color).color} ${parseFloat(c.pos) || 0}%`)
        return { fill: cols.length ? `linear-gradient(${(Number(fill.value?.rot) || 0) + 90}deg, ${cols.join(', ')})` : '#ffffff', fillSrc: '', opacity: 1 }
      }
      if (fill.type === 'pattern') {
        const fg = hexA(fill.value?.foregroundColor || '#000000').color, bg = hexA(fill.value?.backgroundColor || '#ffffff').color
        const t = String(fill.value?.type || '')
        if (/^pct/.test(t)) return { fill: bg, fillSrc: '', opacity: 1 }
        const ang = /dnDiag|diagDown/i.test(t) ? -45 : /horz|horizontal/i.test(t) ? 0 : /vert|vertical/i.test(t) ? 90 : 45
        const wdt = /wd|wide/i.test(t) ? 14 : /nar|narrow/i.test(t) ? 5 : 9
        return { fill: `repeating-linear-gradient(${ang}deg, ${fg} 0 ${wdt}px, ${bg} ${wdt}px ${wdt * 2}px)`, fillSrc: '', opacity: 1 }
      }
      return { fill: 'transparent', fillSrc: '', opacity: 1 }
    }
    const shapeMap: Record<string, string> = {
      rect: 'rect', roundRect: 'round', ellipse: 'ellipse', triangle: 'triangle', rtTriangle: 'rightTriangle',
      parallelogram: 'parallelogram', trapezoid: 'trapezoid', diamond: 'diamond', pentagon: 'pentagonRegular', homePlate: 'pentagon',
      chevron: 'chevron', rightArrow: 'arrow', leftArrow: 'arrowLeft', upArrow: 'arrowUp', downArrow: 'arrowDown', leftRightArrow: 'arrowLR',
      snip1Rect: 'snip1', snip2DiagRect: 'snip2', snip2SameRect: 'snip2', round1Rect: 'round1', round2SameRect: 'round2', round2DiagRect: 'round2',
      snipRoundRect: 'snipRound', plaque: 'plaque', frame: 'frame', donut: 'donut', blockArc: 'blockArc', arc: 'arc',
      heart: 'heart', lightningBolt: 'lightning', sun: 'sun', moon: 'moon', cloud: 'cloud', smileyFace: 'smiley',
      star4: 'star4', star5: 'star5', star6: 'star6', star7: 'star7', star8: 'star8', star12: 'star12',
      hexagon: 'hexagon', octagon: 'octagon', heptagon: 'heptagon', decagon: 'decagon', dodecagon: 'dodecagon',
      can: 'can', cube: 'cube', foldedCorner: 'foldedCorner', bevel: 'bevel', teardrop: 'teardrop2', pie: 'pie', chord: 'chord',
      cross: 'cross', plus: 'plus', minus: 'minus', multiply: 'multiply', divide: 'divide',
      flowChartProcess: 'flowProcess', flowChartDecision: 'flowDecision', flowChartData: 'flowData', flowChartDocument: 'flowDocument', flowChartTerminator: 'flowTerminator', flowChartDelay: 'flowDelay',
      wedgeRectCallout: 'callout', wedgeRoundRectCallout: 'calloutRound', wedgeEllipseCallout: 'calloutOval', cloudCallout: 'calloutCloud',
      line: 'line', straightConnector1: 'line', bentConnector2: 'elbow', bentConnector3: 'elbow', curvedConnector2: 'line', curvedConnector3: 'line',
      gear6: 'gear6', funnel: 'funnel', leftBrace: 'braceLeft', rightBrace: 'braceRight', leftBracket: 'bracketLeft', rightBracket: 'bracketRight',
      diagStripe: 'parallelogram', actionButtonHome: 'actionHome', actionButtonBackPrevious: 'actionBack', actionButtonForwardNext: 'actionForward',
    }
    const pathToPts = (path: string, vb: any): ShapePt[] | undefined => {
      if (!path || !vb?.width || !vb?.height) return undefined
      const toks = path.match(/[MLHVCSQTAZ]|-?\d*\.?\d+(?:e-?\d+)?/gi) || []
      const pts: { x: number; y: number }[] = []
      let i = 0, cmd = '', cx = 0, cy = 0, startX = 0, startY = 0
      const num = () => Number(toks[i++]) || 0
      const push = (x: number, y: number) => { pts.push({ x, y }); cx = x; cy = y }
      while (i < toks.length) {
        if (/^[MLHVCSQTAZ]$/i.test(toks[i])) { cmd = toks[i++].toUpperCase(); if (cmd === 'Z') { push(startX, startY); continue } }
        if (cmd === 'M') { const x = num(), y = num(); startX = x; startY = y; push(x, y); cmd = 'L' }
        else if (cmd === 'L') push(num(), num())
        else if (cmd === 'H') push(num(), cy)
        else if (cmd === 'V') push(cx, num())
        else if (cmd === 'C') { const x1 = num(), y1 = num(), x2 = num(), y2 = num(), x = num(), y = num(); const x0 = cx, y0 = cy; for (let s = 1; s <= 8; s++) { const t = s / 8, mt = 1 - t; push(mt * mt * mt * x0 + 3 * mt * mt * t * x1 + 3 * mt * t * t * x2 + t * t * t * x, mt * mt * mt * y0 + 3 * mt * mt * t * y1 + 3 * mt * t * t * y2 + t * t * t * y) } }
        else if (cmd === 'Q') { const x1 = num(), y1 = num(), x = num(), y = num(); const x0 = cx, y0 = cy; for (let s = 1; s <= 6; s++) { const t = s / 6, mt = 1 - t; push(mt * mt * x0 + 2 * mt * t * x1 + t * t * x, mt * mt * y0 + 2 * mt * t * y1 + t * t * y) } }
        else if (cmd === 'A') { num(); num(); num(); num(); num(); push(num(), num()) }
        else break
        if (pts.length > 220) break
      }
      if (pts.length < 3) return undefined
      return pts.map(p => ({ x: Math.round(((p.x - (vb.x || 0)) / vb.width) * 1000) / 10, y: Math.round(((p.y - (vb.y || 0)) / vb.height) * 1000) / 10 }))
    }
    interface RunInfo { text: string; fontSize: number; color: string; bold: boolean; italic: boolean; underline: boolean; fontFamily: string; letterSpacing?: number }
    interface ParaInfo { align: El['align']; runs: RunInfo[] }
    const htmlText = (html: string) => {
      const out = { text: '', fontSize: 0, color: '', bold: false, italic: false, underline: false, fontFamily: '', align: 'left' as El['align'], runs: [] as RunInfo[], paras: [] as ParaInfo[], lineHeight: 0 }
      if (!html) return out
      const doc = new DOMParser().parseFromString(html, 'text/html')
      const lines: string[] = []
      let bestLen = 0
      const styleOf = (el: Element | null) => {
        const st = (el as HTMLElement | null)?.style
        return { fs: st?.fontSize || '', color: st?.color || '', fw: st?.fontWeight || '', fi: st?.fontStyle || '', ff: st?.fontFamily || '', td: (st as any)?.textDecoration || '', ls: (st as any)?.letterSpacing || '' }
      }
      const topBlocks: Element[] = []
      for (const c of Array.from(doc.body.children)) {
        if (c.tagName === 'UL' || c.tagName === 'OL') topBlocks.push(...Array.from(c.children))
        else topBlocks.push(c)
      }
      for (const p of topBlocks) {
        const innerP = p.tagName === 'LI' ? (p.querySelector('p') as HTMLElement | null) : null
        const align = (innerP || p as HTMLElement).style?.textAlign
        const lhPt = parseFloat((innerP || p as HTMLElement).style?.lineHeight || '')
        if (lhPt && !out.lineHeight) out.lineHeight = lhPt
        let pAlign: El['align'] = 'left'
        if (align === 'center') pAlign = 'center'; else if (align === 'right') pAlign = 'right'; else if (align === 'justify') pAlign = 'justify'
        if (lines.length === 0) out.align = pAlign
        const para: ParaInfo = { align: pAlign, runs: [] }
        out.paras.push(para)
        let line = p.tagName === 'LI' ? '• ' : ''
        const walkText = (node: Node, inh: ReturnType<typeof styleOf>) => {
          node.childNodes.forEach(n => {
            if (n.nodeType === 3) line += n.textContent || ''
            else if (n.nodeType === 1) {
              const el = n as HTMLElement
              if (el.tagName === 'BR') { line += '\n'; return }
              const own = styleOf(el)
              const st = { fs: own.fs || inh.fs, color: own.color || inh.color, fw: own.fw || inh.fw, fi: own.fi || inh.fi, ff: own.ff || inh.ff, td: own.td || inh.td, ls: own.ls || inh.ls }
              const t = el.textContent || ''
              if (t) {
                if (el.childNodes.length === 1 && el.childNodes[0].nodeType === 3) {
                  const ri: RunInfo = { text: t.replace(/\u00a0/g, ' '), fontSize: parseFloat(st.fs) || 0, color: st.color, bold: st.fw === 'bold' || Number(st.fw) >= 600 || el.tagName === 'B' || el.tagName === 'STRONG', italic: st.fi === 'italic' || el.tagName === 'I' || el.tagName === 'EM', underline: String(st.td).includes('underline') || el.tagName === 'U', fontFamily: st.ff, letterSpacing: parseFloat(st.ls) || 0 }
                  out.runs.push(ri); para.runs.push(ri)
                }
                if (t.trim() && el.childNodes.length === 1 && el.childNodes[0].nodeType === 3 && t.trim().length >= bestLen) {
                  bestLen = t.trim().length
                  const fsPt = parseFloat(st.fs)
                  if (fsPt) out.fontSize = fsPt
                  if (st.color) out.color = st.color
                  out.bold = st.fw === 'bold' || Number(st.fw) >= 600 || el.tagName === 'B' || el.tagName === 'STRONG'
                  out.italic = st.fi === 'italic' || el.tagName === 'I' || el.tagName === 'EM'
                  out.underline = String(st.td).includes('underline') || el.tagName === 'U'
                  if (st.ff) out.fontFamily = st.ff
                }
              }
              walkText(n, st)
            }
          })
        }
        if (p.tagName === 'LI') { const br: RunInfo = { text: '• ', fontSize: 0, color: '', bold: false, italic: false, underline: false, fontFamily: '' }; out.runs.push(br); para.runs.push(br) }
        walkText(p, { fs: '', color: '', fw: '', fi: '', ff: '', td: '', ls: '' })
        lines.push(line.replace(/\u00a0/g, ' '))
        out.runs.push({ text: '\n', fontSize: 0, color: '', bold: false, italic: false, underline: false, fontFamily: '' })
      }
      out.text = lines.join('\n').replace(/\n{3,}/g, '\n\n')
      return out
    }
    const estLines = (text: string, fontSize: number, w: number) => {
      const cjk = /[\u1100-\u11FF\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60]/
      return text.split('\n').reduce((n, l) => {
        let units = 0
        for (const ch of l) units += cjk.test(ch) ? 1.02 : 0.52
        return n + Math.max(1, Math.ceil((units * fontSize) / Math.max(12, w - 6)))
      }, 0)
    }
    const boxOf = (e: any, tr?: { ox: number; oy: number; gx: number; gy: number }) => {
      const gx = tr?.gx ?? 1, gy = tr?.gy ?? 1
      return {
        x: X((tr?.ox ?? 0) + (Number(e.left) || 0) * gx), y: Y((tr?.oy ?? 0) + (Number(e.top) || 0) * gy),
        w: SW((Number(e.width) || 0) * gx), h: SH((Number(e.height) || 0) * gy),
        rotate: Math.round(Number(e.rotate) || 0),
      }
    }
    const borderOf = (e: any) => ({
      borderColor: e.borderColor ? hexA(e.borderColor).color : '#333333',
      borderWidth: Math.max(0, Math.round((Number(e.borderWidth) || 0) * sx * 10) / 10),
      borderStyle: e.borderType === 'dashed' ? 'dashed' : e.borderType === 'dotted' ? 'dotted' : 'solid',
    })
    const textElOf = (e: any, box: ReturnType<typeof boxOf>, tr?: { gx: number; gy: number }, slideIdx = 0): El[] => {
      const ht = htmlText(String(e.content || ''))
      ht.text = ht.text.replace(/‹#›|<#>/g, String(slideIdx + 1))
      for (const r of ht.runs) r.text = r.text.replace(/‹#›|<#>/g, String(slideIdx + 1))
      if (!ht.text.trim()) return []
      if (!ht.fontSize) ht.fontSize = Math.max(0, ...ht.runs.map(r => r.fontSize || 0))
      if (ht.lineHeight > 3) ht.lineHeight = ht.fontSize ? Math.min(2.2, Math.max(0.85, ht.lineHeight / ht.fontSize)) : 0
      const fontScale = e.autoFit?.type === 'text' ? (Number(e.autoFit.fontScale) || 100) / 100 : 1
      const fontSize = Math.max(6, Math.round((ht.fontSize || 18) * sx * fontScale * (tr?.gy ?? 1)))
      const ins = e.textInset || { l: 7.2, t: 3.6, r: 7.2, b: 3.6 }
      const styp = String(e.shapType || '')
      const notch = Math.min(box.w * 0.42, box.h / 2)
      const extraL = styp === 'chevron' ? notch * 0.85 : 0
      const extraR = ['chevron', 'homePlate', 'rightArrow'].includes(styp) ? notch * 0.7 : 0
      const tx = box.x + X(Number(ins.l) || 0) + extraL, ty = box.y + Y(Number(ins.t) || 0)
      const tw = Math.max(10, box.w - X((Number(ins.l) || 0) + (Number(ins.r) || 0)) - extraL - extraR), th = Math.max(10, box.h - Y((Number(ins.t) || 0) + (Number(ins.b) || 0)))
      let yy = ty
      if (e.vAlign === 'mid' || e.vAlign === 'middle') {
        const needH = estLines(ht.text, fontSize, tw) * fontSize * Math.max(ht.lineHeight || 1.2, /[\u00C0-\u024F\u1EA0-\u1EF9]/.test(ht.text) ? 1.18 : 0)
        yy = ty + Math.max(0, Math.round((th - needH) / 2))
      }
      const dir = ['vert', 'eaVert', 'vert270', 'mongolianVert'].includes(String(e.textDirection || '')) ? 'vertical' as const : 'horizontal' as const
      const runs = ht.runs.filter(r => r.text)
      const styles = new Set(runs.filter(r => r.text !== '\n').map(r => `${r.color}|${r.fontSize}|${r.bold}|${r.italic}`))
      const richRuns = dir === 'horizontal' && runs.length >= 2 && styles.size >= 2 ? runs.map(r => r.text === '\n' ? { text: '\n' } : {
        text: r.text,
        color: r.color ? hexA(r.color).color : undefined,
        fontSize: Math.max(6, Math.round((r.fontSize || ht.fontSize || 18) * sx * fontScale * (tr?.gy ?? 1))),
        bold: r.bold, italic: r.italic, underline: r.underline,
        fontFamily: cleanFontName(r.fontFamily || ht.fontFamily),
      }) : undefined
      return [mkEl({
        type: 'text', text: ht.text, x: tx, y: yy, w: tw, h: th, rotate: box.rotate,
        fontSize, color: ht.color ? hexA(ht.color).color : '#1a1b23',
        opacity: (() => { const m = String(e.content || '').match(/color:\s*#([0-9a-f]{6})([0-9a-f]{2})/i); return m ? Math.max(0.05, parseInt(m[2], 16) / 255) : (ht.color ? hexA(ht.color).opacity : 1) })(),
        bold: ht.bold, italic: ht.italic, underline: ht.underline,
        fontFamily: cleanFontName(ht.fontFamily), align: ht.align, dir, wrap: e.wrap !== false, letterSpacing: (ht.runs.find(r => r.text.trim())?.letterSpacing || 0) * sx * fontScale,
        ...(richRuns ? { runs: richRuns } : {}),
        ...({ lineHeight: ht.lineHeight || 1.2 }),
      })]
    }
    const mapElRaw = (e: any, slideIdx: number, tr?: { ox: number; oy: number; gx: number; gy: number }): El[] => {
      const box = boxOf(e, tr)
      if (e.type === 'group' || e.type === 'diagram') {
        const kids: any[] = e.elements || []
        if (!kids.length) return []
        const gid = uid()
        // pptxtojson trả tọa độ con đã quy về hệ tọa độ của nhóm (bbox con = kích thước nhóm),
        // trừ hình xoay thò ra ngoài bbox. Co giãn theo bbox con sẽ bóp méo hình xoay (mũi tên che tiêu đề).
        let ntr: { ox: number; oy: number; gx: number; gy: number }
        if (e.type === 'diagram') {
          let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
          for (const k of kids) { minX = Math.min(minX, Number(k.left) || 0); minY = Math.min(minY, Number(k.top) || 0); maxX = Math.max(maxX, (Number(k.left) || 0) + (Number(k.width) || 0)); maxY = Math.max(maxY, (Number(k.top) || 0) + (Number(k.height) || 0)) }
          const bw = Math.max(1, maxX - minX), bh = Math.max(1, maxY - minY)
          const gx = (Number(e.width) || bw) / bw, gy = (Number(e.height) || bh) / bh
          ntr = { ox: (tr?.ox ?? 0) + (Number(e.left) || 0) * (tr?.gx ?? 1) - minX * gx * (tr?.gx ?? 1), oy: (tr?.oy ?? 0) + (Number(e.top) || 0) * (tr?.gy ?? 1) - minY * gy * (tr?.gy ?? 1), gx: gx * (tr?.gx ?? 1), gy: gy * (tr?.gy ?? 1) }
        } else {
          ntr = { ox: (tr?.ox ?? 0) + (Number(e.left) || 0) * (tr?.gx ?? 1), oy: (tr?.oy ?? 0) + (Number(e.top) || 0) * (tr?.gy ?? 1), gx: tr?.gx ?? 1, gy: tr?.gy ?? 1 }
        }
        return kids.flatMap(k => mapEl(k, slideIdx, ntr)).map(el => ({ ...el, groupId: gid, rotate: el.rotate + Math.round(Number(e.rotate) || 0) }))
      }
      if (e.type === 'image') {
        const q = e.name ? takeCrop(slideIdx, String(e.name)) : undefined
        const src = String(e.base64 || q?.src || '')
        if (!src) { unsupported++; return [] }
        const r = e.rect || {}
        const hasRect = ['l', 'r', 't', 'b'].some(k => Number(r[k]))
        const fr = q?.fr
        const box2 = fr ? { ...box, x: Math.round(box.x + fr.l * box.w), y: Math.round(box.y + fr.t * box.h), w: Math.max(4, Math.round(box.w * (1 - fr.l - fr.r))), h: Math.max(4, Math.round(box.h * (1 - fr.t - fr.b))) } : box
        // rect của pptxtojson đã là % (vd l=23.3); srcRect XML trong q là phân số (0.233).
        const cropPct = (rectV: any, qV: number | undefined) => clampCropN(hasRect ? (Number(rectV) || 0) : (qV || 0) * 100)
        return [mkEl({ type: 'image', src, ...box2, stretchImg: true, ...borderOf(e), cropLeft: cropPct(r.l, q?.l), cropRight: cropPct(r.r, q?.r), cropTop: cropPct(r.t, q?.t), cropBottom: cropPct(r.b, q?.b), link: String(e.link || '') })]
      }
      if (e.type === 'math') {
        if (e.picBase64) return [mkEl({ type: 'image', src: String(e.picBase64), ...box, stretchImg: true })]
        unsupported++; return []
      }
      if (e.type === 'table') {
        const cells: ReturnType<typeof htmlText>[][] = (e.data || []).map((row: any[]) => row.map(c => htmlText(String(c?.text || ''))))
        const rows = cells.map(row => row.map(c => c.text.trim()))
        if (!rows.length) { unsupported++; return [] }
        const sizes = cells.flat().map(c => c.fontSize).filter(Boolean).sort((a, b) => a - b)
        const cellFs = sizes.length ? sizes[Math.floor(sizes.length / 2)] : 14
        const norm = (arr: any[], n: number) => { const v = Array.from({ length: n }, (_, i) => Number(arr?.[i]) || 0); const sum = v.reduce((a, b) => a + b, 0); return sum > 0 ? v.map(x => Math.round(x / sum * 1000) / 10) : undefined }
        return [mkEl({
          type: 'table', rows, ...box,
          fontSize: Math.max(8, Math.round(cellFs * sx)), color: '#1a1b23',
          fill: (e.data?.[0]?.[0]?.fillColor && String(e.data[0][0].fillColor).length >= 7) ? hexA(String(e.data[0][0].fillColor)).color : '#0037b0',
          fontFamily: cleanFontName(cells.flat().find(c => c.fontFamily)?.fontFamily || ''),
          colWidths: norm(e.colWidths, rows[0]?.length || 0), rowHeights: norm(e.rowHeights, rows.length),
          cellFills: (e.data || []).map((row: any[]) => row.map(c => c?.fillColor && String(c.fillColor).length >= 7 ? hexA(String(c.fillColor)).color : '')),
          cellColors: cells.map(row => row.map(c => c.color ? hexA(c.color).color : '')),
          cellAligns: cells.map(row => row.map(c => c.align)),
          cellBold: cells.map(row => row.map(c => c.bold)),
        })]
      }
      if (e.type === 'chart') {
        const grp = e.chartType === 'comboChart' ? (e.groups || [])[0] : e
        const vals = grp?.data?.[0]?.values || []
        const data = vals.map((v: any) => ({ label: String(v.x ?? ''), value: Number(v.y) || 0 }))
        if (!data.length) { unsupported++; return [] }
        const kind = String(grp?.chartType || '').includes('pie') ? 'pie' : String(grp?.chartType || '').includes('doughnut') ? 'donut' : String(grp?.chartType || '').includes('line') ? 'line' : String(grp?.chartType || '').includes('area') ? 'area' : String(grp?.chartType || '').includes('radar') ? 'radar' : grp?.barDir === 'bar' ? 'hbar' : 'bar'
        return [mkEl({ type: 'chart', shape: kind, data, ...box })]
      }
      if (e.type === 'shape' || e.type === 'text') {
        const out: El[] = []
        if (['line', 'straightConnector1', 'bentConnector2', 'bentConnector3', 'curvedConnector2', 'curvedConnector3'].includes(String(e.shapType || ''))) {
          const bw2 = Math.max(1.5, (Number(e.borderWidth) || 1.5) * sx)
          const len = Math.round(Math.hypot(box.w, box.h))
          const ang = Math.round(Math.atan2((e.isFlipV ? -box.h : box.h), (e.isFlipH ? -box.w : box.w)) * 180 / Math.PI)
          const lineColor = e.borderColor ? hexA(e.borderColor).color : '#333333'
          const dashFill = e.borderType === 'dashed' || e.borderType === 'dotted' ? `repeating-linear-gradient(90deg, ${lineColor} 0 ${e.borderType === 'dotted' ? 4 : 18}px, transparent ${e.borderType === 'dotted' ? 4 : 18}px ${e.borderType === 'dotted' ? 10 : 30}px)` : lineColor
          out.push(mkEl({ type: 'shape', shape: 'line', x: Math.round(box.x + box.w / 2 - len / 2), y: Math.round(box.y + box.h / 2 - bw2 / 2), w: len, h: Math.round(bw2), rotate: ang + box.rotate, fill: dashFill, borderWidth: 0 }))
          const aq2 = arrowQueues?.get(slideIdx + ':' + String(e.name || '')); const ah = aq2 && aq2.length ? aq2.shift() : undefined
          if (ah && (ah.head || ah.tail)) {
            const hs = Math.max(10, Math.min(26, bw2 * 5))
            const x1 = box.x + (e.isFlipH ? box.w : 0), y1 = box.y + (e.isFlipV ? box.h : 0)
            const x2 = box.x + (e.isFlipH ? 0 : box.w), y2 = box.y + (e.isFlipV ? 0 : box.h)
            if (ah.tail) out.push(mkEl({ type: 'shape', shape: 'arrow', x: Math.round(x2 - hs / 2), y: Math.round(y2 - hs / 3), w: hs, h: Math.round(hs * 0.66), rotate: ang, fill: lineColor, borderWidth: 0 }))
            if (ah.head) out.push(mkEl({ type: 'shape', shape: 'arrow', x: Math.round(x1 - hs / 2), y: Math.round(y1 - hs / 3), w: hs, h: Math.round(hs * 0.66), rotate: ang + 180, fill: lineColor, borderWidth: 0 }))
          }
          return out
        }
        const f = fillOfParsed(e.fill)
        const isTextOnly = e.type === 'text'
        let shapeName = shapeMap[String(e.shapType || 'rect')] || ''
        let pts: ShapePt[] | undefined
        if (!shapeName || (e.path && !['rect', 'round', 'ellipse', 'circle'].includes(shapeName))) { pts = pathToPts(String(e.path || ''), e.pathViewBox); if (!shapeName) shapeName = 'rect' }
        if (shapeName === 'parallelogram' && e.isFlipH) shapeName = 'parallelogram2'
        if (shapeName === 'trapezoid' && e.isFlipV) shapeName = 'trapezoid2'
        const hasFill = !!f.fillSrc || (e.fill && e.fill.type !== 'color') || (e.fill?.type === 'color' && String(e.fill.value || '').toLowerCase() !== '#ffffff00' && String(e.fill.value || '') !== '')
        const bw = Number(e.borderWidth) || 0
        const crop = e.name ? takeCrop(slideIdx, String(e.name)) : undefined
        const fillSrc = f.fillSrc || crop?.src || ''
        const fr = crop?.fr
        if (!isTextOnly && fillSrc && ['rect', 'round'].includes(shapeName) && !pts) {
          const box2 = fr ? { ...box, x: Math.round(box.x + fr.l * box.w), y: Math.round(box.y + fr.t * box.h), w: Math.max(4, Math.round(box.w * (1 - fr.l - fr.r))), h: Math.max(4, Math.round(box.h * (1 - fr.t - fr.b))) } : box
          out.push(mkEl({ type: 'image', src: fillSrc, ...box2, stretchImg: true, opacity: f.opacity, ...borderOf(e), link: String(e.link || ''), cropLeft: clampCropN((crop?.l || 0) * 100), cropRight: clampCropN((crop?.r || 0) * 100), cropTop: clampCropN((crop?.t || 0) * 100), cropBottom: clampCropN((crop?.b || 0) * 100) }))
        } else if (!isTextOnly && (hasFill || fillSrc || bw > 0 || pts)) {
          const sxv = Math.max(0.05, 1 - (crop?.l || 0) - (crop?.r || 0)), syv = Math.max(0.05, 1 - (crop?.t || 0) - (crop?.b || 0))
          const dw = 1 - (fr?.l || 0) - (fr?.r || 0), dh = 1 - (fr?.t || 0) - (fr?.b || 0)
          const sizeX = dw / sxv, sizeY = dh / syv
          const zx = Math.round(100 * sizeX), zy = Math.round(100 * sizeY)
          const offX = (fr?.l || 0) - (crop?.l || 0) * sizeX, offY = (fr?.t || 0) - (crop?.t || 0) * sizeY
          const fx = Math.abs(1 - sizeX) > 0.001 ? Math.round(offX / (1 - sizeX) * 100) : 50
          const fy = Math.abs(1 - sizeY) > 0.001 ? Math.round(offY / (1 - sizeY) * 100) : 50
          out.push(mkEl({ type: 'shape', shape: shapeName, ...(pts ? { pts } : {}), ...box, fill: f.fill, fillSrc, fillZoom: zx, fillZoomY: zy, fillX: fx, fillY: fy, opacity: f.opacity, ...borderOf(e), shadow: !!e.shadow, link: String(e.link || '') }))
        }
        const tEls = textElOf(e, box, tr, slideIdx)
        if (isTextOnly && e.fill?.type === 'color' && String(e.fill.value || '') !== '' && !/#ffffff00$/i.test(String(e.fill.value))) {
          // Textbox có nền màu (thanh tiêu đề): vẽ nền đủ khung gốc sau chữ,
          // tô highlight phần inset sẽ làm thanh ngắn/thấp hơn bản gốc.
          out.push(mkEl({ type: 'shape', shape: shapeName || 'rect', ...box, fill: f.fill, opacity: f.opacity, ...borderOf(e), link: String(e.link || '') }))
        }
        if (tEls.length) out.push(...tEls)
        else if (/slide number/i.test(String(e.name || ''))) out.push(mkEl({ type: 'text', text: String(slideIdx + 1), ...box, fontSize: Math.max(8, Math.round(12 * sx)), color: '#666666', align: 'right' }))
        if (!out.length && String(e.content || '').replace(/<[^>]+>|&nbsp;/g, '').trim()) unsupported++
        return out
      }
      unsupported++
      return []
    }
    const mapEl = (e: any, slideIdx: number, tr?: { ox: number; oy: number; gx: number; gy: number }): El[] => {
      const els = mapElRaw(e, slideIdx, tr)
      const ord = Number(e?.order)
      if (Number.isFinite(ord)) els.forEach((el, i) => { if ((el as any)._ord === undefined) (el as any)._ord = ord + i * 0.001 })
      return els
    }
    const transMap = (t: any): Transition => {
      const v = String(t?.type || '').toLowerCase()
      for (const k of ['fade', 'push', 'wipe', 'zoom', 'split', 'cover', 'uncover', 'blinds', 'checker', 'circle', 'diamond', 'dissolve', 'wheel', 'wedge']) if (v.includes(k)) return k === 'checker' ? 'checker' : k
      return 'none'
    }
    const out: Slide[] = []
    const parsedSlides: any[] = parsed?.slides || []
    parsedSlides.forEach((ps: any, idx: number) => {
      const els: El[] = []
      for (const le of ps.layoutElements || []) for (const el of mapEl(le, idx)) { (el as any)._layout = true; els.push(el) }
      for (const e of ps.elements || []) els.push(...mapEl(e, idx))
      // Chữ layout trùng hệt chữ trên slide (tiêu đề bìa 01 nằm cả ở layout lẫn slide):
      // bỏ bản layout, giữ bản slide đúng vị trí/cỡ gốc, tránh nhân đôi master trên bìa.
      const normTxt = (t: string) => t.replace(/\s+/g, '').trim()
      const slideTexts = new Set(els.filter(e => !(e as any)._layout && e.type === 'text').map(e => normTxt(e.text)).filter(t => t.length >= 4))
      for (let i = els.length - 1; i >= 0; i--) { const e = els[i]; if ((e as any)._layout && e.type === 'text' && slideTexts.has(normTxt(e.text))) els.splice(i, 1) }
      // Ảnh đã có trong dữ liệu parse (theo đường dẫn media) thì không chèn lại bản khôi phục.
      const parsedRefs = new Set<string>()
      const collectRefs = (e: any) => {
        if (e?.ref) parsedRefs.add(String(e.ref))
        if (e?.fill?.value?.ref) parsedRefs.add(String(e.fill.value.ref))
        for (const k of e?.elements || []) collectRefs(k)
      }
      for (const e of [...(ps.layoutElements || []), ...(ps.elements || [])]) collectRefs(e)
      const slideOrds = els.map(e => (e as any)._ord).filter((v: any) => typeof v === 'number' && v >= 0)
      const ordMin = slideOrds.length ? Math.min(...slideOrds) : 0, ordMax = slideOrds.length ? Math.max(...slideOrds) : 0
      for (const pic of recoveredPics.get(idx) || []) {
        if (pic.parts.some(part => parsedRefs.has(part))) continue
        const px = X(pic.x), py = Y(pic.y), pw = SW(pic.w), ph = SH(pic.h)
        const dup = els.some(e => e.type === 'image' && Math.abs(e.x - px) < 6 && Math.abs(e.y - py) < 6 && Math.abs(e.w - pw) < 10 && Math.abs(e.h - ph) < 10)
        if (dup) continue
        const el = mkEl({ type: 'image', src: pic.src, x: px, y: py, w: pw, h: ph, stretchImg: true, cropLeft: pic.crop?.l || 0, cropRight: pic.crop?.r || 0, cropTop: pic.crop?.t || 0, cropBottom: pic.crop?.b || 0 })
        ;(el as any)._ord = pic.layout ? -1e9 + pic.frac : ordMin + pic.frac * Math.max(1, ordMax - ordMin); if (pic.layout) (el as any)._layout = true
        els.push(el)
      }
      const seenImg = new Set<string>()
      for (let i = els.length - 1; i >= 0; i--) {
        const e = els[i]
        if (e.type !== 'image' || !e.src) continue
        const key = [e.x, e.y, e.w, e.h, e.rotate, e.src.length, e.src.slice(0, 64)].join('|')
        if (seenImg.has(key)) els.splice(i, 1); else seenImg.add(key)
      }
      // Ảnh tràn mép slide một ít (logo header/footer master): dịch vào trong slide,
      // giữ nguyên kích thước/tỉ lệ để không bị canvas cắt đáy/đỉnh, không bóp méo.
      for (const e of els) {
        if (e.rotate) continue
        // Ảnh tràn mép ít (logo header/footer master): thu nhỏ tại chỗ cho trọn trong slide,
        // giữ nguyên vị trí neo. Dịch cả ảnh lên sẽ cắt qua đường kẻ footer/header,
        // để lại mảnh logo vỡ dưới đường kẻ; thu tại chỗ thì dải logo hiện trọn.
        if (e.type === 'image') {
          // Dải logo footer master (ảnh sprite lặp mảnh, tràn đáy): chỉ hiện motif đầu tiên
          // trọn vẹn trong canvas, không để cả dải mảnh vỡ chồng dưới đường kẻ footer.
          if (e.y > H * 0.85 && e.w > e.h * 3 && e.y + e.h >= H - 8) {
            e.cropRight = Math.max(e.cropRight || 0, 82); e.w = Math.max(24, Math.round(e.w * 0.18))
            if (e.y + e.h > H - 4) { const nh = H - 4 - e.y; e.w = Math.max(20, Math.round(e.w * nh / e.h)); e.h = nh }
            continue
          }
          const bleedB = e.y + e.h - H, bleedT = -e.y, bleedR = e.x + e.w - W, bleedL = -e.x
          if (bleedB > 0 && bleedB <= e.h * 0.25 && e.y > 0) { const nh = H - e.y; e.w = Math.max(4, Math.round(e.w * nh / e.h)); e.h = nh; continue }
          if (bleedT > 0 && bleedT <= e.h * 0.25) { const nh = e.h - bleedT; e.w = Math.max(4, Math.round(e.w * nh / e.h)); e.h = nh; e.y = 0; continue }
          if (bleedR > 0 && bleedR <= e.w * 0.25 && e.x > 0) { const nw = W - e.x; e.h = Math.max(4, Math.round(e.h * nw / e.w)); e.w = nw; continue }
          if (bleedL > 0 && bleedL <= e.w * 0.25) { const nw = e.w - bleedL; e.h = Math.max(4, Math.round(e.h * nw / e.w)); e.w = nw; e.x = 0; continue }
        }
        // Phần tử master/footer tràn mép ít (bleed theo thiết kế gốc): dịch trọn vào slide,
        // không để thò ra ngoài canvas. Áp mọi loại (ảnh/chữ/hình), tràn tới 40% kích thước.
        if (e.y < 0 && -e.y <= Math.max(24, e.h * 0.9)) e.y = 3
        if (e.y + e.h > H && e.y > H * 0.72) { e.y = Math.max(0, H - e.h - 6); if (e.y + e.h > H - 6) { const sc = (H - 6) / (e.y + e.h); e.h = Math.round(e.h * sc); e.w = Math.round(e.w * sc); e.y = H - e.h - 6 } }
        else if (e.y + e.h > H && e.y + e.h - H <= Math.max(24, e.h * 0.9)) e.y = Math.max(0, H - e.h - 6)
        if (e.x < 0 && -e.x <= Math.max(24, e.w * 0.9)) e.x = 0
        if (e.x + e.w > W && e.x + e.w - W <= Math.max(24, e.w * 0.9)) e.x = Math.max(0, W - e.w)
      }
      // Thứ tự lớp đúng như file gốc: layout/master ở dưới, phần tử slide theo order XML.
      // Master/layout luôn dưới nội dung slide (nền trắng master không chồng lên chữ slide);
      // chữ layout (tiêu đề/slogan/footer) nằm trên nền master nhưng dưới phần tử slide.
      const keyed = els.map((e, i) => ({ e, k: ((e as any)._layout ? (e.type === 'text' ? -2e9 : -3e9) : 0) + (typeof (e as any)._ord === 'number' ? (e as any)._ord : i), i }))
      keyed.sort((a, b) => a.k - b.k || a.i - b.i)
      els.splice(0, els.length, ...keyed.map(t => t.e))
      // Chữ bị hình/ảnh đặc vẽ sau che gần hết (vd nhãn R&D trong nhóm LAB slide 4):
      // nâng chữ lên ngay trên hình che, giữ nguyên vị trí/kích thước.
      for (let i = 0; i < els.length; i++) {
        const t = els[i]
        // Chữ layout/master bị nền bìa che là đúng thiết kế (bìa không hiện header/footer),
        // nâng lên sẽ nhân đôi/chồng bìa. Chữ trùng hệt chữ khác phía trên cũng không nâng.
        if (t.type !== 'text' || !t.text.trim() || (t as any)._layout) continue
        if (els.some((o, j) => j > i && o.type === 'text' && o.text.replace(/\s+/g, '') === t.text.replace(/\s+/g, ''))) continue
        let cover = -1
        for (let j = i + 1; j < els.length; j++) {
          const c = els[j]
          if ((c.type !== 'shape' && c.type !== 'image') || c.rotate || (c.opacity ?? 1) < 0.92) continue
          if (c.type === 'shape' && (!c.fill || c.fill === 'transparent' || /00$/.test(c.fill))) continue
          const ix = Math.max(0, Math.min(t.x + t.w, c.x + c.w) - Math.max(t.x, c.x))
          const iy = Math.max(0, Math.min(t.y + t.h, c.y + c.h) - Math.max(t.y, c.y))
          if (ix * iy >= t.w * t.h * 0.8) cover = j
        }
        if (cover > i) { els.splice(i, 1); els.splice(cover, 0, t); i-- }
      }
      for (const e of els) { delete (e as any)._ord; delete (e as any)._layout }
      const bgF = fillOfParsed(ps.fill)
      const titleElFound = els.find(e => e.type === 'text' && e.text.trim() && e.fontSize >= 24)
      const title = titleElFound ? titleElFound.text.split('\n')[0].slice(0, 60) : 'Slide ' + (idx + 1)
      const notes = String(ps.note || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
      const s = mkSlide(title, bgF.fillSrc ? '#ffffff' : bgF.fill, els)
      s.hideMaster = true // layout/master của file gốc đã nằm trong els, không vẽ master mặc định đè lên (logo footer lặp)
      s.bgImage = bgF.fillSrc || ''
      s.transition = transMap(ps.transition)
      s.notes = notes
      out.push(s)
    })
    // Slide nào thiếu số trang (layout không trả placeholder) thì bổ sung theo vị trí số trang của slide khác.
    const numBox = out.flatMap(s => s.els).find(e => e.type === 'text' && /^\d{1,3}$/.test(e.text.trim()) && e.y > H * 0.85)
    if (numBox) out.forEach((s, idx) => {
      const has = s.els.some(e => e.type === 'text' && e.text.trim() === String(idx + 1) && e.y > H * 0.85)
      if (!has && (parsedSlides[idx]?.layoutElements?.length || 0) > 0) s.els.push(mkEl({ type: 'text', text: String(idx + 1), x: numBox.x, y: numBox.y, w: numBox.w, h: numBox.h, fontSize: numBox.fontSize, color: numBox.color, fontFamily: numBox.fontFamily, align: 'right' }))
    })
    // Nén ảnh nhập vào để bản lưu tự động không vượt bộ nhớ trình duyệt.
    const shrinkImg = (src: string): Promise<string> => new Promise(res => {
      if (!src.startsWith('data:image/') || src.length < 60000) return res(src)
      const img = new Image()
      img.onload = () => {
        try {
          const maxD = 1024, sc = Math.min(1, maxD / Math.max(img.naturalWidth, img.naturalHeight))
          const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * sc)); c.height = Math.max(1, Math.round(img.naturalHeight * sc))
          const ctx = c.getContext('2d'); if (!ctx) return res(src)
          ctx.drawImage(img, 0, 0, c.width, c.height)
          const isPng = src.startsWith('data:image/png')
          let hasAlpha = false
          if (isPng) { try { const d = ctx.getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 64) { if (d[i] < 250) { hasAlpha = true; break } } } catch { hasAlpha = true } }
          let outJ = hasAlpha ? c.toDataURL('image/webp', 0.85) : c.toDataURL('image/jpeg', 0.8)
          if (hasAlpha && !outJ.startsWith('data:image/webp')) outJ = c.toDataURL('image/png')
          res(isPng && !hasAlpha && outJ.length > src.length * 0.6 ? c.toDataURL('image/png') : outJ)
        } catch { res(src) }
      }
      img.onerror = () => res(src)
      img.src = src
    })
    const imgCache = new Map<string, string>()
    const shrinkCached = async (src: string) => { if (!imgCache.has(src)) imgCache.set(src, await shrinkImg(src)); return imgCache.get(src)! }
    for (const s of out) {
      if (s.bgImage) s.bgImage = await shrinkCached(s.bgImage)
      for (const e of s.els) { if (e.src) e.src = await shrinkCached(e.src); if (e.fillSrc) e.fillSrc = await shrinkCached(e.fillSrc) }
    }
    if (!out.length) throw new Error('Không đọc được slide nào trong file.')
    pushHistory()
    const keptOld = openInNewTab(file.name.replace(/\.pptx$/i, ''))
    clearIssues(); slides.value = out; cur.value = 0; selId.value = ''
    resetMasters()
    slides.value.forEach(s => { s.hideMaster = true })
    deckTitle.value = file.name.replace(/\.pptx$/i, ''); origPptxBuf = buf; origPptxSnap = JSON.stringify(slides.value)
    syncTab()
    const r = sizeW / sizeH
    deckRatio.value = Math.abs(r - 4/3) < 0.08 ? '4:3' : Math.abs(r - 16/10) < 0.08 ? '16:10' : Math.abs(r - 1) < 0.08 ? '1:1' : '16:9'
    flash(`Đã mở PPTX gồm ${out.length} slide (chữ, hình, ảnh, bảng).` + (keptOld ? ' Bài cũ vẫn ở tab bên cạnh.' : '') + (unsupported ? ` Có ${unsupported} phần tử chưa đọc được (video/âm thanh/hiệu ứng phức tạp) nên layout có thể khác bản gốc.` : ''))
  } catch (err) {
    flash('Mở PPTX thất bại: ' + (err instanceof Error ? err.message : 'lỗi không rõ'))
  } finally { pptxBusy.value = false }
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
    const keptOldW = openInNewTab(file.name.replace(/\.docx$/i, ''))
    slides.value = out.length ? out : deckFromOutline(file.name, [{ title: 'Nội dung', bullets: paras.slice(0, 4).map(p => p.text) }])
    resetMasters()
    deckTitle.value = file.name.replace(/\.docx$/i, ''); cur.value = 0; selId.value = ''
    syncTab()
    flash('Đã nhập Word thành ' + slides.value.length + ' slide (tiêu đề Heading 1 thành slide mới).' + (keptOldW ? ' Bài cũ vẫn ở tab bên cạnh.' : ''))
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

const libraryImages = ['img/hero-office.svg','img/slide-card.webp','img/word-card.svg','img/excel-card.svg']
function download(name:string, blob:Blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();URL.revokeObjectURL(a.href)}
function exportPptist(){download((deckTitle.value||'bai-thuyet-trinh')+'.pptist',new Blob([JSON.stringify({app:'Office Tiếng Việt',format:'PPTIST',title:deckTitle.value,slides:slides.value,ratio:deckRatio.value,masters:masters.value,defaultLayoutId:defaultLayoutId.value},null,2)],{type:'application/json'}));flash('Đã xuất file PPTIST.')}
function designFix(){pushHistory();slides.value.forEach(s=>{s.els.forEach(e=>{e.x=Math.max(24,Math.min(W-e.w-24,e.x));e.y=Math.max(24,Math.min(H-e.h-24,e.y));if(e.type==='text'&&e.fontSize>=40){e.bold=true}if(e.type==='text'&&e.fontSize<18)e.fontSize=20})});flash('AI sửa thiết kế một chạm: đã căn khung an toàn, chữ chính đậm lớn, chữ phụ dễ đọc. Ctrl+Z hoàn tác.')}
function saveVersion(){versions.value.unshift({at:new Date().toLocaleString('vi-VN'),title:deckTitle.value,data:snapshot()});versions.value=versions.value.slice(0,20);void idbSet('versions', JSON.parse(JSON.stringify(versions.value)));flash('Đã lưu phiên bản.')}
function restoreVersion(i:number){pushHistory();restore(versions.value[i].data);dialog.value='';flash('Đã khôi phục phiên bản.')}
function findReplace(){if(!findText.value.trim()){flash('Nhập chữ cần tìm trước.');return}pushHistory();let n=0;slides.value.forEach(s=>{s.title=s.title.split(findText.value).join(replaceText.value);s.notes=s.notes.split(findText.value).join(replaceText.value);s.els.forEach(e=>{n+=e.text.split(findText.value).length-1;e.text=e.text.split(findText.value).join(replaceText.value)})});if(n)dialog.value='';flash(n?'Đã thay '+n+' chỗ.':'Không tìm thấy chỗ nào để thay.')}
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
  }catch(e:any){driveStatus.value='Drive: chưa kết nối';if(!silent)flash(e?.message||'Lưu Drive thất bại.')}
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
    const text=await r.text();pushHistory();const keptOldD=openInNewTab(f.name.replace(/\.pptist$/i,''));restore(text);syncTab()
    localStorage.setItem('office-drive-file-id',f.id);dialog.value=''
    driveStatus.value='Đã lưu Drive';flash('Đã mở từ Drive: '+f.name+(keptOldD?' Bài cũ vẫn ở tab bên cạnh.':''))
  }catch(e:any){flash(e?.message||'Mở file Drive thất bại.')}
}

async function translateDeck(to:string){const src=to==='ja'?'vi':'ja';const orig=JSON.parse(JSON.stringify(slides.value));if(!orig.length){flash('Chưa có slide để dịch.');return}pushHistory();flash('Đang dịch…');const tr=async(t:string)=>{if(!t||!t.trim())return t;try{const r=await fetch('https://api.mymemory.translated.net/get?q='+encodeURIComponent(t.slice(0,450))+'&langpair='+src+'|'+to);const j=await r.json();return j?.responseData?.translatedText||t}catch{return t}};try{const out:any[]=[];for(const sl of orig){out.push(sl);const allText=(sl.title||'')+sl.els.map((e:any)=>e.text||'').join(' ');if(to==='ja'&&/[\u3040-\u30ff]/.test(allText))continue;if(to==='vi'&&!/[\u3040-\u30ff]/.test(allText))continue;const c=JSON.parse(JSON.stringify(sl));c.id='s'+Date.now()+Math.random().toString(36).slice(2,7);c.title=await tr(c.title||'');for(const e of c.els){if(e.text){const o=e.text.length;e.text=(e.type==='table'||e.type==='chart')?(await Promise.all(e.text.split('\n').map(async (line: string)=>{const parts=line.split('|');for(let i=0;i<parts.length;i++){const seg=parts[i].trim();const m=seg.match(/^(.*?)(:\s*[\d.,]+)?$/);parts[i]=' '+(await tr(m?.[1]||seg))+(m?.[2]||'')+' '}return parts.join('|')}))).join('\n'):await tr(e.text);if(e.text.length>o&&e.fontSize)e.fontSize=Math.max(10,Math.round(e.fontSize*Math.sqrt(o/e.text.length)))}}for(const e of c.els){if(e.rows?.length)for(const row of e.rows)for(let i=0;i<row.length;i++)row[i]=await tr(row[i]);if(e.data?.length)for(const d of e.data)d.label=await tr(d.label)}out.push(c)}slides.value=out;flash('Đã dịch, slide dịch nằm ngay dưới slide gốc.')}catch{flash('Dịch thất bại, thử lại sau.')}}
function imageToLayout(){const img=slide.value.els.find(e=>e.type==='image');pushHistory();applyLayout(img?'two':'bullets');flash('Đã dựng lại bố cục từ nội dung/ảnh hiện tại.')}
function resetSlide(){pushHistory();slide.value.els=[];slide.value.bg='#ffffff';slide.value.bgImage='';selId.value='';flash('Đã đặt lại slide.')}
function newDeck(){syncTab();const id='d'+Date.now();deckTabs.value.push({id,title:'Bài thuyết trình chưa đặt tên',data:null});activeDeckId.value=id;slides.value=defaultDeck();deckTitle.value='Bài thuyết trình chưa đặt tên';cur.value=0;selId.value='';flash('Đã tạo bài mới 1 slide trống. Bài cũ vẫn ở tab bên cạnh.');nextTick(()=>{deckTitleRef.value?.focus();deckTitleRef.value?.select()})}
function confirmNewDeck(){dialog.value='';newDeck()}
function tagSlide(){slide.value.title=slideTag.value||slide.value.title;dialog.value='';flash('Đã gắn nhãn: '+slide.value.title)}
function cropSelected(){const e=selected.value;if(!e||(e.type!=='image'&&e.type!=='shape')){flash('Chọn một ảnh hoặc hình trước rồi bấm cắt.');return}showPanel.value=true;panelTab.value='style';flash('Kéo 4 thanh trượt Cắt hình ở cột phải để cắt trên / dưới / trái / phải.')}
function addLibraryImage(u:string){dialog.value='';addEl(mkEl({type:'image',src:u,x:300,y:160,w:360,h:203}))}
function addMediaFile(ev:Event,kind:string){const f=(ev.target as HTMLInputElement).files?.[0];if(!f)return;const r=new FileReader();r.onload=()=>addEl(mkEl({type:'media',shape:kind,src:String(r.result),x:180,y:100,w:600,h:kind==='video'?338:70}));r.readAsDataURL(f)}
function addMediaUrl(){urlInput.value='';dialog.value='mediaUrl'}
function submitMediaUrl(){const u=urlInput.value.trim();if(!/^https?:\/\//.test(u)){flash('Link chưa đúng, cần bắt đầu bằng https://');return}dialog.value='';addEl(mkEl({type:'media',shape:/\.(mp3|wav|ogg)(\?|$)/i.test(u)?'audio':'video',src:u,x:180,y:100,w:600,h:/\.(mp3|wav|ogg)(\?|$)/i.test(u)?70:338}))}
function addLatex(){latexInput.value='';dialog.value='latex'}
function submitLatex(){const f=latexInput.value.trim();if(!f){flash('Nhập công thức trước.');return}dialog.value='';addFormula(f)}
function fillShapeImage(ev: Event) { const f = (ev.target as HTMLInputElement).files?.[0]; const e = selected.value; if (!f || !e) return; const r = new FileReader(); r.onload = () => { pushHistory(); e.fillSrc = String(r.result); flash('Đã chèn hình vào shape.') }; r.readAsDataURL(f) }
function mergeShapes() {
  const shapes = slide.value.els.filter(e => e.type === 'shape' && !e.locked && selIds.value.includes(e.id))
  if (shapes.length < 2) { flash('Chọn ít nhất 2 hình chưa khóa (Shift+bấm) rồi hợp nhất.'); return }
  pushHistory()
  const ext = (e: El) => { const xs=[0,100], ys=[0,100]; (e.pts||[]).forEach(pt=>{xs.push(pt.x,pt.cx1??pt.x,pt.cx2??pt.x);ys.push(pt.y,pt.cy1??pt.y,pt.cy2??pt.y)}); return {x1:e.x+e.w*Math.min(...xs)/100,x2:e.x+e.w*Math.max(...xs)/100,y1:e.y+e.h*Math.min(...ys)/100,y2:e.y+e.h*Math.max(...ys)/100} }
  const bs = shapes.map(ext)
  const x = Math.min(...bs.map(b=>b.x1)), y = Math.min(...bs.map(b=>b.y1))
  const w = Math.max(...bs.map(b=>b.x2)) - x, h = Math.max(...bs.map(b=>b.y2)) - y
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
  const multi = slide.value.els.filter(x => x.type === 'shape' && selIds.value.includes(x.id))
  if (multi.length >= 2) {
    pushHistory()
    const bottom = multi[0], top = multi[multi.length - 1]
    const polyOf = (e: El) => {
      const cx = e.x + e.w / 2, cy = e.y + e.h / 2, a = (e.rotate || 0) * Math.PI / 180
      const raw: number[][] = ['circle', 'ellipse', 'oval'].includes(e.shape)
        ? Array.from({ length: 64 }, (_, i) => { const t = i / 64 * Math.PI * 2; return [cx + e.w / 2 * Math.cos(t), cy + e.h / 2 * Math.sin(t)] })
        : (e.pts?.length ? e.pts.map(pt => [e.x + pt.x / 100 * e.w, e.y + pt.y / 100 * e.h])
        : clipPts(e.shape).length ? clipPts(e.shape).map(pt => [e.x + pt.x / 100 * e.w, e.y + pt.y / 100 * e.h])
        : [[e.x, e.y], [e.x + e.w, e.y], [e.x + e.w, e.y + e.h], [e.x, e.y + e.h]])
      return raw.map(([x, y]) => {
        const dx = x - cx, dy = y - cy
        return { x: cx + dx * Math.cos(a) - dy * Math.sin(a), y: cy + dx * Math.sin(a) + dy * Math.cos(a) }
      })
    }
    type Pt = { x: number, y: number }
    const clipHalf = (poly: Pt[], a: Pt, b: Pt, keepLeft: boolean) => {
      const out: Pt[] = []
      const side = (p: Pt) => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)
      for (let i = 0; i < poly.length; i++) {
        const cur = poly[i], prev = poly[(i + poly.length - 1) % poly.length]
        const dc = side(cur), dp = side(prev)
        const inC = keepLeft ? dc >= 0 : dc <= 0, inP = keepLeft ? dp >= 0 : dp <= 0
        if (inC !== inP) { const t = dp / (dp - dc); out.push({ x: prev.x + (cur.x - prev.x) * t, y: prev.y + (cur.y - prev.y) * t }) }
        if (inC) out.push(cur)
      }
      return out
    }
    const topPoly = polyOf(top)
    // Hình trên (đỏ) cắt hình dưới (xanh): xanh trừ đỏ, chia theo từng cạnh của hình đỏ.
    let rest = polyOf(bottom)
    const cutPieces: Pt[][] = []
    for (let i = 0; i < topPoly.length; i++) {
      const a = topPoly[i], b = topPoly[(i + 1) % topPoly.length]
      const outside = clipHalf(rest, a, b, false)
      if (outside.length >= 3) cutPieces.push(outside)
      rest = clipHalf(rest, a, b, true)
      if (rest.length < 3) break
    }
    const pieces: El[] = cutPieces.map(poly => {
      const x = Math.min(...poly.map(p => p.x)), y = Math.min(...poly.map(p => p.y))
      const w = Math.max(...poly.map(p => p.x)) - x, h = Math.max(...poly.map(p => p.y)) - y
      return mkEl({ ...bottom, id: uid(), shape: 'rect', parts: [], rotate: 0, borderWidth: 0, x, y, w, h,
        pts: poly.map(p => ({ x: w ? (p.x - x) / w * 100 : 0, y: h ? (p.y - y) / h * 100 : 0 })) })
    })
    const idx = Math.min(...multi.map(x => slide.value.els.indexOf(x)))
    slide.value.els = slide.value.els.filter(x => !multi.includes(x))
    // Gộp các mảnh thành MỘT hình duy nhất: chỉ chỗ bị đè bị cắt, phần còn lại nguyên khối.
    const bx = Math.min(...pieces.map(x => x.x)), by = Math.min(...pieces.map(x => x.y))
    const bw = Math.max(...pieces.map(x => x.x + x.w)) - bx, bh = Math.max(...pieces.map(x => x.y + x.h)) - by
    const merged = mkEl({ ...bottom, id: uid(), shape: 'merged', x: bx, y: by, w: bw, h: bh, rotate: 0, borderWidth: 0,
      parts: pieces.map(x => mkEl({ ...x, x: (x.x - bx) / bw, y: (x.y - by) / bh, w: x.w / bw, h: x.h / bh })) })
    slide.value.els.splice(idx, 0, merged, top)
    selIds.value = [merged.id]; selId.value = merged.id
    flash('Đã lấy hình trên cắt chỗ bị đè của hình dưới, phần còn lại nguyên một khối.')
    return
  }
  const e = selected.value
  if (!e || e.type !== 'shape') { flash('Chọn một hình rồi bấm Chia nhỏ.'); return }
  if (e.shape !== 'merged' || !e.parts?.length) {
    pushHistory()
    const idx = slide.value.els.indexOf(e)
    const left = mkEl({ ...e, id: uid(), w: Math.round(e.w / 2) })
    const right = mkEl({ ...e, id: uid(), x: e.x + Math.round(e.w / 2), w: e.w - Math.round(e.w / 2) })
    slide.value.els.splice(idx, 1, left, right)
    selIds.value = [left.id, right.id]; selId.value = right.id
    flash('Đã chia hình thành 2 nửa trái / phải.')
    return
  }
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
function checkDeck() {
  const found: { slide: number; text: string }[] = []
  const seen = new Set<string>()
  const add = (i: number, label: string, msg: string) => {
    const key = i + '|' + msg
    if (seen.has(key) || found.length >= 60) return
    seen.add(key); found.push({ slide: i, text: label + msg })
  }
  slides.value.forEach((s, i) => {
    const label = `Slide ${i + 1} (${s.title}): `
    if (!s.els.length) { add(i, label, 'slide trống.'); return }
    for (const e of s.els) {
      // Bleed master/footer tràn mép ít là thiết kế gốc, chỉ báo khi tràn rõ (>24px).
      if (e.x < -60 || e.y < -60 || e.x + e.w > W + 60 || e.y + e.h > H + 60)
        add(i, label, typeName(e.type) + ' nằm ngoài khung slide.')
      if (e.type === 'text' && e.text.trim()) {
        if (e.fontSize < 8 && e.y > 70 && e.y < H - 70) add(i, label, 'có chữ rất nhỏ (' + e.fontSize + 'px), khó đọc khi trình chiếu.')
        const fs2 = fitFontSize(e)
        const charsPerLine = Math.max(8, e.w / (fs2 * 0.52))
        const lines = e.text.split('\n').reduce((sum, l) => sum + Math.max(1, Math.ceil(l.length / charsPerLine)), 0)
        if (e.y > 70 && e.y < H - 70 && lines * fs2 * (e.lineHeight || 1.12) > e.h * 1.9 + 24)
          add(i, label, 'chữ có thể tràn hộp: “' + e.text.slice(0, 36) + '…”')
        const runColors = (e.runs || []).map(r => (r.color || '').toLowerCase()).filter(Boolean)
        if (!e.highlight && e.color.toLowerCase() === s.bg.toLowerCase() && !runColors.some(c => c !== s.bg.toLowerCase()))
          add(i, label, 'màu chữ trùng màu nền, sẽ không đọc được.')
      }
      if (e.type === 'image' && !e.src) add(i, label, 'ảnh thiếu nguồn.')
    }
    // Chồng chéo: chỉ chữ đè chữ đáng kể (>35% hộp nhỏ hơn) mới là lỗi thật;
    // chữ trên hình/ảnh/bảng là bố cục bình thường, không báo giả.
    const texts = s.els.filter(e => e.type === 'text' && e.text.trim() && !e.rotate && e.fontSize >= 12 && e.y > 70 && e.y < H - 90)
    for (let a = 0; a < texts.length; a++) for (let b = a + 1; b < texts.length; b++) {
      const e = texts[a], o = texts[b]
      const iw = Math.min(e.x + e.w, o.x + o.w) - Math.max(e.x, o.x)
      const ih = Math.min(e.y + e.h, o.y + o.h) - Math.max(e.y, o.y)
      if (iw > 8 && ih > 8 && iw * ih > 0.6 * Math.min(e.w * e.h, o.w * o.h))
        add(i, label, 'hai hộp chữ chồng chéo nhau: “' + e.text.slice(0, 24) + '…” / “' + o.text.slice(0, 24) + '…”')
    }
  })
  issues.value = found; checked.value = true; panelTab.value = 'design'; showPanel.value = true
  flash(found.length ? `Kiểm tra xong: ${found.length} điểm cần xem ở cột phải, bấm từng dòng để tới slide đó.` : 'Kiểm tra xong: không phát hiện lỗi rõ ràng.')
}
function printPdf() { openMenu.value=''; dialog.value=''; ctx.value=null; closeMasterEdit(); save(); flash('Trong hộp in, chọn “Lưu dưới dạng PDF”.'); window.setTimeout(() => window.print(), 150) }
function enterPresent() { present.value = true; document.documentElement.requestFullscreen?.().catch(() => {}) }
function exitPresent() { present.value = false; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}) }
function startPresent() { closeMasterEdit(); cur.value = 0; enterPresent() }
function toggleFullscreen() { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else document.documentElement.requestFullscreen().catch(() => flash('Trình duyệt không cho mở toàn màn hình.')) }
function presentNext() { if (cur.value < slides.value.length - 1) cur.value++; else exitPresent() }
function presentPrev() { if (cur.value > 0) cur.value-- }

function onKey(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement)?.tagName
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target as HTMLElement)?.isContentEditable
  if (present.value) {
    if (e.key === 'Escape') exitPresent()
    else if (['ArrowRight', 'ArrowDown', ' ', 'PageDown'].includes(e.key)) { e.preventDefault(); presentNext() }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) presentPrev()
    return
  }
  if (typing) return
  const mod = e.ctrlKey || e.metaKey
  const k = e.key.toLowerCase()
  if (e.key === 'Escape' && masterMode.value && !ctx.value && !drawKind.value) { closeMasterEdit() }
  else if (e.key === 'Escape' && (openMenu.value || dialog.value)) { openMenu.value=''; dialog.value='' }
  else if (e.key === 'Escape') { ctx.value = null; selId.value = ''; allSel.value = false; const ed = slide.value.els.find(x => x.id === editingId.value); if (ed?.type === 'shape') editingId.value = ''; if (drawKind.value) { drawKind.value = ''; flash('Đã hủy vẽ hình.') } }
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
  else if (mod && k === 'g' && e.shiftKey) { e.preventDefault(); ungroupElements() }
  else if (mod && k === 'g') { e.preventDefault(); groupElements() }
  else if (mod && e.key === 'ArrowUp' && selected.value) { e.preventDefault(); if (e.shiftKey) layerTo(1); else layer(1) }
  else if (mod && e.key === 'ArrowDown' && selected.value) { e.preventDefault(); if (e.shiftKey) layerTo(-1); else layer(-1) }
  else if (e.key === 'Enter' && thumbFocus.value && !selected.value) { e.preventDefault(); addSlide() }
  else if ((e.key === 'Delete' || e.key === 'Backspace') && editingId.value && selPt.value >= 0) { const ed = slide.value.els.find(x => x.id === editingId.value); if (ed?.pts && ed.pts.length > 3) { pushHistory(); ed.pts.splice(selPt.value, 1); selPt.value = -1; flash('Đã xóa node.') } else flash('Hình cần ít nhất 3 node.') }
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
onMounted(() => { addEventListener('keydown', onKey); document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && present.value) present.value = false }); autoSaveTimer = window.setInterval(autoSaveTick, 30000); addEventListener('beforeunload', autoSaveNow); void loadFromIdb() })
onBeforeUnmount(() => { removeEventListener('keydown', onKey); window.clearInterval(autoSaveTimer); removeEventListener('beforeunload', autoSaveNow); autoSaveNow() })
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
/* --- AI bar --- */
.ai-bar{display:flex;gap:10px;align-items:center;padding:9px 14px;background:#11225e;color:#e0f2fe;flex-wrap:wrap;flex:none}
.ai-bar .ai-spark{color:#38bdf8}
.ai-bar input{flex:1;min-width:0;padding:9px 14px;border-radius:999px;border:1px solid #253d8f;font-size:14.5px}
.ai-bar select{padding:8px;border-radius:8px}.ai-bar small{color:#93c5fd}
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
.canvas-wrap{flex:1;min-height:0;display:grid;place-items:safe center;padding:20px;overflow:auto}
.canvas{position:relative;width:min(1120px,100%,max(300px,calc((100dvh - 252px)*1.7778)));aspect-ratio:16/9;border-radius:6px;box-shadow:0 16px 48px #0f172a38,0 2px 8px #0f172a22;overflow:hidden;container-type:inline-size;flex:none;background:#fff}
.statusbar{flex:none;height:32px;display:flex;align-items:center;gap:6px;padding:0 12px;background:#f7f9fc;border-top:1px solid #dbe2ef;font-size:12.5px;color:#64748b;min-width:0}
.status-sel{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.status-hint{white-space:nowrap;color:#94a3b8}
.panel-toggle{display:none;padding:4px 10px;font-size:12.5px}
.empty{position:absolute;inset:0;display:grid;place-items:center;color:#94a3b8;font-size:18px;padding:20px;text-align:center;margin:0}
.el{position:absolute;cursor:move;touch-action:none}
.el.selected{outline:2px dashed #38bdf8;outline-offset:2px}
.text-el{width:100%;height:100%;white-space:pre-wrap;word-break:break-word;line-height:1.2;overflow:visible;box-sizing:border-box}
.text-el.editing{outline:2px solid #2563eb;outline-offset:3px;cursor:text;overflow:auto;user-select:text;background:rgba(37,99,235,.06)}
.table-el td.editing{cursor:text;user-select:text}
.table-el td.editing:focus{outline:2px solid #2563eb;outline-offset:-2px}
.chart-title-editor{position:absolute;top:2%;left:8%;width:84%;box-sizing:border-box;text-align:center;font-size:2.3cqw;font-weight:700;padding:.35em .5em;border:2px solid #2563eb;border-radius:8px;background:rgba(255,255,255,.94);outline:none;z-index:6}
.shape-el{width:100%;height:100%;position:relative}
.merged-part{position:absolute;overflow:visible}
.shape-triangle{clip-path:polygon(50% 0,100% 100%,0 100%)}
.shape-arrow{clip-path:polygon(0 35%,65% 35%,65% 10%,100% 50%,65% 90%,65% 65%,0 65%)}
.img-el{width:100%;height:100%;object-fit:cover;border-radius:0;display:block}
.table-el{width:100%;height:100%;border-collapse:collapse;background:#fff;table-layout:fixed}
.table-el td{border:1px solid #cbd5e1;padding:.16em .4em;vertical-align:middle;overflow:hidden;word-break:break-word;line-height:1.15}
.table-el td.head{font-weight:700}
.chart-el{width:100%;height:100%;display:flex;box-sizing:border-box;overflow:hidden}
.chart-svg{flex:1;width:100%;height:100%;min-width:0;min-height:0;max-width:100%;display:block}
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
.present-canvas{width:min(1280px,96vw,calc(82vh*16/9))}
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
  .present-canvas{width:min(1280px,96vw,calc(82vh*16/9))}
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
.stage .canvas{overflow:hidden}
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
.lock-badge,.group-badge{position:absolute;left:50%;top:-30px;transform:translateX(-50%);font-size:15px;z-index:5;pointer-events:none}.el.selected.grouped{outline:1.5px dashed #7c3aed}.group-row{flex-wrap:wrap;gap:6px}.group-row .btn:disabled{opacity:.45;cursor:not-allowed}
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
.tab-add{align-self:center;display:grid;place-items:center;width:28px;height:28px;border-radius:6px}
.tab-add:hover{background:#eef3fb;color:#4182e0}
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
.canvas-zoom{margin:auto}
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
.theme-sw{display:grid;grid-template-columns:repeat(9,22px);gap:3px}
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
.library-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.library-grid button{border:0;padding:0;cursor:pointer;border-radius:10px;overflow:hidden;background:#e5e7eb;aspect-ratio:4/3}.library-grid img{width:100%;height:120px;object-fit:cover;display:block}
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
.canvas{overflow:hidden!important}.thumb-canvas{overflow:hidden!important}.el:not(.selected):has(>.img-el){overflow:hidden}.mini-el:has(>.img-el){overflow:hidden}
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
.adj-node{position:absolute;top:-7px;width:13px;height:13px;margin-left:-7px;background:#FFC400;border:2px solid #fff;border-radius:50%;box-shadow:0 1px 5px #0006;cursor:ew-resize;z-index:8}
.pt-node{position:absolute;width:12px;height:12px;transform:translate(-50%,-50%);background:#fff;border:2px solid #8E2DE8;border-radius:50%;cursor:move;z-index:9}.add-node{position:absolute;top:-34px;right:0;background:#8E2DE8;color:#fff;border:0;border-radius:999px;padding:3px 10px;font-size:12px;cursor:pointer;z-index:9}.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#1f2937;color:#fff;padding:9px 16px;border-radius:999px;font-size:13px;z-index:9999;box-shadow:0 6px 20px rgba(0,0,0,.28);pointer-events:none;max-width:90vw;text-align:center}

.main-menu{font-family:Inter,'Be Vietnam Pro',system-ui,sans-serif;background:#fff;border:1px solid #eef0f3;border-radius:14px;box-shadow:0 18px 50px rgba(15,23,42,.14);padding:14px 10px;width:min(420px,calc(100vw - 16px))}
.main-menu .menu-head{background:none;border:0;color:#6b7280;font-size:13px;font-weight:600;padding:2px 12px 8px;margin:0}
.main-menu .import-grid{gap:10px;padding:0 6px 14px}
.main-menu .import-card{display:flex;flex-direction:column;align-items:center;gap:7px;background:#fff;border:1px solid #eef0f3;border-radius:12px;padding:16px 4px 12px;font-size:13px;font-weight:600;color:#1f2937;box-shadow:0 1px 3px rgba(15,23,42,.04)}
.main-menu .import-card small{font-size:10.5px;font-weight:400;color:#9ca3af;line-height:1.25}
.main-menu .import-card:hover{border-color:#dbeafe;background:#f8fbff;color:#1f2937}
.main-menu .ic{width:34px;height:34px;display:grid;place-items:center;border-radius:9px;font-size:17px;font-weight:800}
.ic-p{background:#fff1f2;color:#e11d48}.ic-j{background:#fff7ed;color:#ea580c;font-size:13px!important}.ic-t{background:#fdf2f8;color:#db2777}.ic-w{background:#eff6ff;color:#2563eb}
.main-menu .menu-col-btn{width:100%;margin:0;padding:10px 12px;font-size:14.5px;font-weight:500;color:#1f2937;border-radius:9px;gap:12px}
.main-menu .menu-col-btn:hover{background:#f3f6fb;color:#111827}
.main-menu hr{border-top:1px solid #eef0f3;margin:9px 6px}
.bezier-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.hd-lines{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:8}
.hd-lines line{stroke:#8E2DE8;stroke-width:1;vector-effect:non-scaling-stroke}
.hd-node{position:absolute;width:9px;height:9px;transform:translate(-50%,-50%) rotate(45deg);background:#fff;border:2px solid #0ea5e9;cursor:move;z-index:8}

.main-menu{font-family:Inter,'Be Vietnam Pro',system-ui,sans-serif;background:#fff;border:1px solid #eef0f3;width:min(360px,calc(100vw - 16px));border-radius:8px;padding:12px;box-shadow:0 8px 28px rgba(15,23,42,.14)}
.main-menu .menu-head{background:none;border:0;font-size:13px;color:#6b7280;padding:0 2px 8px;margin:0}
.main-menu .import-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:0 0 12px}
.main-menu .import-card{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;height:102px;background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:10px 2px;text-align:center;cursor:pointer;font-size:13px;font-weight:500;color:#1f2937}
.main-menu .import-card small{font-size:10.5px;font-weight:400;color:#9ca3af;line-height:1.25}
.main-menu .ic{width:28px;height:34px;display:grid;place-items:center;border-radius:4px;font-size:15px;font-weight:800;color:#fff}
.ic-p{background:#f0524f}.ic-j{background:#f6ad55;font-size:12px!important}.ic-t{background:#f6ad55}.ic-w{background:#7c9cbf}
.main-menu .menu-col-btn{display:flex;align-items:center;gap:10px;width:100%;margin:0;min-height:36px;padding:7px 10px;font-size:14px;font-weight:400;line-height:20px;color:#1f2937;border:0;background:transparent;border-radius:6px;cursor:pointer;text-align:left;white-space:nowrap}
.main-menu .menu-col-btn:hover{background:#f3f4f6;color:#1f2937}
.main-menu hr{border:0;border-top:1px solid #eef0f3;margin:8px 0}

.main-menu{width:min(460px,calc(100vw - 16px));overflow-x:hidden}.main-menu .menu-col-btn{white-space:normal;word-break:break-word}
.ctx-menu{max-height:calc(100vh - 12px);overflow-y:auto}

/* Sửa cửa sổ hẹp: panel/dialog/toolbar/canvas */
.dialog-backdrop{z-index:9600}
.tool-menu,.sub-ribbon,.sub-menu-left{z-index:9550}
.present-bar{opacity:0;transition:opacity .3s}
.present:hover .present-bar,.present-bar:focus-within{opacity:1}
@media(max-width:900px){
  .panel{max-height:45dvh}
  .tb-tabs{display:none}
  .toolbar{overflow-x:auto;scrollbar-width:thin}
  .canvas-zoom{width:100%!important}
  .el.selected{outline-offset:0}
  .thumb-row.drop-before-slide::before{top:0;bottom:0;left:-7px;right:auto;width:3px;height:auto}
  .thumb-row.drop-after-slide::after{top:0;bottom:0;right:-7px;left:auto;width:3px;height:auto}
}
@media(max-width:640px){
  .tb-action,.tb-zoom{display:none}
  .tb-center{gap:6px;padding:0 6px}
}
</style>
