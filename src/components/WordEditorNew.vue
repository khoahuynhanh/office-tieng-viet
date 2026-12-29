<!--
  Office Tiếng Việt — Super Word
  Mã nguồn tự viết cho Huỳnh Anh Khoa. Không sao chép mã nguồn của bên thứ ba;
  chỉ dùng API trình duyệt và thư viện được khai báo rõ trong từng tính năng.
  Bản 29/12/2026: đổi tên chunk build chống cache; nút chính tả một dòng, dropdown mẫu nổi không nhảy layout.
-->
<template>
  <div class="word-app">
    <header class="word-bar">
      <button class="icon-btn home-btn" title="Trang chủ" @click="$emit('home')"><span class="ms">home</span></button>
      <input class="word-title" v-model="docTitle" aria-label="Tên văn bản" />
      <span class="saved">{{ savedAt ? 'Đã lưu ' + savedAt : 'Tự lưu trên trình duyệt' }}</span>
      <span class="spacer"></span>
      <button class="btn" @click="newDocument"><span class="ms" aria-hidden="true">note_add</span> Mới</button>
      <label class="btn"><span class="ms" aria-hidden="true">folder_open</span> Mở DOCX/.txt/.html<input type="file" accept=".docx,.txt,.html,.htm,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/html" hidden @change="openTextFile" /></label>
      <button class="btn" @click="save(true)"><span class="ms" aria-hidden="true">save</span> Lưu</button>
      <button class="btn" @click="versionsOpen = true"><span class="ms" aria-hidden="true">history</span> Lịch sử</button>
      <button class="btn" @mousedown="saveRange" @click="toggleFindPanel" title="Tìm & thay (Ctrl+F / Ctrl+H)"><span class="ms" aria-hidden="true">search</span> Tìm &amp; thay</button>
      <button class="btn primary" :disabled="docxBusy" @click="exportDocx"><span class="ms" aria-hidden="true">download</span>{{ docxBusy ? 'Đang xuất…' : 'Tải DOCX' }}</button>
      <button class="btn" :disabled="pdfChecking" @click="printPdf"><span class="ms" aria-hidden="true">print</span>{{ pdfChecking ? 'Đang kiểm tra PDF…' : 'In / PDF' }}</button>
      <button class="btn" title="Tải bản chữ thuần" @click="downloadText"><span class="ms" aria-hidden="true">description</span> TXT</button>
    </header>

    <div class="word-tabs" role="tablist" aria-label="Các file Word đang mở">
      <div v-for="t in wordTabs" :key="t.id" class="word-tab" :class="{ active: t.id === activeWordTab }" role="tab" :aria-selected="t.id === activeWordTab" @click="activateWordTab(t.id)">
        <span class="word-tab-title">{{ t.id === activeWordTab ? (docTitle || t.title) : t.title }}</span>
        <button class="tab-close" title="Đóng file này" aria-label="Đóng file này" @click.stop="closeWordTab(t.id)">×</button>
      </div>
      <button class="tab-add" title="Mở thêm file Word mới" aria-label="Mở thêm file Word mới" @click="newWordTab">+</button>
    </div>


    <div class="ribbon-wrap">
    <div v-if="selectedAnchor || multiSel.length" class="layer-bar">
      <span v-if="multiSel.length > 1">Đang chọn <b>{{ multiSel.length }} đối tượng/đoạn</b></span>
      <span v-else>Đang chọn: <b>{{ anchorLabel }}</b> · Lớp {{ anchorZ }}</span>
      <span class="align-tools" role="toolbar" aria-label="Căn chỉnh đối tượng">
        <button title="Canh trái" aria-label="Canh trái" @click="alignSelected('left')"><svg viewBox="0 0 20 20"><path d="M3 2v16M6 5h9M6 10h6M6 15h11" /></svg></button>
        <button title="Canh giữa ngang" aria-label="Canh giữa ngang" @click="alignSelected('centerH')"><svg viewBox="0 0 20 20"><path d="M10 2v16M4 5h12M6 10h8M3 15h14" /></svg></button>
        <button title="Canh phải" aria-label="Canh phải" @click="alignSelected('right')"><svg viewBox="0 0 20 20"><path d="M17 2v16M5 5h9M8 10h6M3 15h11" /></svg></button>
        <button title="Canh trên" aria-label="Canh trên" @click="alignSelected('top')"><svg viewBox="0 0 20 20"><path d="M2 3h16M5 6v9M10 6v6M15 6v11" /></svg></button>
        <button title="Canh giữa dọc" aria-label="Canh giữa dọc" @click="alignSelected('middleV')"><svg viewBox="0 0 20 20"><path d="M2 10h16M5 4v12M10 6v8M15 3v14" /></svg></button>
        <button title="Canh dưới" aria-label="Canh dưới" @click="alignSelected('bottom')"><svg viewBox="0 0 20 20"><path d="M2 17h16M5 5v9M10 8v6M15 3v11" /></svg></button>
        <button title="Cách đều theo ngang (chọn từ 3 đối tượng)" aria-label="Cách đều theo ngang" :disabled="multiSel.length < 3" @click="alignSelected('distH')"><svg viewBox="0 0 20 20"><path d="M3 4v12M10 4v12M17 4v12M3 10h14" /></svg></button>
        <button title="Cách đều theo dọc (chọn từ 3 đối tượng)" aria-label="Cách đều theo dọc" :disabled="multiSel.length < 3" @click="alignSelected('distV')"><svg viewBox="0 0 20 20"><path d="M4 3h12M4 10h12M4 17h12M10 3v14" /></svg></button>
      </span>
      <button @click="moveAnchorLayer(1)"><span class="ms" aria-hidden="true">arrow_upward</span> Lên lớp trên</button>
      <button @click="moveAnchorLayer(-1)"><span class="ms" aria-hidden="true">arrow_downward</span> Xuống lớp dưới</button>
      <button @click="moveAnchorLayer(99)"><span class="ms" aria-hidden="true">vertical_align_top</span> Lên trên cùng</button>
      <button @click="moveAnchorLayer(-99)"><span class="ms" aria-hidden="true">vertical_align_bottom</span> Xuống dưới cùng</button>
      <button v-if="selectedAnchor?.tagName === 'IMG' || selectedImg" title="Xóa nền trắng/sáng của ảnh đang chọn, giữ lại nét/khung/chữ ký" @click="removeBgSelected()"><span class="ms" aria-hidden="true">auto_fix_high</span> Xóa nền</button>
      <button v-if="(selectedAnchor as any)?.dataset?.origSrc || (selectedImg as any)?.dataset?.origSrc" title="Khôi phục ảnh gốc trước khi xóa nền" @click="restoreBgSelected()"><span class="ms" aria-hidden="true">image</span> Khôi phục nền</button>
      <button v-if="multiSel.length > 1" title="Nhóm các đối tượng đã chọn (Ctrl+G)" @click="groupSelected()"><span class="ms" aria-hidden="true">group_work</span> Nhóm (Ctrl+G)</button>
      <button v-if="multiSel.some(n => n.dataset.group)" title="Rã nhóm (Ctrl+Shift+G)" @click="ungroupSelected()"><span class="ms" aria-hidden="true">group_off</span> Rã nhóm</button>
      <span class="hint">Shift+bấm chọn thêm · Ctrl+G nhóm · Bấm ra ngoài bỏ chọn</span>
      <button v-if="selectedAnchor" @click="toggleLock(selectedAnchor)"><span class="ms" aria-hidden="true">{{ selectedAnchor.dataset.locked ? 'lock_open' : 'lock' }}</span> {{ selectedAnchor.dataset.locked ? 'Mở khóa' : 'Khóa' }}</button>
      <button @click="clearMultiSel()"><span class="ms" aria-hidden="true">close</span> Bỏ chọn</button>
    </div>
    <div class="ribbon-tabs">
      <span :class="{ active: ribbonTab === 'home' }" @mousedown="saveRange" @click="ribbonTab = 'home'">Trang chủ</span>
      <span :class="{ active: ribbonTab === 'insert' }" @mousedown="saveRange" @click="ribbonTab = 'insert'">Chèn</span>
      <span :class="{ active: ribbonTab === 'layout' }" @mousedown="saveRange" @click="ribbonTab = 'layout'">Bố cục</span>
      <span :class="{ active: ribbonTab === 'refs' }" @mousedown="saveRange" @click="ribbonTab = 'refs'">Tham chiếu</span>
      <span :class="{ active: ribbonTab === 'table' }" @mousedown="saveRange" @click="ribbonTab = 'table'">Bảng</span>
      <span :class="{ active: ribbonTab === 'view' }" @mousedown="saveRange" @click="ribbonTab = 'view'">Xem</span>
      <span :class="{ active: ribbonTab === 'super' }" @mousedown="saveRange" @click="ribbonTab = 'super'">Super Word</span>
    </div>

    <div class="ribbon" v-if="ribbonTab === 'home'">
      <div class="ribbon-group">
        <div class="ribbon-row">
          <select v-model="fontName" @mousedown="saveRange" @change="applyFontName" aria-label="Font chữ">
            <option v-if="!['Times New Roman','Arial','Calibri','Segoe UI','Georgia','Courier New'].includes(fontName)">{{ fontName }}</option>
            <option>Times New Roman</option><option>Arial</option><option>Calibri</option>
            <option>Segoe UI</option><option>Georgia</option><option>Courier New</option>
          </select>
          <select v-model.number="fontPt" @mousedown="saveRange" @change="applyFontSize" aria-label="Cỡ chữ">
            <option v-for="n in [8,9,10,11,12,13,14,16,18,20,24,28,32,36,48]" :key="n" :value="n">{{ n }}</option>
          </select>
          <button class="sz" title="Tăng cỡ chữ" @mousedown.prevent @click="bumpSize(2)">A⁺</button>
          <button class="sz" title="Giảm cỡ chữ" @mousedown.prevent @click="bumpSize(-2)">A⁻</button>
          <button title="Xóa định dạng" @mousedown.prevent @click="exec('removeFormat')"><span class="ms" aria-hidden="true">format_clear</span></button>
          <button :class="{on:formatPainterArmed}" title="Sao chép định dạng: bấm rồi bôi đen đoạn đích" @mousedown.prevent @click="toggleFormatPainter"><span class="ms" aria-hidden="true">format_paint</span></button>
          <select v-model="caseMode" @mousedown="saveRange" @change="changeCase" aria-label="Đổi hoa thường" title="Đổi hoa/thường đoạn chọn">
            <option value="">Aa</option><option value="upper">CHỮ HOA</option><option value="lower">chữ thường</option>
            <option value="title">Hoa Đầu Từ</option><option value="sentence">Hoa đầu câu</option>
          </select>
        </div>
        <div class="ribbon-row">
          <button class="b" :class="{on:fmt.bold}" title="Đậm (Ctrl+B)" @mousedown.prevent @click="exec('bold')">B</button>
          <button class="i" :class="{on:fmt.italic}" title="Nghiêng (Ctrl+I)" @mousedown.prevent @click="exec('italic')">I</button>
          <button class="u" :class="{on:fmt.underline}" title="Gạch chân (Ctrl+U)" @mousedown.prevent @click="exec('underline')">U</button>
          <button class="s" title="Gạch ngang" @mousedown.prevent @click="exec('strikeThrough')">ab</button>
          <button title="Chỉ số dưới" @mousedown.prevent @click="exec('subscript')">x₂</button>
          <button title="Chỉ số trên" @mousedown.prevent @click="exec('superscript')">x²</button>
          <label class="color-btn" title="Màu chữ" @mousedown="saveRange" :style="{borderBottomColor:textColor}"><span>A</span><input type="color" v-model="textColor" @input="applyColor('foreColor', textColor)" /></label>
          <label class="color-btn hl" title="Tô sáng" @mousedown="saveRange" :style="{borderBottomColor:highlight}">A<input type="color" v-model="highlight" @input="applyColor('hiliteColor', highlight)" /></label>
        </div>
        <div class="ribbon-label">Font chữ</div>
      </div>
      <div class="ribbon-group">
        <div class="ribbon-row">
          <button title="Danh sách dấu chấm" @mousedown.prevent @click="exec('insertUnorderedList')"><span class="ms" aria-hidden="true">format_list_bulleted</span></button>
          <button title="Danh sách đánh số" @mousedown.prevent @click="exec('insertOrderedList')"><span class="ms" aria-hidden="true">format_list_numbered</span></button>
          <button title="Giảm thụt lề" @mousedown.prevent @click="exec('outdent')"><span class="ms" aria-hidden="true">format_indent_decrease</span></button>
          <button title="Tăng thụt lề" @mousedown.prevent @click="exec('indent')"><span class="ms" aria-hidden="true">format_indent_increase</span></button>
          <select v-model="heading" @change="applyHeading" aria-label="Kiểu đoạn">
            <option value="p">Đoạn thường</option><option value="h1">Tiêu đề 1</option>
            <option value="h2">Tiêu đề 2</option><option value="h3">Tiêu đề 3</option>
            <option value="blockquote">Trích dẫn</option>
          </select>
        </div>
        <div class="ribbon-row">
          <button title="Căn trái" :class="{on:fmt.align==='left'}" @mousedown.prevent @click="exec('justifyLeft')"><svg class="align-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18"/><path d="M3 10h13"/><path d="M3 15h18"/><path d="M3 20h10"/></svg></button>
          <button title="Căn giữa" :class="{on:fmt.align==='center'}" @mousedown.prevent @click="exec('justifyCenter')"><svg class="align-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18"/><path d="M6 10h12"/><path d="M3 15h18"/><path d="M8 20h8"/></svg></button>
          <button title="Căn phải" :class="{on:fmt.align==='right'}" @mousedown.prevent @click="exec('justifyRight')"><svg class="align-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18"/><path d="M8 10h13"/><path d="M3 15h18"/><path d="M11 20h10"/></svg></button>
          <button title="Căn đều hai bên" :class="{on:fmt.align==='justify'}" @mousedown.prevent @click="exec('justifyFull')"><svg class="align-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18"/><path d="M3 10h18"/><path d="M3 15h18"/><path d="M3 20h18"/></svg></button>
          <label class="inline">Giãn dòng
            <select v-model.number="lineHeight" @change="applyLineHeight">
              <option :value="1">1.0</option><option :value="1.15">1.15</option>
              <option :value="1.5">1.5</option><option :value="2">2.0</option>
            </select>
          </label>
          <button title="Hoàn tác" @mousedown.prevent @click="exec('undo')"><span class="ms" aria-hidden="true">undo</span></button>
          <button title="Làm lại" @mousedown.prevent @click="exec('redo')"><span class="ms" aria-hidden="true">redo</span></button>
          <button :class="{ on: paraPop }" title="Giãn đoạn, thụt dòng đầu, kiểu danh sách" @mousedown.prevent @click.stop="toggleParaPop">Đoạn văn ▾</button>
        </div>
        <div class="ribbon-label">Đoạn văn</div>
      </div>
    </div>

    <div v-if="findPanelOpen" class="find-panel" :style="findPanelStyle" @keydown.escape="closeFindPanel">
      <div class="find-panel-head"><b>Tìm &amp; thay</b><button title="Đóng (Esc)" @click="closeFindPanel">×</button></div>
      <label class="find-field">Tìm:
        <input ref="findInputRef" class="find" v-model="findText" placeholder="Tìm…" aria-label="Tìm" @keydown.enter.prevent="findNext" />
      </label>
      <label class="find-field">Thay bằng:
        <input class="find" v-model="replaceText" placeholder="Thay bằng…" aria-label="Thay bằng" @keydown.enter.prevent="replaceOne" />
      </label>
      <div class="find-actions">
        <button @click="findNext">Tìm tiếp</button>
        <button @mousedown.prevent @click="replaceOne">Thay 1 chỗ</button>
        <button @click="replaceAll">Thay tất cả</button>
        <span class="hint" v-if="findText">{{ findCount }} chỗ</span>
      </div>
      <div class="find-opts">
        <label class="inline" title="Phân biệt hoa/thường"><input type="checkbox" v-model="findCase" /> Hoa/thường</label>
        <label class="inline" title="Từ nguyên vẹn"><input type="checkbox" v-model="findWhole" /> Từ nguyên</label>
      </div>
    </div>

    <div v-if="ribbonTab === 'home' && paraPop" class="para-pop" :style="paraPopStyle" @click.stop>
      <div class="para-pop-head"><b>Đoạn văn</b><button title="Đóng" @click="paraPop = false">×</button></div>
      <label class="para-field">Giãn trước (pt)<input class="mini-num" type="number" min="0" max="72" v-model.number="spaceBefore" @change="applyParaSpacing" /></label>
      <label class="para-field">Giãn sau (pt)<input class="mini-num" type="number" min="0" max="72" v-model.number="spaceAfter" @change="applyParaSpacing" /></label>
      <label class="para-field">Thụt dòng đầu
        <select v-model.number="firstLineIndent" @change="applyParaSpacing"><option :value="0">Không</option><option :value="0.5">0,5 cm</option><option :value="1">1 cm</option><option :value="1.27">1,27 cm</option><option :value="-1">Treo 1 cm</option></select>
      </label>
      <label class="para-field">Kiểu danh sách
        <select v-model="listStyle" @change="applyListStyle">
          <option value="disc">• Chấm tròn</option><option value="circle">○ Vòng tròn</option><option value="square">■ Vuông</option>
          <option value="decimal">1. Số</option><option value="lower-alpha">a. Chữ thường</option><option value="upper-alpha">A. Chữ hoa</option><option value="lower-roman">i. La Mã</option>
        </select>
      </label>
      <p class="para-hint">Tab / Shift+Tab: tăng / giảm cấp danh sách</p>
    </div>

    <div class="ribbon" v-if="ribbonTab === 'insert'">
      <div class="ribbon-group"><div class="ribbon-row big">
        <button @click="tablePicker=!tablePicker"><span class="ms" aria-hidden="true">table_chart</span><span>Bảng</span></button>
        <label class="big-btn"><span class="ms" aria-hidden="true">image</span><span>Hình ảnh</span><input type="file" accept="image/*" hidden @change="insertImageFile" /></label>
        <button @click="insertImageUrl"><span class="ms" aria-hidden="true">add_photo_alternate</span><span>Ảnh từ link</span></button>
        <button @click="insertLink"><span class="ms" aria-hidden="true">link</span><span>Liên kết</span></button>
        <button @click="insertBlocksHtml('<hr/><p></p>')"><span class="ms" aria-hidden="true">horizontal_rule</span><span>Đường kẻ</span></button>
        <button @mousedown="saveRange" @click="insertPageBreak"><span class="ms" aria-hidden="true">insert_page_break</span><span>Ngắt trang</span></button>
        <button @click="insertDate"><span class="ms" aria-hidden="true">calendar_month</span><span>Ngày tháng</span></button>
        <button @click="insertSignature"><span class="ms" aria-hidden="true">draw</span><span>Ký tên</span></button>
        <button @click="openSpecialChars"><span class="ms" aria-hidden="true">emoji_symbols</span><span>Ký tự đặc biệt</span></button>
      </div>
      <div class="ribbon-label">Chèn</div></div>
      <div class="ribbon-group"><div class="ribbon-row big">
        <button @click="insertTextbox"><span class="ms" aria-hidden="true">text_fields</span><span>Hộp chữ</span></button>
        <button @click="insertShape('rect')"><span class="ms" aria-hidden="true">rectangle</span><span>Chữ nhật</span></button>
        <button @click="insertShape('ellipse')"><span class="ms" aria-hidden="true">circle</span><span>Elip</span></button>
        <button @click="insertShape('round')"><span class="ms" aria-hidden="true">rounded_corner</span><span>Bo góc</span></button>
        <button @click="editLink"><span class="ms" aria-hidden="true">edit</span><span>Sửa link</span></button>
        <button @click="removeLink"><span class="ms" aria-hidden="true">link_off</span><span>Xóa link</span></button>
      </div><div class="ribbon-label">Hộp chữ · Hình khối · Liên kết</div></div>
      <div class="ribbon-group">
        <div class="ribbon-row">
          <label class="inline">Đầu trang<input class="find wide" v-model="headerText" placeholder="Chữ đầu mỗi tờ" /></label>
          <label class="inline">Cuối trang<input class="find wide" v-model="footerText" placeholder="Chữ cuối mỗi tờ" /></label>
        </div>
        <div class="ribbon-row">
          <label class="inline"><input type="checkbox" v-model="pageNumOn" /> Số trang</label>
          <label class="inline">Vị trí
            <select v-model="pageNumPos">
              <option value="bottom-center">Dưới · giữa</option><option value="bottom-right">Dưới · phải</option>
              <option value="bottom-left">Dưới · trái</option><option value="top-right">Trên · phải</option><option value="top-center">Trên · giữa</option>
            </select>
          </label>
          <label class="inline"><input type="checkbox" v-model="firstPageDifferent" /> Trang đầu khác</label>
        </div>
        <div class="ribbon-label">Đầu trang · Cuối trang · Số trang</div>
      </div>
      <div class="ribbon-group">
        <div class="ribbon-row">
          <span class="hint">{{ selectedImg ? 'Ảnh đang chọn — kéo góc dưới-phải để đổi cỡ' : 'Bấm vào ảnh để chọn' }}</span>
        </div>
        <div class="ribbon-row">
          <label class="inline">Rộng<input class="mini-num" type="number" min="40" max="900" v-model.number="imgWidth" @change="applyImgWidth" />px</label>
          <button @mousedown.prevent @click="alignImage('left')">Căn trái</button>
          <button @mousedown.prevent @click="alignImage('center')">Giữa</button>
          <button @mousedown.prevent @click="alignImage('right')">Phải</button>
          <label class="inline">Quấn chữ
            <select v-model="imgWrap" @change="applyImgWrap" title="Vị trí hình so với chữ"><option value="block">Trên/dưới chữ</option><option value="left">Giữa — chữ chạy quanh (hình trái)</option><option value="right">Giữa — chữ chạy quanh (hình phải)</option><option value="front">Trước chữ</option><option value="behind">Sau chữ</option></select>
          </label>
        </div>
        <div class="ribbon-label">Ảnh</div>
      </div>
    </div>

      <div v-if="ribbonTab === 'insert' && tablePicker" class="table-picker" @mouseleave="pickerHover={r:0,c:0}">
        <div class="picker-title">{{ pickerHover.r ? pickerHover.r + ' hàng × ' + pickerHover.c + ' cột' : 'Chọn số hàng × cột' }}</div>
        <div v-for="r in 8" :key="r" class="picker-row">
          <button v-for="c in 10" :key="c" class="picker-cell" :class="{on:r<=pickerHover.r&&c<=pickerHover.c}" :title="r + ' hàng × ' + c + ' cột'" :aria-label="r + ' hàng × ' + c + ' cột'" @mouseenter="pickerHover={r,c}" @click="insertTable(pickerHover.r || r, pickerHover.c || c)"></button>
        </div>
      </div>

    <div class="ribbon" v-if="ribbonTab === 'layout'">
      <div class="ribbon-group"><div class="ribbon-row">
        <label class="inline"><span class="ms" aria-hidden="true">description</span> Khổ giấy
          <select v-model="paper"><option value="A4">A4</option><option value="A5">A5</option><option value="Letter">Letter</option></select>
        </label>
        <label class="inline"><span class="ms" aria-hidden="true">screen_rotation</span> Hướng
          <select v-model="orientation"><option value="portrait">Dọc</option><option value="landscape">Ngang</option></select>
        </label>
        <label class="inline"><span class="ms" aria-hidden="true">crop</span> Lề
          <select v-model="marginPreset">
            <option value="admin">Hành chính VN</option><option value="normal">Thường</option>
            <option value="narrow">Hẹp</option><option value="wide">Rộng</option>
          </select>
        </label>
      </div><div class="ribbon-label">Thiết lập trang</div></div>
      <div class="ribbon-group"><div class="ribbon-row big">
        <button :class="{ on: columns === 1 }" @click="columns = 1"><span class="ms" aria-hidden="true">crop_portrait</span><span>1 cột</span></button>
        <button :class="{ on: columns === 2 }" @click="columns = 2"><span class="ms" aria-hidden="true">view_column_2</span><span>2 cột</span></button>
        <button :class="{ on: columns === 3 }" @click="columns = 3"><span class="ms" aria-hidden="true">view_week</span><span>3 cột</span></button>
      </div><div class="ribbon-label">Cột báo</div></div>
      <div class="ribbon-group">
        <div class="ribbon-row">
          <label class="inline"><span class="ms" aria-hidden="true">opacity</span><input type="checkbox" v-model="watermarkOn" /> Hình mờ chữ</label>
          <input class="find wide" v-model="watermarkText" placeholder="Ví dụ: BẢN NHÁP" aria-label="Chữ hình mờ" />
        </div>
        <div class="ribbon-row">
          <label class="inline"><span class="ms" aria-hidden="true">tune</span> Độ mờ<input type="range" min="4" max="35" v-model.number="watermarkOpacity" />{{ watermarkOpacity }}%</label>
        </div>
        <div class="ribbon-label">Hình mờ (watermark)</div>
      </div>
    </div>

    <div class="ribbon" v-if="ribbonTab === 'refs'">
      <div class="ribbon-group"><div class="ribbon-row big">
        <button @click="insertToc"><span class="ms" aria-hidden="true">toc</span><span>Mục lục</span></button>
        <button @click="updateToc"><span class="ms" aria-hidden="true">sync</span><span>Cập nhật mục lục</span></button>
        <button @click="insertFootnote"><span class="ms" aria-hidden="true">sticky_note_2</span><span>Chú thích chân trang</span></button>
        <button @click="insertBookmark"><span class="ms" aria-hidden="true">bookmark</span><span>Dấu trang</span></button>
      </div><div class="ribbon-label">Mục lục · Chú thích · Dấu trang</div></div>
      <div class="ribbon-group">
        <div class="ribbon-row"><span class="hint hint-box">Mục lục từ Tiêu đề 1–3<br/>Chú thích ở cuối tờ chứa dấu</span></div>
        <div class="ribbon-row">
          <button v-for="b in bookmarks" :key="b" @click="goBookmark(b)"><span class="ms" aria-hidden="true">bookmark</span> {{ b }}</button>
          <span class="hint" v-if="!bookmarks.length">Chưa có dấu trang</span>
        </div>
        <div class="ribbon-label">Nhảy tới dấu trang</div>
      </div>
    </div>

    <div class="ribbon" v-if="ribbonTab === 'table'">
      <div class="ribbon-group"><div class="ribbon-row">
        <button @mousedown.prevent @click="tableOp('rowAbove')"><span class="ms" aria-hidden="true">add_row_above</span> Hàng trên</button>
        <button @mousedown.prevent @click="tableOp('rowBelow')"><span class="ms" aria-hidden="true">add_row_below</span> Hàng dưới</button>
        <button @mousedown.prevent @click="tableOp('colLeft')"><span class="ms" aria-hidden="true">add_column_left</span> Cột trái</button>
        <button @mousedown.prevent @click="tableOp('colRight')"><span class="ms" aria-hidden="true">add_column_right</span> Cột phải</button>
        <button @mousedown.prevent @click="tableOp('delRow')"><span class="ms" aria-hidden="true">delete</span> Xóa hàng</button>
        <button @mousedown.prevent @click="tableOp('delCol')"><span class="ms" aria-hidden="true">delete</span> Xóa cột</button>
      </div><div class="ribbon-row">
        <button @mousedown.prevent @click="tableOp('mergeRight')"><span class="ms" aria-hidden="true">call_merge</span> Gộp ô phải</button>
        <button @mousedown.prevent @click="tableOp('mergeDown')"><span class="ms" aria-hidden="true">call_merge</span> Gộp ô dưới</button>
        <button @mousedown.prevent @click="tableOp('split')"><span class="ms" aria-hidden="true">call_split</span> Tách ô</button>
        <button @mousedown.prevent @click="tableOp('alignLeft')"><span class="ms" aria-hidden="true">format_align_left</span> Căn trái ô</button>
        <button @mousedown.prevent @click="tableOp('alignCenter')"><span class="ms" aria-hidden="true">format_align_center</span> Giữa ô</button>
        <button @mousedown.prevent @click="tableOp('alignRight')"><span class="ms" aria-hidden="true">format_align_right</span> Phải ô</button>
        <label class="color-btn" title="Màu nền ô"><span class="ms" aria-hidden="true">format_color_fill</span><input type="color" v-model="cellColor" @input="tableOp('shade')" /></label>
        <label class="inline"><span class="ms" aria-hidden="true">swap_horiz</span> Rộng cột<input class="mini-num" type="number" min="30" max="600" v-model.number="colWidth" @change="tableOp('colWidth')" />px</label>
        <button @mousedown.prevent @click="tableOp('headerRow')"><span class="ms" aria-hidden="true">table_rows</span> Hàng đầu là tiêu đề</button>
        <button @mousedown.prevent @click="tableOp('sortAsc')"><span class="ms" aria-hidden="true">sort_by_alpha</span> Sắp xếp cột A→Z</button>
        <button @mousedown.prevent @click="tableOp('sortDesc')"><span class="ms" aria-hidden="true">sort</span> Sắp xếp cột Z→A</button>
        <button @mousedown.prevent @click="tableOp('delTable')"><span class="ms" aria-hidden="true">delete_forever</span> Xóa bảng</button>
      </div><div class="ribbon-label">Bảng (đặt con trỏ vào ô cần sửa)</div></div>
    </div>

    <div class="ribbon" v-if="ribbonTab === 'view'">
      <div class="ribbon-group"><div class="ribbon-row">
        <label class="inline"><span class="ms" aria-hidden="true">straighten</span><input type="checkbox" v-model="showRuler" /> Thước kẻ</label>
        <label class="inline"><span class="ms" aria-hidden="true">zoom_in</span> Thu phóng
          <select v-model.number="zoom"><option :value="0.7">70%</option><option :value="0.85">85%</option><option :value="1">100%</option><option :value="1.2">120%</option></select>
        </label>
      </div><div class="ribbon-label">Hiển thị</div></div>
      <div class="ribbon-group"><div class="ribbon-row big">
        <button @click="addComment"><span class="ms" aria-hidden="true">comment</span><span>Bình luận đoạn chọn</span></button>
        <button @click="readAloud"><span class="ms" aria-hidden="true">{{ speaking ? 'pause' : 'volume_up' }}</span><span>{{ speaking ? 'Tạm dừng đọc' : 'Đọc to' }}</span></button>
        <button @click="stopRead"><span class="ms" aria-hidden="true">stop</span><span>Dừng đọc</span></button>
      </div><div class="ribbon-label">Bình luận · Đọc to</div></div>
      <div class="ribbon-group">
        <div class="ribbon-row"><span class="hint">{{ wordCount }} từ · {{ charCount }} ký tự ({{ charNoSpace }} không khoảng trắng) · {{ paraCount }} đoạn · {{ pageCount }} trang</span></div>
        <div class="ribbon-label">Đếm từ chi tiết</div>
      </div>
    </div>

    <div class="ribbon" v-if="ribbonTab === 'super'">
      <div class="ribbon-group">
        <div class="ribbon-row">
          <select v-model="aiAction" aria-label="Việc AI làm">
            <option value="summary">Tóm tắt</option><option value="rewrite">Viết lại</option>
            <option value="expand">Mở rộng</option><option value="shorten">Rút gọn</option>
            <option value="translate-en">Dịch sang tiếng Anh</option><option value="translate-vi">Dịch sang tiếng Việt</option>
            <option value="grammar">Sửa chính tả/ngữ pháp</option><option value="tone">Đổi giọng trang trọng</option>
          </select>
          <button class="btn primary" title="AI xử lý đoạn chọn hoặc toàn bài" :disabled="aiToolBusy" @click="runAiTool"><span class="ms" aria-hidden="true">auto_awesome</span>{{ aiToolBusy ? 'AI đang làm…' : 'AI xử lý' }}</button>
        </div>
        <div class="ribbon-label">AI trên văn bản</div>
      </div>
      <div class="ribbon-group"><div class="ribbon-row big">
        <button @click="toggleDictation"><span class="ms" aria-hidden="true">mic</span><span>{{ dictating ? 'Dừng đọc' : 'Giọng nói → chữ' }}</span></button>
        <label class="big-btn"><span class="ms" aria-hidden="true">document_scanner</span><span>Ảnh → chữ (OCR)</span><input type="file" accept="image/*" hidden @change="ocrImage" /></label>
        <label class="big-btn"><span class="ms" aria-hidden="true">picture_as_pdf</span><span>PDF → chữ</span><input type="file" accept="application/pdf,.pdf" hidden @change="pdfToText" /></label>
        <button @click="openCsvTable"><span class="ms" aria-hidden="true">table_chart</span><span>Bảng từ CSV</span></button>
        <button @click="openChart"><span class="ms" aria-hidden="true">bar_chart</span><span>Biểu đồ</span></button>
      </div><div class="ribbon-label">Nhập liệu thông minh</div></div>
      <div class="ribbon-group"><div class="ribbon-row big">
        <button @click="openMailMerge"><span class="ms" aria-hidden="true">mail</span><span>Trộn thư</span></button>
        <button @click="openFormField"><span class="ms" aria-hidden="true">checklist</span><span>Biểu mẫu</span></button>
        <button @click="toggleFormLock"><span class="ms" aria-hidden="true">{{ formLocked ? 'lock' : 'lock_open' }}</span><span>{{ formLocked ? 'Đang khóa điền' : 'Khóa điền form' }}</span></button>
        <button @click="openSignature"><span class="ms" aria-hidden="true">gesture</span><span>Chữ ký</span></button>
        <button @click="openQr"><span class="ms" aria-hidden="true">qr_code_2</span><span>Mã QR</span></button>
        <button @click="openMath"><span class="ms" aria-hidden="true">functions</span><span>Công thức</span></button>
        <button @click="openCompare"><span class="ms" aria-hidden="true">difference</span><span>So sánh bản</span></button>
      </div><div class="ribbon-label">Super Word</div></div>
    </div>
    <div v-if="ribbonTab === 'super' && aiPreview" class="ai-preview">
        <b>Kết quả AI — xem trước, chưa áp vào văn bản</b>
        <p>{{ aiPreview }}</p>
      <div class="ribbon-row">
          <button class="btn primary" @click="applyAiPreview('replace')">{{ aiHasSelection ? 'Thay đoạn đã chọn' : 'Thay toàn bài' }}</button>
          <button class="btn" @click="applyAiPreview('below')">Chèn phía dưới</button>
          <button class="btn" @click="aiPreview=''">Bỏ qua</button>
        </div>
      </div>
    </div>

    <div class="word-main">
      <aside class="word-pages">
        <div class="pages-head">Trang</div>
        <button class="add-page-btn" title="Thêm một tờ trắng sau trang đang chọn (khác Ngắt trang: không đẩy nội dung cũ)" @click="addBlankPage(activePage)"><span class="ms" aria-hidden="true">note_add</span> Thêm trang trống</button>
        <div v-for="n in pageCount" :key="n" class="page-thumb" :class="{ active: n === activePage, dragging: dragPage === n, 'drag-over': dragOverPage === n && dragPage !== n }" draggable="true" title="Bấm để tới trang · Kéo thả để đổi thứ tự trang · Chuột phải: thêm/xóa trang" @click="goPage(n)" @contextmenu.prevent="thumbMenu = { n, x: $event.clientX, y: $event.clientY }" @dragstart="dragPage = n; $event.dataTransfer?.setData('text/plain', String(n)); if ($event.dataTransfer) $event.dataTransfer.effectAllowed = 'move'" @dragover.prevent="dragOverPage = n" @drop.prevent="dropPage(n, $event)" @dragend="dragPage = 0; dragOverPage = 0">
          <span class="page-num">{{ String(n).padStart(2, '0') }}</span>
          <div class="page-sheet" :style="thumbSheetStyle">
            <div class="thumb-inner" :style="thumbInnerStyle(n)" v-html="thumbPages[n-1] || ''"></div>
            <div v-if="watermarkOn && watermarkText" class="thumb-wm">{{ watermarkText }}</div>
            <div v-if="pageNumOn && !(firstPageDifferent && n===1)" class="thumb-pgnum">{{ n }}</div>
          </div>
        </div>
        <button class="add-page-btn" title="Thêm một tờ trắng sau trang cuối" @click="addBlankPage(pageCount)"><span class="ms" aria-hidden="true">add</span> Thêm trang trống</button>
      </aside>
      <div v-if="thumbMenu" class="thumb-menu" :style="{ left: thumbMenu.x + 'px', top: thumbMenu.y + 'px' }" @click.stop>
        <button @click="addBlankPage(thumbMenu.n - 1); thumbMenu = null"><span class="ms" aria-hidden="true">note_add</span> Thêm trang trống trước trang {{ thumbMenu.n }}</button>
        <button @click="addBlankPage(thumbMenu.n); thumbMenu = null"><span class="ms" aria-hidden="true">note_add</span> Thêm trang trống sau trang {{ thumbMenu.n }}</button>
        <button @click="deletePage(thumbMenu.n); thumbMenu = null"><span class="ms" aria-hidden="true">delete</span> Xóa trang {{ thumbMenu.n }}</button>
      </div>

      <section class="word-stage">
        <div class="notice-slot"><p v-if="notice" class="notice">{{ notice }}</p></div>
        <div ref="scrollRef" class="word-scroll" @scroll="onScroll" @mousedown.self="clearMultiSel()">
        <div v-if="showRuler" class="ruler-bar" :style="{ width: (pageW * zoom) + 'mm', height: (26 * zoom) + 'px' }">
          <div class="ruler-scale" :style="{ transform: `scale(${zoom})`, width: pageW + 'mm' }">
            <button class="ruler-tab" @click="cycleTabType" :title="tabTypeTitle" :aria-label="tabTypeTitle"><span v-html="tabTypeSvg"></span></button>
            <div class="ruler">
              <div class="ruler-margin lm" :style="{ width: margins.left + 'mm' }"></div>
              <div class="ruler-margin rm" :style="{ width: margins.right + 'mm' }"></div>
              <div class="ruler-ticks" :style="{ backgroundPosition: ticksPos }"></div>
              <span class="ruler-num" v-for="n in rulerNums" :key="n.mm" :style="{ left: n.mm + 'mm' }">{{ n.label }}</span>
              <div class="ruler-marker first" :style="{ left: firstLineMm + 'mm' }" title="Thụt đầu dòng — kéo để đổi" @mousedown.prevent.stop="startMarkerDrag('first', $event)"></div>
              <div class="ruler-marker hang" :style="{ left: hangMm + 'mm' }" title="Thụt treo — kéo để đổi" @mousedown.prevent.stop="startMarkerDrag('hang', $event)"></div>
              <div class="ruler-marker left" :style="{ left: leftMm + 'mm' }" title="Thụt trái — kéo để đổi" @mousedown.prevent.stop="startMarkerDrag('left', $event)"></div>
            </div>
          </div>
        </div>
        <div class="sheet-wrap" :style="{ transform: `scale(${zoom})`, width: pageW + 'mm' }">
          <div v-if="showRuler" class="ruler-v"><span v-for="cm in rulerMarksV" :key="cm" :style="{ top: cm * 10 + 'mm' }">{{ cm }}</span></div>
          <div ref="editorRef" class="sheet" contenteditable="true" spellcheck="true"
            :style="sheetStyle" @input="onInput" @keyup="syncSelection" @mouseup="syncSelection(); applyFormatPainter()" @click="onEditorClick" @keydown="onEditorKeydown" @mousedown="onEditorMousedown" @dblclick="onEditorDblclick" @contextmenu="onEditorContextMenu" @paste="onPaste" @compositionstart="composing=true" @compositionend="composing=false; schedulePaginate()" @load.capture="schedulePaginate"></div>
          <div class="page-overlay" :style="overlayStyle" aria-hidden="true">
            <template v-for="n in pageCount" :key="n">
              <div v-if="watermarkOn && watermarkText" class="wm" :style="wmStyle(n)">{{ watermarkText }}</div>
              <div v-if="headerText && !(firstPageDifferent && n === 1)" class="pg-head" :style="headStyle(n)">{{ headerText }}</div>
              <div v-if="footerText && !(firstPageDifferent && n === 1)" class="pg-foot" :style="footStyle(n)">{{ footerText }}</div>
              <div v-if="pageNumOn && !(firstPageDifferent && n === 1)" class="pg-num" :style="numStyle(n)">{{ n }}</div>
              <div v-if="footnotesOnPage(n).length" class="pg-fn" :style="fnStyle(n)">
                <div v-for="f in footnotesOnPage(n)" :key="f.id"><sup>{{ f.num }}</sup> {{ f.text }}</div>
              </div>
            </template>
          </div>
        </div>
        </div>
      </section>

      <aside class="word-panel">
        <h4>AI VIẾT VĂN BẢN</h4>
        <textarea v-model="aiPrompt" rows="3" placeholder="Ví dụ: viết đơn xin nghỉ phép 2 ngày vì việc gia đình"></textarea>
        <button class="panel-btn" :disabled="aiBusy || !aiPrompt.trim()" @click="aiWrite"><span class="ms" aria-hidden="true">auto_awesome</span> {{ aiBusy ? 'AI đang viết…' : 'AI viết và chèn vào văn bản' }}</button>

        <h4>KIỂM TRA CHÍNH TẢ</h4>
        <button class="panel-btn" :disabled="spellBusy" @click="spellCheck"><span class="ms" aria-hidden="true">spellcheck</span> {{ spellBusy ? 'Đang kiểm tra…' : 'Kiểm tra chính tả' }}</button>
        <div class="spell-result" v-if="spellResult">{{ spellResult }}</div>

        <h4>MẪU VĂN BẢN HÀNH CHÍNH</h4>
        <div class="tpl-select" @click.stop>
          <button type="button" class="tpl-box" :class="{ open: tplOpen }" aria-haspopup="listbox" :aria-expanded="tplOpen" @click="tplOpen = !tplOpen">
            <span class="tpl-box-label">{{ tplChosen || 'Chọn mẫu văn bản…' }}</span>
            <span class="ms tpl-arrow" aria-hidden="true">expand_more</span>
          </button>
          <div v-if="tplOpen" class="tpl-dropdown" role="listbox">
            <input class="find wide tpl-search" v-model="tplSearch" placeholder="Tìm mẫu… (gõ không dấu vẫn ra)" aria-label="Tìm mẫu" />
            <button type="button" class="tpl" role="option" v-for="t in filteredTemplates" :key="t.name" @click="chooseTemplate(t)">{{ t.name }}</button>
            <p class="panel-note" v-if="tplSearch && !filteredTemplates.length">Không tìm thấy mẫu nào tên "{{ tplSearch }}".</p>
          </div>
        </div>
        <p class="panel-note">Mẫu theo thể thức Nghị định 30/2020/NĐ-CP: quốc hiệu, tiêu ngữ, địa danh ngày tháng, kính gửi, ký tên. Bấm mẫu sẽ chèn ở một trang mới riêng.</p>

        <h4>BÌNH LUẬN ({{ comments.length }})</h4>
        <div class="comment-card" v-for="c in comments" :key="c.id" :class="{ active: c.id === activeComment }" @click="goComment(c.id)">
          <b>“{{ c.quote }}”</b><p>{{ c.text }}</p>
          <button class="mini-btn" @click.stop="deleteComment(c.id)">Xóa bình luận</button>
        </div>
        <p class="panel-note" v-if="!comments.length">Bôi đen đoạn chữ rồi tab Xem → Bình luận đoạn chọn.</p>

        <h4>CHÚ THÍCH CHÂN TRANG ({{ footnotes.length }})</h4>
        <div class="comment-card" v-for="(f, i) in footnotes" :key="f.id">
          <b>{{ i + 1 }}.</b><p>{{ f.text }}</p>
          <button class="mini-btn" @click="editFootnote(f.id)">Sửa</button>
          <button class="mini-btn" @click="deleteFootnote(f.id)">Xóa</button>
        </div>
        <p class="panel-note" v-if="!footnotes.length">Tab Tham chiếu → Chú thích chân trang.</p>
      </aside>
    </div>

    <footer class="word-status">
      <span>Trang {{ activePage }} / {{ pageCount }}</span>
      <span>{{ wordCount }} từ · {{ charCount }} ký tự · {{ paraCount }} đoạn</span>
      <span>{{ paper }} {{ orientation === 'portrait' ? 'dọc' : 'ngang' }}</span>
      <span class="spacer"></span>
      <button class="status-btn" title="Danh sách phím tắt" @click="openShortcuts">? Phím tắt</button>
      <span>Office Tiếng Việt — Văn bản tự viết</span>
    </footer>
    <div v-if="ctxMenu" class="ctx-menu" :style="{left:ctxMenu.x+'px',top:ctxMenu.y+'px'}" @click.stop>
      <button v-if="ctxTarget" @click="toggleLock(ctxTarget)"><span class="ms" aria-hidden="true">{{ ctxTarget.dataset.locked ? 'lock_open' : 'lock' }}</span> {{ ctxTarget.dataset.locked ? 'Mở khóa đối tượng' : 'Khóa đối tượng (khỏi di chuyển)' }}</button>
      <button @click="qrFromSelection">▩ Tạo QR từ nội dung đã chọn</button><button v-for="item in ctxItems" :key="item.op" v-show="ctxInTable" @click="ctxAction(item.op)">{{ item.label }}</button>
    </div>
    <div v-if="dialog" class="dialog-backdrop" @click.self="closeDialog">
      <div class="dialog-card" role="dialog" aria-modal="true">
        <h3>{{ dialog.title }}</h3>
        <p v-if="dialog.note" class="panel-note">{{ dialog.note }}</p>
        <div v-if="dialog.kind==='signature'" class="sig-wrap">
          <canvas ref="sigCanvas" width="520" height="180" class="sig-canvas"
            @pointerdown="sigDown" @pointermove="sigMove" @pointerup="sigUp"></canvas>
          <div class="ribbon-row"><button class="btn" @click="sigClear">Xóa nét vẽ</button></div>
        </div>
        <div v-if="dialog.kind==='math'" class="math-grid">
          <button v-for="sym in mathSymbols" :key="sym" @click="insertMathSymbol(sym)">{{ sym }}</button>
        </div>
        <div v-if="dialog.html" class="dialog-html" v-html="dialog.html"></div>
        <label v-for="f in dialog.fields" :key="f.key" class="dialog-field">{{ f.label }}
          <textarea v-if="f.type==='textarea'" v-model="dialogValues[f.key]" :rows="f.rows||5" :placeholder="f.placeholder||''"></textarea>
          <select v-else-if="f.type==='select'" v-model="dialogValues[f.key]">
            <option v-for="o in f.options" :key="o.value" :value="o.value">{{ o.label }}</option>
          </select>
          <input v-else v-model="dialogValues[f.key]" :type="f.type||'text'" :placeholder="f.placeholder||''" @keydown.enter.prevent="() => submitDialog()" />
        </label>
        <div class="dialog-actions">
          <button class="btn" @click="closeDialog">Hủy</button>
          <button v-if="dialog.extraLabel" class="btn" @click="submitDialog(true)">{{ dialog.extraLabel }}</button>
          <button class="btn primary" @click="submitDialog()">{{ dialog.submitLabel || 'Đồng ý' }}</button>
        </div>
      </div>
    </div>
    <div v-if="pdfCheckOpen" class="dialog-backdrop pdf-check-backdrop" @click.self="cancelPrintPdf">
      <div class="dialog-card pdf-check-card" role="alertdialog" aria-modal="true" aria-labelledby="pdf-check-title">
        <h3 id="pdf-check-title">Kiểm tra trước khi xuất PDF</h3>
        <p class="panel-note">
          Phát hiện {{ pdfIssues.filter(i => i.level === 'error').length }} lỗi và
          {{ pdfIssues.filter(i => i.level === 'warning').length }} cảnh báo. Văn bản chưa được xuất;
          chủ có thể hủy để sửa lại hoặc vẫn xuất PDF.
        </p>
        <ul class="pdf-issue-list">
          <li v-for="(issue, i) in pdfIssues" :key="i" :class="issue.level">
            <b>{{ issue.level === 'error' ? 'Lỗi' : 'Cảnh báo' }}: {{ issue.title }}</b>
            <span>{{ issue.detail }}</span>
          </li>
        </ul>
        <div class="dialog-actions">
          <button class="btn" @click="cancelPrintPdf">Hủy, sửa lại</button>
          <button class="btn primary" @click="continuePrintPdf">Vẫn xuất PDF</button>
        </div>
      </div>
    </div>
    <div v-if="versionsOpen" class="dialog-backdrop" @click.self="versionsOpen = false">
      <div class="dialog-card" role="dialog" aria-modal="true">
        <h3>Lịch sử phiên bản</h3>
        <p class="panel-note">Tối đa 20 bản — tự lưu mỗi 5 phút hoặc mỗi lần bấm Lưu. Bấm Khôi phục để quay về bản đó (bản hiện tại được giữ lại thành 1 phiên bản mới).</p>
        <div v-for="(v,i) in versions" :key="i" class="version-row"><span>{{ v.at }} · {{ v.title }}</span><button class="btn" @click="restoreVersion(i)">Khôi phục</button></div>
        <p v-if="!versions.length" class="hint">Chưa có phiên bản nào.</p>
        <div class="dialog-actions"><button class="btn primary" @click="versionsOpen = false">Đóng</button></div>
      </div>
    </div>
    <div class="print-head">{{ headerText }}</div>
    <div class="print-foot">{{ footerText }}</div>
    <div v-if="watermarkOn && watermarkText" class="print-wm" :style="{ opacity: watermarkOpacity / 100 }">{{ watermarkText }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { aiSettings, askAiText } from '@/utils/ai'

defineEmits<{ home: [] }>()

const editorRef = ref<HTMLElement | null>(null)
const scrollRef = ref<HTMLElement | null>(null)
const ribbonTab = ref<'home' | 'insert' | 'layout' | 'refs' | 'table' | 'view' | 'super'>('home')
const docTitle = ref('Văn bản chưa đặt tên')
interface WordTab {
  id: number; title: string; html: string
  paper?: 'A4' | 'A5' | 'Letter'; orientation?: 'portrait' | 'landscape'
  marginPreset?: 'admin' | 'normal' | 'narrow' | 'wide'
  docxMargins?: { top: number; right: number; bottom: number; left: number } | null
  columns?: number; watermarkOn?: boolean; watermarkText?: string; watermarkOpacity?: number
  headerText?: string; footerText?: string
  fontName?: string; baseFontPt?: number; fontPt?: number; lineHeight?: number
  comments?: CommentItem[]; footnotes?: FootnoteItem[]; bookmarks?: string[]
  origDocxBuf?: ArrayBuffer | null; origDocxName?: string; origImgCount?: number; origTblCount?: number
  scrollTop?: number
}
const wordTabs = ref<WordTab[]>([{ id: 1, title: 'Văn bản 1', html: '' }])
const activeWordTab = ref(1)
let nextWordTabId = 2
let origDocxBuf: ArrayBuffer | null = null // byte DOCX gốc của tab đang mở, để lưu giữ nguyên chỉ vá phần sửa
let origDocxName = ''
let origImgCount = 0, origTblCount = 0
const savedAt = ref('')
const notice = ref('')
const fontName = ref('Times New Roman')
const fontPt = ref(13)
const baseFontPt = ref(13) // cỡ chữ gốc tài liệu (Normal/docDefaults DOCX)
const textColor = ref('#1a1b23')
const highlight = ref('#fef08a')
const heading = ref('p')
const lineHeight = ref(1.5)
const findText = ref('')
const replaceText = ref('')
const paper = ref<'A4' | 'A5' | 'Letter'>('A4')
const orientation = ref<'portrait' | 'landscape'>('portrait')
const marginPreset = ref<'admin' | 'normal' | 'narrow' | 'wide'>('admin')
const docxMargins = ref<{ top: number; right: number; bottom: number; left: number } | null>(null) // lề thật từ pgMar của DOCX (học ONLYOFFICE giữ bố cục)
const showRuler = ref(true)
const zoom = ref(0.85)
const headerText = ref('')
const footerText = ref('')
const pageCount = ref(1)
const activePage = ref(1)
const wordCount = ref(0)
const charCount = ref(0)
const aiPrompt = ref('')
const aiBusy = ref(false)
const spellBusy = ref(false)
const spellResult = ref('')
const docxBusy = ref(false)
interface PdfIssue { level: 'error' | 'warning'; title: string; detail: string }
const pdfChecking = ref(false)
const pdfCheckOpen = ref(false)
const pdfIssues = ref<PdfIssue[]>([])
// --- Chức năng Word bổ sung ---
const columns = ref(1)
const watermarkOn = ref(false)
const watermarkText = ref('BẢN NHÁP')
const watermarkOpacity = ref(12)
const pageNumOn = ref(true)
const pageNumPos = ref<'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-right' | 'top-center'>('bottom-center')
const firstPageDifferent = ref(false)
const spaceBefore = ref(0)
const spaceAfter = ref(6)
const firstLineIndent = ref(0)
const listStyle = ref('disc')
const cellColor = ref('#dbeafe')
const colWidth = ref(160)
const paraCount = ref(0)
const charNoSpace = ref(0)
const speaking = ref(false)
const selectedImg = ref<HTMLImageElement | null>(null)
const selectedAnchor = ref<HTMLElement | null>(null)
const anchorZ = ref(0)
const anchorLabel = ref('')
const multiSel = ref<HTMLElement[]>([])
const imgWidth = ref(480)
const imgWrap = ref<'block' | 'left' | 'right' | 'front' | 'behind'>('block')
interface CommentItem { id: string; quote: string; text: string }
interface FootnoteItem { id: string; text: string }
const comments = ref<CommentItem[]>([])
const footnotes = ref<FootnoteItem[]>([])
const activeComment = ref('')
const bookmarks = ref<string[]>([])
const fnPlacements = ref<{ id: string; num: number; text: string; page: number }[]>([])
// --- Trạng thái định dạng theo con trỏ + Super Word ---
const fmt = ref({ bold: false, italic: false, underline: false, align: 'left' })
const findCase = ref(false)
const findInputRef = ref<HTMLInputElement | null>(null)
// --- Panel Tìm & thay riêng (không nằm trong ribbon): ô tìm/thay vẫn gắn
// cùng ref findText/replaceText/findCase/findWhole nên mọi hành vi tô vàng,
// đếm, thay thế giữ nguyên — chỉ đổi chỗ hiển thị.
const findPanelOpen = ref(false)
const findPanelStyle = ref<Record<string, string>>({})
function openFindPanel() {
  saveRange()
  findPanelOpen.value = true
  const r = scrollRef.value?.getBoundingClientRect()
  findPanelStyle.value = { top: ((r ? r.top : 220) + 8) + 'px' }
  nextTick(() => { findInputRef.value?.focus(); findInputRef.value?.select() })
}
function closeFindPanel() {
  findPanelOpen.value = false
  restoreRange()
  focusEditor()
}
function toggleFindPanel() {
  if (findPanelOpen.value) closeFindPanel()
  else openFindPanel()
}
const caseMode = ref('')
const formatPainterArmed = ref(false)
let copiedFormat: Record<string,string> | null = null
const findWhole = ref(false)
const tablePicker = ref(false)
const paraPop = ref(false)
const paraPopStyle = ref<Record<string, string>>({})
function toggleParaPop(ev: MouseEvent) {
  if (paraPop.value) { paraPop.value = false; return }
  const r = (ev.currentTarget as HTMLElement).getBoundingClientRect()
  paraPopStyle.value = {
    top: (r.bottom + 6) + 'px',
    left: Math.max(8, Math.min(r.left, window.innerWidth - 292)) + 'px',
  }
  paraPop.value = true
}
const pickerHover = ref({ r: 0, c: 0 })
const thumbPages = ref<string[]>([])
const thumbMenu = ref<{ n: number; x: number; y: number } | null>(null)
const dragPage = ref(0)
const dragOverPage = ref(0)
const aiAction = ref('summary')
const aiToolBusy = ref(false)
const aiPreview = ref('')
const aiHasSelection = ref(false)
const dictating = ref(false)
const formLocked = ref(false)
const ctxMenu = ref<{ x: number; y: number } | null>(null)
const ctxTarget = ref<HTMLElement | null>(null)
const ctxInTable = ref(false)
const ctxItems = [
  { op: 'rowAbove', label: 'Chèn hàng phía trên' }, { op: 'rowBelow', label: 'Chèn hàng phía dưới' },
  { op: 'colLeft', label: 'Chèn cột bên trái' }, { op: 'colRight', label: 'Chèn cột bên phải' },
  { op: 'delRow', label: 'Xóa hàng' }, { op: 'delCol', label: 'Xóa cột' },
  { op: 'mergeRight', label: 'Gộp ô bên phải' }, { op: 'mergeDown', label: 'Gộp ô bên dưới' },
  { op: 'split', label: 'Tách ô' },
]
interface DialogField { key: string; label: string; type?: string; rows?: number; placeholder?: string; options?: { value: string; label: string }[] }
interface DialogState { title: string; note?: string; kind?: string; html?: string; fields: DialogField[]; submitLabel?: string; extraLabel?: string }
const dialog = ref<DialogState | null>(null)
const dialogValues = ref<Record<string, string>>({})
let dialogCallback: ((v: Record<string, string>, extra: boolean) => void) | null = null
const sigCanvas = ref<HTMLCanvasElement | null>(null)
const mathSymbols = ['α','β','γ','π','θ','λ','μ','σ','Ω','∞','√','∑','∏','∫','∂','Δ','≈','≠','≤','≥','±','×','÷','→','⇒','∈','⊂','∪','∩','°','²','³','½','¼','¾']
const findCountTick = ref(0) // đếm lại số chỗ sau mỗi lần thay/sửa (innerText không reactive)
const findCount = computed(() => {
  void findCountTick.value
  if (!findText.value) return 0
  const text = editor()?.innerText || ''
  return findMatches(text).length
})
function updateFindCount() { findCountTick.value++ }
function findRegex(global = true): RegExp {
  const esc = findText.value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const body = findWhole.value ? `(?<![\\p{L}\\p{N}_])${esc}(?![\\p{L}\\p{N}_])` : esc
  return new RegExp(body, (global ? 'g' : '') + 'u' + (findCase.value ? '' : 'i'))
}
function findMatches(text: string): RegExpMatchArray[] {
  if (!findText.value) return []
  try { return Array.from(text.matchAll(findRegex(true))) } catch { return [] }
}
// --- Tô vàng tất cả kết quả tìm (mark.find-hl): chỉ để xem, không lưu/xuất ---
function unwrapMarks(root: HTMLElement) {
  root.querySelectorAll('mark.find-hl').forEach(m => {
    const p = m.parentNode; if (!p) return
    while (m.firstChild) p.insertBefore(m.firstChild, m)
    p.removeChild(m)
  })
}
function clearFindHighlight() {
  const el = editor(); if (!el) return
  unwrapMarks(el); el.normalize()
}
function restoreSelectionSilent(pos: { start: number; end: number } | null) {
  // Khôi phục vùng chọn theo vị trí ký tự, KHÔNG cướp tiêu điểm khỏi ô tìm
  const el = editor(), sel = window.getSelection()
  if (!el || !pos || !sel) return
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  let acc = 0, startNode: Text | null = null, startOff = 0, endNode: Text | null = null, endOff = 0, last: Text | null = null
  while (walker.nextNode()) {
    const n = walker.currentNode as Text; last = n
    const len = n.data.length
    if (!startNode && acc + len >= pos.start) { startNode = n; startOff = pos.start - acc }
    if (!endNode && acc + len >= pos.end) { endNode = n; endOff = pos.end - acc }
    acc += len
    if (startNode && endNode) break
  }
  if (!startNode) { if (last) { startNode = last; startOff = last.data.length } else return }
  if (!endNode) { endNode = startNode; endOff = startOff }
  try {
    const r = document.createRange()
    r.setStart(startNode, Math.min(startOff, startNode.data.length))
    r.setEnd(endNode, Math.min(endOff, endNode.data.length))
    sel.removeAllRanges(); sel.addRange(r)
  } catch { /* bỏ qua nếu vị trí không còn hợp lệ */ }
}
function highlightFind() {
  const el = editor(); if (!el) return
  const pos = caretOffset()
  clearFindHighlight()
  if (!findText.value) return
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const nodes: Text[] = []
  while (walker.nextNode()) { const n = walker.currentNode as Text; if (!n.parentElement?.closest('.auto-gap')) nodes.push(n) }
  // Ghép các text node thành văn bản phẳng kèm bản đồ vị trí → node: cụm từ
  // tìm có thể bị cắt ngang bởi nhiều node (gõ IME, phân trang, định dạng)
  // thì vẫn tô vàng đủ cả cụm. Trước đây khớp theo từng node riêng lẻ nên
  // cụm bị cắt là tô thiếu (chỉ tô được từ đầu) hoặc không tô được gì.
  let flat = ''
  const spans = nodes.map(n => { const s = flat.length; flat += n.data; return { node: n, start: s, end: s + n.data.length } })
  const matches = findMatches(flat)
  if (!matches.length) { restoreSelectionSilent(pos); return }
  const perNode = new Map<Text, Array<[number, number]>>()
  matches.forEach(m => {
    const ms = m.index ?? 0, me = ms + m[0].length
    spans.forEach(sp => {
      const s = Math.max(ms, sp.start), e = Math.min(me, sp.end)
      if (s < e) {
        const arr = perNode.get(sp.node) || []
        arr.push([s - sp.start, e - sp.start])
        perNode.set(sp.node, arr)
      }
    })
  })
  perNode.forEach((segs, n) => {
    const frag = document.createDocumentFragment()
    let last = 0
    segs.forEach(([s, e]) => {
      if (s > last) frag.appendChild(document.createTextNode(n.data.slice(last, s)))
      const mark = document.createElement('mark')
      mark.className = 'find-hl'
      mark.textContent = n.data.slice(s, e)
      frag.appendChild(mark)
      last = e
    })
    if (last < n.data.length) frag.appendChild(document.createTextNode(n.data.slice(last)))
    n.parentNode?.replaceChild(frag, n)
  })
  restoreSelectionSilent(pos)
}
let findHlTimer = 0
function scheduleHighlightFind() {
  window.clearTimeout(findHlTimer)
  findHlTimer = window.setTimeout(() => highlightFind(), 250)
}
// Tô vàng NGAY khi từ tìm đổi, không debounce: tô vàng luôn khớp đúng ô tìm,
// không còn vết tô vàng cũ của từ khóa dở dang (vd. chỉ còn "Tiếng" khi đang
// gõ "Tiếng Việt") và xóa ô tìm là hết tô vàng ngay. Trước đây debounce
// 250ms nên tô vàng chậm hơn ô tìm tới 250ms — quan sát trong khoảng đó
// sẽ thấy tô vàng thiếu chữ hoặc xóa ô tìm rồi mà vàng vẫn còn.
watch([findText, findCase, findWhole], () => highlightFind())
const thumbSheetStyle = computed(() => ({ aspectRatio: `${paperSize.value[0]} / ${paperSize.value[1]}` }))
function thumbInnerStyle(n: number) {
  const scale = 82 / (paperSize.value[0] * MM)
  return {
    width: paperSize.value[0] + 'mm',
    minHeight: pageHpx.value + 'px',
    padding: `${margins.value.top}mm ${margins.value.right}mm ${margins.value.bottom}mm ${margins.value.left}mm`,
    fontFamily: `'${fontName.value}', serif`, fontSize: baseFontPt.value + 'pt', lineHeight: String(lineHeight.value),
    transform: `scale(${scale})`,
    columnCount: columns.value > 1 ? String(columns.value) : undefined,
    columnGap: columns.value > 1 ? '8mm' : undefined,
  }
}
const uid = () => Math.random().toString(36).slice(2, 9)

const paperSize = computed(() => {
  const base = { A4: [210, 297], A5: [148, 210], Letter: [216, 279] }[paper.value]
  return orientation.value === 'portrait' ? base : [base[1], base[0]]
})
const pageW = computed(() => paperSize.value[0])
const margins = computed(() => docxMargins.value || ({
  admin: { top: 15, right: 18, bottom: 20, left: 32 },
  normal: { top: 20, right: 20, bottom: 20, left: 25 },
  narrow: { top: 12, right: 12, bottom: 12, left: 15 },
  wide: { top: 25, right: 25, bottom: 25, left: 35 },
}[marginPreset.value]))
const MM = 96 / 25.4
const PAGE_GAP = 28 // khoảng xám giữa 2 tờ giấy (px)
const pageHpx = computed(() => paperSize.value[1] * MM)
const sheetStyle = computed(() => ({
  width: paperSize.value[0] + 'mm',
  minHeight: (pageCount.value * pageHpx.value + (pageCount.value - 1) * PAGE_GAP) + 'px',
  padding: `${margins.value.top}mm ${margins.value.right}mm ${margins.value.bottom}mm ${margins.value.left}mm`,
  fontFamily: `'${fontName.value}', serif`, fontSize: baseFontPt.value + 'pt',
  lineHeight: String(lineHeight.value),
  // Mỗi trang là 1 tờ giấy trắng riêng, cách nhau khoảng xám trong suốt
  backgroundImage: `linear-gradient(to bottom, #fff 0, #fff ${pageHpx.value}px, transparent ${pageHpx.value}px, transparent ${pageHpx.value + PAGE_GAP}px)`,
  backgroundSize: `100% ${pageHpx.value + PAGE_GAP}px`,
  backgroundRepeat: 'repeat-y',
  columnCount: columns.value > 1 ? String(columns.value) : undefined,
  columnGap: columns.value > 1 ? '8mm' : undefined,
  columnRule: columns.value > 1 ? '1px solid #e5e7eb' : undefined,
}))
const overlayStyle = computed(() => ({
  width: paperSize.value[0] + 'mm',
  height: (pageCount.value * pageHpx.value + (pageCount.value - 1) * PAGE_GAP) + 'px',
}))
const pageTop = (n: number) => (n - 1) * (pageHpx.value + PAGE_GAP)
const wmStyle = (n: number) => ({ top: (pageTop(n) + pageHpx.value / 2) + 'px', opacity: watermarkOpacity.value / 100 })
const headStyle = (n: number) => ({ top: (pageTop(n) + margins.value.top * MM * 0.35) + 'px', left: margins.value.left + 'mm', right: margins.value.right + 'mm' })
const footStyle = (n: number) => ({ top: (pageTop(n) + pageHpx.value - margins.value.bottom * MM * 0.75) + 'px', left: margins.value.left + 'mm', right: margins.value.right + 'mm' })
const numStyle = (n: number) => {
  const top = pageNumPos.value.startsWith('top')
    ? pageTop(n) + margins.value.top * MM * 0.35
    : pageTop(n) + pageHpx.value - margins.value.bottom * MM * 0.45
  const align = pageNumPos.value.endsWith('right') ? 'right' : pageNumPos.value.endsWith('left') ? 'left' : 'center'
  return { top: top + 'px', left: margins.value.left + 'mm', right: margins.value.right + 'mm', textAlign: align as any }
}
const fnStyle = (n: number) => ({ top: (pageTop(n) + pageHpx.value - margins.value.bottom * MM - 68) + 'px', left: margins.value.left + 'mm', right: margins.value.right + 'mm' })
function footnotesOnPage(n: number) {
  const placed = fnPlacements.value.filter(f => f.page === n)
  if (placed.length) return placed
  // Dự phòng: mốc đo chưa ra trang (DOM vừa đổi) vẫn hiện chân trang 1,
  // không để chú thích chỉ nằm ở panel phải.
  if (!fnPlacements.value.length && n === 1) return footnotes.value.map((f, i) => ({ id: f.id, num: i + 1, text: f.text, page: 1 }))
  return placed
}
function dedupeFnRefs() {
  // Enter ngay sau mốc chú thích: trình duyệt nhân bản <sup class=fn-ref>
  // sang đoạn mới (mốc 2 cùng nội dung). Giữ mốc đầu, bỏ bản nhân bản.
  const el = editor(); if (!el) return
  const seen = new Set<string>()
  el.querySelectorAll('.fn-ref').forEach(n => {
    const r = n as HTMLElement, id = r.dataset.fn || ''
    if (!id || !seen.has(id)) { seen.add(id); return }
    const sel = window.getSelection()
    const caretInside = !!(sel?.rangeCount && r.contains(sel.anchorNode))
    const parent = r.parentElement
    r.remove()
    if (caretInside && parent?.isConnected) placeCaretIn(parent, false)
  })
}
function refreshFootnotes() {
  const el = editor(); if (!el) { fnPlacements.value = []; return }
  dedupeFnRefs()
  const refs = Array.from(el.querySelectorAll('.fn-ref')) as HTMLElement[]
  // Đánh số lại theo thứ tự xuất hiện
  const ordered: FootnoteItem[] = []
  refs.forEach((r, i) => {
    r.textContent = String(i + 1)
    const f = footnotes.value.find(x => x.id === r.dataset.fn)
    if (f) ordered.push(f)
  })
  if (ordered.length === footnotes.value.length) footnotes.value = ordered
  const elRect = el.getBoundingClientRect()
  fnPlacements.value = refs.map((r, i) => {
    const f = footnotes.value.find(x => x.id === r.dataset.fn)
    const oy = (r.getBoundingClientRect().top - elRect.top) / (zoom.value || 1)
    const page = Math.min(Math.max(1, pageCount.value), Math.max(1, Math.floor(Math.max(0, oy) / (pageHpx.value + PAGE_GAP)) + 1))
    return { id: r.dataset.fn || '', num: i + 1, text: f?.text || (r.title || '').replace(/^Chú thích:\s*/, ''), page }
  }).filter(f => f.text)
  // Mốc chú thích vừa chèn mà đo chưa ra trang: hiện ở chân trang đang xem
  if (!fnPlacements.value.length && footnotes.value.length && refs.length)
    fnPlacements.value = footnotes.value.map((f, i) => ({ id: f.id, num: i + 1, text: f.text, page: activePage.value }))
  bookmarks.value = Array.from(el.querySelectorAll('.bookmark')).map(b => (b as HTMLElement).dataset.bm || '').filter(Boolean)
}
const rulerMarksV = computed(() => Array.from({ length: Math.max(0, Math.floor((paperSize.value[1] - 1) / 10)) }, (_, i) => i + 1))
// --- Thước kẻ ngang kiểu MS Word: nền xám, số cm tính từ lề trái (0 ở mép lề), vạch chia 1mm/5mm/1cm,
// vùng lề xám đậm hơn 2 đầu, dấu thụt dạng đồng hồ cát (tam giác trên + tam giác dưới chụm tại 1 điểm, chữ nhật thụt trái nằm dưới) kéo được, nút L chọn kiểu tab ở góc trái ---
const rulerNums = computed(() => {
  const start = margins.value.left
  const end = pageW.value - margins.value.right
  const arr: { mm: number; label: number }[] = []
  for (let k = 1; start + k * 10 <= end; k++) arr.push({ mm: start + k * 10, label: k })
  return arr
})
// Gốc lưới vạch (mm) để vạch cm thẳng hàng với số: lưới bắt đầu ở mép lề trái
const ticksPos = computed(() => {
  const o = margins.value.left + 'mm 100%'
  return `${o}, ${o}, ${o}`
})
const tabTypes = [
  { key: 'left', title: 'Tab trái — bấm để đổi kiểu tab', svg: '<svg viewBox="0 0 16 16" width="14" height="14"><path d="M4 2v11h8" fill="none" stroke="#333" stroke-width="1.6"/></svg>' },
  { key: 'center', title: 'Tab giữa — bấm để đổi kiểu tab', svg: '<svg viewBox="0 0 16 16" width="14" height="14"><path d="M2 5h12M8 5v8" fill="none" stroke="#333" stroke-width="1.6"/></svg>' },
  { key: 'right', title: 'Tab phải — bấm để đổi kiểu tab', svg: '<svg viewBox="0 0 16 16" width="14" height="14"><path d="M12 2v11H4" fill="none" stroke="#333" stroke-width="1.6"/></svg>' },
  { key: 'decimal', title: 'Tab thập phân — bấm để đổi kiểu tab', svg: '<svg viewBox="0 0 16 16" width="14" height="14"><path d="M2 5h12M8 5v7" fill="none" stroke="#333" stroke-width="1.6"/><circle cx="12" cy="12.5" r="1.4" fill="#333"/></svg>' },
]
const tabType = ref(0)
const tabTypeSvg = computed(() => tabTypes[tabType.value].svg)
const tabTypeTitle = computed(() => tabTypes[tabType.value].title)
function cycleTabType() { tabType.value = (tabType.value + 1) % tabTypes.length }
// Thụt đoạn hiện tại (cm) — đọc từ block đang đặt con trỏ, để dấu thụt trên thước chạy theo đoạn
const paraTextIndentCm = ref(0)
const paraPadLeftCm = ref(0)
const firstLineMm = computed(() => margins.value.left + (paraPadLeftCm.value + paraTextIndentCm.value) * 10)
const hangMm = computed(() => margins.value.left + paraPadLeftCm.value * 10)
const leftMm = computed(() => margins.value.left + paraPadLeftCm.value * 10)
function refreshParaIndent() {
  const block = currentBlock()
  if (!block || !block.isConnected) return
  const cs = getComputedStyle(block)
  paraTextIndentCm.value = Math.round(((parseFloat(cs.textIndent) || 0) / MM / 10) * 100) / 100
  paraPadLeftCm.value = Math.round(((parseFloat(cs.paddingLeft) || 0) / MM / 10) * 100) / 100
}
let markerDrag: { kind: 'first' | 'hang' | 'left'; block: HTMLElement; startX: number; startPad: number; startTi: number; rectLeft: number; rectWidth: number } | null = null
function startMarkerDrag(kind: 'first' | 'hang' | 'left', ev: MouseEvent) {
  const block = currentBlock()
  if (!block) { flash('Đặt con trỏ vào đoạn cần chỉnh thụt dòng.'); return }
  saveRange()
  const rulerEl = (ev.currentTarget as HTMLElement).closest('.ruler') as HTMLElement | null
  if (!rulerEl) return
  const rect = rulerEl.getBoundingClientRect()
  markerDrag = { kind, block, startX: ev.clientX, startPad: paraPadLeftCm.value, startTi: paraTextIndentCm.value, rectLeft: rect.left, rectWidth: rect.width }
  window.addEventListener('pointermove', onMarkerDragMove)
  window.addEventListener('pointerup', onMarkerDragEnd, { once: true })
}
function onMarkerDragMove(ev: PointerEvent) {
  if (!markerDrag) return
  const { kind, block, startX, startPad, startTi, rectLeft, rectWidth } = markerDrag
  const xMm = (ev.clientX - rectLeft) / rectWidth * pageW.value
  const mL = margins.value.left
  const r1 = (v: number) => Math.round(v * 10) / 10
  if (kind === 'first') {
    // Thụt đầu dòng: không kéo qua trái quá mép lề (first line không ra ngoài lề như Word)
    const ti = Math.max(-startPad, Math.min(5, r1((xMm - mL) / 10 - startPad)))
    block.style.textIndent = ti ? ti + 'cm' : ''
    block.style.paddingLeft = startPad ? startPad + 'cm' : ''
    paraTextIndentCm.value = ti; paraPadLeftCm.value = startPad
  } else if (kind === 'hang') {
    // Thụt treo: đổi mép thân đoạn, giữ nguyên vị trí dòng đầu
    const p = Math.max(0, Math.min(5, r1((xMm - mL) / 10)))
    const ti = r1(startPad + startTi - p)
    block.style.paddingLeft = p ? p + 'cm' : ''
    block.style.textIndent = ti ? ti + 'cm' : ''
    paraPadLeftCm.value = p; paraTextIndentCm.value = ti
  } else {
    // Thụt trái: dời cả thân đoạn + dòng đầu cùng lúc, giữ nguyên khoảng thụt đầu dòng
    const dxCm = (ev.clientX - startX) / rectWidth * pageW.value / 10
    const p = Math.max(0, Math.min(5, r1(startPad + dxCm)))
    block.style.paddingLeft = p ? p + 'cm' : ''
    block.style.textIndent = startTi ? startTi + 'cm' : ''
    paraPadLeftCm.value = p; paraTextIndentCm.value = startTi
  }
}
function onMarkerDragEnd() {
  window.removeEventListener('pointermove', onMarkerDragMove)
  if (!markerDrag) return
  markerDrag = null
  // Đồng bộ ô chọn thụt đầu dòng ở ribbon khi kết quả khớp đúng mẫu của nó
  const ti = paraTextIndentCm.value, pad = paraPadLeftCm.value
  if (pad === 0 && ti >= 0) firstLineIndent.value = ti
  else if (ti < 0 && pad === -ti) firstLineIndent.value = ti
  refreshParaIndent()
  onInput()
}

function flash(msg: string) {
  notice.value = msg
  window.setTimeout(() => { if (notice.value === msg) notice.value = '' }, 6000)
}
function editor(): HTMLElement | null { return editorRef.value }
function focusEditor() { try { editor()?.focus({ preventScroll: true }) } catch { editor()?.focus() } }

// --- Định dạng: giữ vùng chọn khi bấm ribbon/ô màu, áp đúng vùng chọn ---
let savedRange: Range | null = null
let savedOffset: { start: number; end: number } | null = null
function saveRange() {
  const el = editor(), sel = window.getSelection()
  if (!el || !sel?.rangeCount || !el.contains(sel.anchorNode)) return
  const r = sel.getRangeAt(0)
  if (r.collapsed && savedRange && !savedRange.collapsed && el.contains(savedRange.startContainer) && document.activeElement !== el) return
  savedRange = r.cloneRange()
  try { savedOffset = caretOffset() } catch { /* caretOffset khai báo phía dưới, gọi lúc chạy */ }
}
function restoreRange(): boolean {
  const el = editor(); if (!el) return false
  try { el.focus({ preventScroll: true }) } catch { el.focus() }
  const sel = window.getSelection()
  if (savedRange && el.contains(savedRange.startContainer)) {
    sel?.removeAllRanges(); sel?.addRange(savedRange.cloneRange())
    return true
  }
  if (savedOffset) { restoreCaret(savedOffset, true); return true }
  return !!(sel?.rangeCount && el.contains(sel.anchorNode))
}
function exec(cmd: string, value?: string) {
  if (cmd === 'undo' && structuralUndo && undoStructural()) return
  // Canh doan khi dang chon hop chu/shape: ap vao chu trong hop
  const alignMap: Record<string, string> = { justifyLeft: 'left', justifyCenter: 'center', justifyRight: 'right', justifyFull: 'justify' }
  if (alignMap[cmd]) {
    const targets = (multiSel.value.length ? [...multiSel.value] : selectedAnchor.value ? [selectedAnchor.value] : [])
      .filter(n => n.tagName !== 'IMG')
    const sel = window.getSelection()
    const editing = targets.some(n => n.classList.contains('editing-anchor'))
    if (targets.length && !editing) {
      targets.forEach(n => {
        n.style.textAlign = alignMap[cmd]
        n.querySelectorAll('span,p,div,li,td').forEach(c => { (c as HTMLElement).style.textAlign = alignMap[cmd] })
      })
      fmt.value.align = alignMap[cmd] as typeof fmt.value.align
      onInput()
      flash('Đã canh ' + (alignMap[cmd] === 'center' ? 'giữa' : alignMap[cmd] === 'right' ? 'phải' : alignMap[cmd] === 'justify' ? 'đều hai bên' : 'trái') + ' chữ trong hộp.')
      return
    }
  }
  restoreRange()
  document.execCommand('styleWithCSS', false, 'true')
  document.execCommand(cmd, false, value)
  saveRange(); syncSelection(); onInput(); requestAnimationFrame(()=>paginate())
}
// Áp một thuộc tính chữ cho đúng vùng chọn bằng cách bọc từng đoạn chữ
// (text node) trong <span> ngay tại chỗ. Không dùng insertHTML/execCommand
// thay thế vùng chọn: cách đó làm mất đậm/nghiêng của thẻ cha bao ngoài
// vùng chọn và thu vùng chọn về con trỏ. Bọc tại chỗ giữ nguyên mọi
// định dạng cha/con, rồi chọn lại đúng vùng vừa sửa.
function applyInlineStyle(prop: string, value: string): boolean {
  const el = editor()
  if (!el || !restoreRange()) return false
  const sel = window.getSelection()
  if (!sel?.rangeCount || sel.isCollapsed) return false
  const range = sel.getRangeAt(0)
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const targets: { node: Text; start: number; end: number }[] = []
  while (walker.nextNode()) {
    const node = walker.currentNode as Text
    if (!node.data || node.parentElement?.closest('.auto-gap')) continue
    if (!range.intersectsNode(node)) continue
    const start = node === range.startContainer ? range.startOffset : 0
    const end = node === range.endContainer ? range.endOffset : node.data.length
    if (end > start) targets.push({ node, start, end })
  }
  if (!targets.length) return false
  const wrapped: HTMLElement[] = []
  // Xử lý ngược để tách text node không làm lệch các mục còn lại
  for (const t of [...targets].reverse()) {
    let segment = t.node
    if (t.end < segment.data.length) segment.splitText(t.end)
    if (t.start > 0) segment = segment.splitText(t.start)
    const span = document.createElement('span')
    span.style.setProperty(prop, value)
    // Span mới tự mang đậm/nghiêng/gạch chân đang có của đoạn chữ: nếu chỉ
    // dựa vào thẻ cha bao ngoài, các bước sau (phân trang gộp khối bằng
    // innerHTML, cắt khối qua trang) có thể làm mất thẻ cha và chữ mất
    // đậm/nghiêng dù cỡ chữ vẫn đổi.
    const parent = segment.parentElement
    if (parent) {
      const cs = getComputedStyle(parent)
      if (parseInt(cs.fontWeight) >= 600 || cs.fontWeight === 'bold') span.style.fontWeight = cs.fontWeight
      if (cs.fontStyle === 'italic' || cs.fontStyle === 'oblique') span.style.fontStyle = cs.fontStyle
      if (cs.textDecorationLine && cs.textDecorationLine !== 'none') span.style.textDecorationLine = cs.textDecorationLine
    }
    segment.parentNode?.insertBefore(span, segment)
    span.appendChild(segment)
    wrapped.unshift(span)
  }
  // Chọn lại đúng vùng vừa đổi (không thu về con trỏ)
  const r = document.createRange()
  r.setStart(wrapped[0], 0)
  r.setEnd(wrapped[wrapped.length - 1], wrapped[wrapped.length - 1].childNodes.length)
  el.focus()
  sel.removeAllRanges(); sel.addRange(r)
  saveRange(); syncSelection(); onInput()
  // Phân trang chạy sau onInput (debounce) và trình duyệt có thể trả tiêu
  // điểm về ô chọn cỡ/font sau khi đóng danh sách: chọn lại vùng vừa sửa
  // sau khi phân trang xong để vùng chọn + nút B/I không bị mất.
  const offsets = caretOffset()
  window.setTimeout(() => {
    paginate()
    restoreCaret(offsets, true)
    saveRange(); syncSelection()
  }, 260)
  return true
}
function applyFontName() {
  if (!applyInlineStyle('font-family', `'${fontName.value}'`)) exec('fontName', fontName.value)
}
function applyColor(cmd: string, value: string) {
  // Ô màu lấy mất tiêu điểm: khôi phục vùng chọn đã lưu rồi mới tô
  const prop = cmd === 'hiliteColor' ? 'background-color' : 'color'
  if (!applyInlineStyle(prop, value)) {
    restoreRange()
    document.execCommand('styleWithCSS', false, 'true')
    document.execCommand(cmd, false, value)
    saveRange(); onInput()
  }
}
function applyFontSize() {
  if (!applyInlineStyle('font-size', fontPt.value + 'pt')) {
    flash('Hãy bôi đen đoạn chữ cần đổi cỡ trước.')
    restoreRange()
  }
}
function bumpSize(delta: number) {
  const sizes=[8,9,10,11,12,13,14,16,18,20,24,28,32,36,48,72]; const i=sizes.reduce((b,v,j)=>Math.abs(v-fontPt.value)<Math.abs(sizes[b]-fontPt.value)?j:b,0); fontPt.value=sizes[Math.max(0,Math.min(sizes.length-1,i+(delta>0?1:-1)))]; applyFontSize()
}
function applyHeading() { exec('formatBlock', heading.value) }
function applyLineHeight() { onInput() }
function syncSelection() {
  saveRange()
  { const c = cellAtCaret(); if (c) lastTableCell = c }
  try {
    fmt.value = {
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      align: selectedAnchor.value?.isConnected && selectedAnchor.value.tagName !== 'IMG'
        ? (['center', 'right', 'justify'].includes(getComputedStyle(selectedAnchor.value).textAlign) ? getComputedStyle(selectedAnchor.value).textAlign : 'left')
        : document.queryCommandState('justifyCenter') ? 'center'
        : document.queryCommandState('justifyRight') ? 'right'
        : document.queryCommandState('justifyFull') ? 'justify' : 'left',
    }
    const fn = document.queryCommandValue('fontName').replace(/['"]/g, '').split(',')[0].trim()
    if (fn) fontName.value = fn
  } catch { /* trình duyệt không hỗ trợ queryCommand */ }
  const block = currentBlock()
  if (block) {
    const tag = (block.tagName || '').toLowerCase()
    heading.value = ['h1', 'h2', 'h3', 'blockquote'].includes(tag) ? tag : 'p'
    const sel = window.getSelection()
    const node = sel?.anchorNode
    const host = node?.nodeType === Node.ELEMENT_NODE ? node as HTMLElement : node?.parentElement
    if (host && host.isConnected) {
      // queryCommandState ở ranh giới đầu vùng chọn có thể báo sai: bổ sung
      // bằng kiểu chữ thật đang hiển thị để nút B/I/U sáng đúng.
      const cs = getComputedStyle(host)
      fmt.value = {
        ...fmt.value,
        bold: fmt.value.bold || parseInt(cs.fontWeight) >= 600 || cs.fontWeight === 'bold',
        italic: fmt.value.italic || cs.fontStyle === 'italic' || cs.fontStyle === 'oblique',
        underline: fmt.value.underline || (cs.textDecorationLine || '').includes('underline'),
      }
      const px = parseFloat(cs.fontSize)
      if (px) fontPt.value = Math.round(px * 72 / 96)
      const ff = getComputedStyle(host).fontFamily.replace(/['"]/g, '').split(',')[0].trim()
      if (ff) fontName.value = ff
    }
  }
  refreshParaIndent()
}

// --- Chèn ---
function insertHtml(html: string) {
  const scrollTop = scrollRef.value?.scrollTop || 0
  restoreRange()
  document.execCommand('insertHTML', false, html)
  saveRange(); onInput()
  requestAnimationFrame(() => { if (scrollRef.value) scrollRef.value.scrollTop = scrollTop })
}
// Chèn khối cấp cao nhất trực tiếp vào DOM (không qua execCommand insertHTML):
// execCommand khi con trỏ nằm trong đoạn văn dễ lồng/bỏ mất khối rỗng
// .page-break vào trong <p>, vòng phân trang chỉ xét con trực tiếp của
// editor nên không thấy ngắt trang -> mẫu dính cùng tờ với nội dung cũ.
function insertBlocksHtml(html: string, opts: { fallback?: 'start' | 'end'; caretAt?: 'start' | 'end'; scrollToCaret?: boolean } = {}) {
  const el = editor()
  if (!el) return
  const tpl = document.createElement('template')
  tpl.innerHTML = html
  const nodes = Array.from(tpl.content.childNodes)
  if (!nodes.length) return
  // Bấm ribbon/dialog làm mất selection trong editor: khôi phục con trỏ đã
  // lưu trước, nếu không bảng/ảnh rơi xuống cuối tài liệu (trang 2).
  const sel0 = window.getSelection()
  if (!(sel0?.rangeCount && sel0.anchorNode && el.contains(sel0.anchorNode))) restoreRange()
  const sel = window.getSelection()
  const hasCaret = !!(sel?.rangeCount && sel.anchorNode && el.contains(sel.anchorNode))
  let firstInserted: Node | null = null
  let lastInserted: Node | null = null
  const place = (before: Node | null) => {
    nodes.forEach(n => el.insertBefore(n, before))
    firstInserted = nodes[0]; lastInserted = nodes[nodes.length - 1]
  }
  if (!hasCaret) {
    place(opts.fallback === 'end' ? null : el.firstChild)
  } else {
    const range = sel!.getRangeAt(0)
    if (!range.collapsed) range.deleteContents()
    if (range.startContainer === el) {
      place(el.childNodes[range.startOffset] || null)
    } else {
      let top: Node = range.startContainer
      while (top.parentNode && top.parentNode !== el) top = top.parentNode
      if (top.parentNode !== el || (top as HTMLElement).tagName === 'TABLE' || (top as HTMLElement).classList?.contains('auto-gap') || (top as HTMLElement).classList?.contains('float-box') || (top as HTMLElement).classList?.contains('toc')) {
        // Con trỏ trong bảng: chèn sau cả bảng gồm mảnh tiếp nối qua trang
        let ref: Node | null = top.nextSibling
        while (ref && ((ref as HTMLElement).classList?.contains('auto-gap') || (ref as HTMLElement).hasAttribute?.('data-cont'))) ref = ref.nextSibling
        place(ref)
      } else {
        const topEl = top as HTMLElement
        const beforeRange = document.createRange()
        beforeRange.setStart(topEl, 0); beforeRange.setEnd(range.startContainer, range.startOffset)
        const afterRange = document.createRange()
        afterRange.setStart(range.startContainer, range.startOffset); afterRange.setEnd(topEl, topEl.childNodes.length)
        const mkPart = (frag: DocumentFragment) => {
          const c = topEl.cloneNode(false) as HTMLElement
          c.appendChild(frag)
          return (c.innerText?.trim() || c.querySelector('img,table')) ? c : null
        }
        const beforeNode = mkPart(beforeRange.cloneContents())
        const afterNode = mkPart(afterRange.cloneContents())
        const anchor = topEl.nextSibling
        topEl.remove()
        if (beforeNode) el.insertBefore(beforeNode, anchor)
        place(anchor)
        if (afterNode) el.insertBefore(afterNode, anchor)
      }
    }
  }
  const scrollTop = scrollRef.value?.scrollTop || 0
  focusEditor()
  // Con trỏ không đặt vào khối ngắt trang rỗng
  const usable = nodes.filter(n => !(n as HTMLElement).classList?.contains('page-break'))
  const target = (opts.caretAt === 'start' ? (usable[0] || firstInserted) : (usable[usable.length - 1] || lastInserted)) as HTMLElement | null
  if (target && sel) {
    const r = document.createRange()
    r.setStart(target, 0); r.collapse(true)
    sel.removeAllRanges(); sel.addRange(r)
  }
  saveRange(); onInput()
  // Phân trang ngay (không chờ debounce) để ngắt trang tạo tờ riêng tức thì
  keepCaretVisibleUntil = Date.now() + 900
  keepCaretBlock = ((firstInserted as Node | null) instanceof HTMLElement ? firstInserted : target) as HTMLElement | null
  requestAnimationFrame(() => {
    paginate()
    if (opts.scrollToCaret && target) {
      // Ngắt trang: con trỏ sang tờ mới và cuộn tới tờ mới
      const r = document.createRange(); r.setStart(target, 0); r.collapse(true)
      const s2 = window.getSelection(); s2?.removeAllRanges(); s2?.addRange(r); saveRange()
      const anchorEl = ((firstInserted as HTMLElement | null)?.classList?.contains('page-break') ? target : firstInserted instanceof HTMLElement ? firstInserted : target) as HTMLElement
      if (scrollRef.value && anchorEl?.isConnected) {
        const sc = scrollRef.value, scr = sc.getBoundingClientRect(), ar = anchorEl.getBoundingClientRect()
        sc.scrollTop += (ar.top - scr.top) - 110
      }
    } else if (scrollRef.value) scrollRef.value.scrollTop = scrollTop
    if (target && (target as HTMLElement).isConnected && document.activeElement === el) { const r2 = document.createRange(); r2.setStart(target, 0); r2.collapse(true); const s3 = window.getSelection(); if (!s3?.rangeCount || !el.contains(s3.anchorNode)) { s3?.removeAllRanges(); s3?.addRange(r2); saveRange() } }
    repaintSheet()
  })
}
// --- Hộp nhập trong app (thay prompt của trình duyệt) ---
function openDialog(state: DialogState, values: Record<string, string>, cb: (v: Record<string, string>, extra: boolean) => void) {
  saveRange()
  dialog.value = state
  dialogValues.value = { ...values }
  dialogCallback = cb
  if (state.kind === 'signature') nextTick(() => sigClear())
}
function closeDialog() { dialog.value = null; dialogCallback = null; restoreRange() }
function submitDialog(extra = false) {
  const cb = dialogCallback, values = { ...dialogValues.value }
  dialog.value = null; dialogCallback = null
  restoreRange()
  cb?.(values, extra)
}
// --- Bảng liệt kê phím tắt (nút "?" ở thanh trạng thái) ---
function openShortcuts() {
  const rows: [string, string][] = [
    ['Ctrl+S', 'Lưu văn bản'], ['Ctrl+F', 'Tìm trong văn bản'], ['Ctrl+H', 'Tìm & thay'],
    ['Ctrl+K', 'Chèn liên kết'], ['Ctrl+Enter', 'Ngắt trang'], ['Ctrl+Home', 'Về đầu văn bản'],
    ['Ctrl+B / I / U', 'Đậm / Nghiêng / Gạch chân'],
    ['Ctrl+E / L / R / J', 'Căn giữa / Căn trái / Căn phải / Căn đều'],
    ['Ctrl+Z / Y', 'Hoàn tác / Làm lại'], ['Ctrl+A', 'Chọn hết văn bản'],
  ]
  const html = '<div class="shortcut-list">' + rows.map(([k, d]) => `<div class="shortcut-row"><kbd>${k}</kbd><span>${d}</span></div>`).join('') + '</div>'
  openDialog({ title: 'Phím tắt', note: 'Các phím tắt dùng trong trình soạn Word.', html, fields: [], submitLabel: 'Đóng' }, {}, () => {})
}
function insertTable(rows = 3, cols = 3) {
  tablePicker.value = false; pickerHover.value = { r: 0, c: 0 }
  rows = Math.min(30, Math.max(1, rows)); cols = Math.min(12, Math.max(1, cols))
  let html = '<table class="doc-table"><tbody>'
  for (let r = 0; r < rows; r++) {
    html += '<tr>' + Array.from({ length: cols }, (_, c) =>
      `<td>${r === 0 ? `<b>Tiêu đề ${c + 1}</b>` : '&nbsp;'}</td>`).join('') + '</tr>'
  }
  insertBlocksHtml(html + '</tbody></table><p></p>', { fallback: 'end', caretAt: 'end', scrollToCaret: true })
}
function insertImageFile(ev: Event) {
  const file = (ev.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => insertBlocksHtml(`<p style="text-align:center"><img src="${reader.result}" style="width:min(480px,100%);max-width:100%;height:auto" alt="Ảnh chèn trong văn bản"/></p><p></p>`, { fallback: 'end', caretAt: 'end', scrollToCaret: true })
  reader.readAsDataURL(file)
  ;(ev.target as HTMLInputElement).value = ''
}
function insertImageUrl() {
  openDialog({ title: 'Ảnh từ link', fields: [{ key: 'url', label: 'Link ảnh', placeholder: 'https://…' }], submitLabel: 'Chèn ảnh' }, { url: '' }, v => {
    const url = v.url.trim()
    if (/^https?:\/\//.test(url)) insertBlocksHtml(`<p style="text-align:center"><img src="${escHtml(url)}" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'480\' height=\'240\'><rect width=\'100%\' height=\'100%\' fill=\'#e2e8f0\'/><text x=\'50%\' y=\'50%\' font-size=\'18\' text-anchor=\'middle\' fill=\'#475569\'>Ảnh từ link chưa tải được</text></svg>')" style="width:min(480px,100%);max-width:100%;height:auto" alt="Ảnh từ link"/></p><p></p>`, { fallback: 'end', caretAt: 'end', scrollToCaret: true })
    else flash('Link ảnh chưa đúng, cần bắt đầu bằng https://')
  })
}
function insertLink() {
  const selText = window.getSelection()?.toString() || ''
  openDialog({ title: 'Chèn liên kết', note: selText ? 'Liên kết sẽ gắn vào đoạn chữ đang bôi đen.' : 'Chưa bôi đen chữ: địa chỉ sẽ hiện thành chữ liên kết.',
    fields: [{ key: 'url', label: 'Địa chỉ liên kết', placeholder: 'https://…' }], submitLabel: 'Chèn liên kết' }, { url: '' }, v => {
    let url = v.url.trim()
    if (!url) return
    if (!/^(https?:|mailto:)/i.test(url)) url = 'https://' + url
    const sel = window.getSelection()
    if (sel && !sel.isCollapsed) exec('createLink', url)
    else insertHtml(`<a href="${escHtml(url)}">${escHtml(url)}</a>&nbsp;`)
  })
}
// Thêm trang trống (như thêm slide trắng): tờ trắng mới sau trang đang chọn,
// nội dung cũ giữ nguyên, con trỏ sang tờ mới gõ được. Khác Ngắt trang
// (Ngắt trang cắt nội dung tại con trỏ sang tờ sau).
// Gộp phần tiếp nối (data-cont) chỉ khi khối trước cùng thẻ: chèn ngắt trang
// giữa hai mảnh bảng từng làm mảnh sau bị nhét vào <p> rỗng -> mất bảng/trang.
function mergeCont(root: HTMLElement) {
  root.querySelectorAll('[data-cont]').forEach(n => {
    const prev = n.previousElementSibling as HTMLElement | null
    const el = n as HTMLElement
    if (!prev || prev.classList.contains('page-break') || prev.classList.contains('auto-gap') || prev.tagName !== el.tagName) { el.removeAttribute('data-cont'); return }
    if (el.tagName === 'TABLE') {
      const tb = el.querySelector('tbody') || el, ptb = prev.querySelector('tbody') || prev
      Array.from(tb.children).forEach(r => ptb.appendChild(r)); el.remove()
    } else { prev.innerHTML += el.innerHTML; el.remove() }
  })
}
let structuralUndo: { html: string; label: string; page: number; scroll: number } | null = null
function pushStructuralUndo(label: string) { structuralUndo = { html: cleanHtml(), label, page: activePage.value, scroll: scrollRef.value?.scrollTop || 0 } }
function undoStructural(): boolean {
  const el = editor(); if (!el || !structuralUndo) return false
  const { html, label, page, scroll } = structuralUndo; structuralUndo = null
  el.innerHTML = html || '<p></p>'
  selectedAnchor.value = null; selectedImg.value = null; multiSel.value = []
  onInput(); paginate(); decorateBoxes()
  activePage.value = Math.max(1, Math.min(page || 1, pageCount.value))
  nextTick(() => { paginate(); focusEditor(); if (scrollRef.value) scrollRef.value.scrollTop = scroll || 0 })
  flash('Đã hoàn tác: ' + label + '. Nội dung đã khôi phục.')
  return true
}
// Ranh giới trang: phân trang chèn .auto-gap NGAY SAU .page-break, nên cặp
// page-break+auto-gap chỉ là MỘT ranh giới. Đếm cả hai từng sinh nhóm trang
// rỗng ma: kéo thumbnail chỉ dời nhóm rỗng (thứ tự nội dung không đổi),
// kéo ngược lại còn sinh thêm trang thừa. auto-gap đứng một mình = tràn
// trang tự nhiên; page-break không có auto-gap kề sau (chưa phân trang lại)
// vẫn là ranh giới; hai page-break liên tiếp vẫn tạo trang trắng thật.
function isPageSeparator(h: HTMLElement): boolean {
  if (h.classList.contains('auto-gap')) return true
  if (!h.classList.contains('page-break')) return false
  const next = h.nextElementSibling as HTMLElement | null
  return !(next && next.classList.contains('auto-gap'))
}
function pageGroups(el: HTMLElement): HTMLElement[][] {
  const groups: HTMLElement[][] = [[]]
  const absolute: HTMLElement[] = []
  Array.from(el.children).forEach(c => {
    const h = c as HTMLElement
    if (h.classList.contains('auto-gap') || h.classList.contains('page-break')) {
      if (isPageSeparator(h)) groups.push([])
    } else if (h.classList.contains('float-box') || (h.tagName === 'IMG' && h.style.position === 'absolute' && !h.classList.contains('docx-anchor'))) {
      // Hình khối/hộp chữ/hình neo được chèn ở cuối editor, vị trí thật nằm ở
      // style.top: thuộc trang nào phải tính theo top, không theo thứ tự DOM
      // (theo DOM thì hình trang 1 bị xếp vào trang cuối, move trang không đi
      // cùng chữ và thumbnail hiện hình ở tờ cuối).
      absolute.push(h)
    } else groups[groups.length - 1].push(h)
  })
  const stride = pageHpx.value + PAGE_GAP
  const absPage = (h: HTMLElement) => Math.max(0, Math.floor(Math.max(0, Number.parseFloat(h.style.top || '0') || 0) / stride))
  // Nhóm rỗng đầu/cuối do ngắt trang thừa không phải trang thật, trừ khi có
  // hình neo nằm trên tờ đó (trang chỉ có shape vẫn là trang thật).
  while (groups.length > 1 && !groups[0].length && !absolute.some(h => absPage(h) === 0)) { groups.shift(); absolute.forEach(h => { const t = Number.parseFloat(h.style.top || '0') || 0; if (t >= stride) h.style.top = Math.round(t - stride) + 'px' }) }
  while (groups.length > 1 && !groups[groups.length - 1].length && !absolute.some(h => absPage(h) >= groups.length - 1)) groups.pop()
  absolute.forEach(h => groups[Math.min(groups.length - 1, absPage(h))].push(h))
  return groups
}
// Hình khối/hộp chữ (.float-box) và hình neo trước/sau chữ (img absolute)
// neo theo tọa độ tuyệt đối của TOÀN văn bản (style.top px), không chảy theo
// chữ: dời/thêm/xóa trang mà không dịch top thì hình ở lại trang cũ trong khi
// chữ đã sang trang khác. Dịch top theo đúng số tờ trang thay đổi, vị trí
// tương đối trong tờ giữ nguyên. .docx-anchor neo theo đoạn (top mm) nên tự
// đi theo đoạn, không dịch ở đây.
function sheetAbsoluteNodes(el: HTMLElement): HTMLElement[] {
  return Array.from(el.querySelectorAll('.float-box, img')).filter(n => {
    const h = n as HTMLElement
    return !h.classList.contains('docx-anchor') && (h.classList.contains('float-box') || h.style.position === 'absolute')
  }) as HTMLElement[]
}
function shiftAbsoluteByPage(el: HTMLElement, mapPage: (oldPage: number) => number) {
  const stride = pageHpx.value + PAGE_GAP
  sheetAbsoluteNodes(el).forEach(h => {
    const top = Number.parseFloat(h.style.top || '0') || 0
    const oldPage = Math.max(1, Math.floor(Math.max(0, top) / stride) + 1)
    const delta = (mapPage(oldPage) - oldPage) * stride
    if (delta) h.style.top = Math.round(top + delta) + 'px'
  })
}
function addBlankPage(afterPage: number) {
  const el = editor(); if (!el) return
  pushStructuralUndo('thêm trang trống')
  // Dựng lại theo nhóm trang: chèn tay page-break+empty+page-break trước trang
  // kế cộng với ngắt trang sẵn có thành 2 ranh giới thừa (3 trang nhảy 5).
  // Nhóm lấy trước khi dịch hình neo để hình giữ đúng trang của nó.
  const groups = pageGroups(el)
  shiftAbsoluteByPage(el, p => p > afterPage ? p + 1 : p)
  const empty = document.createElement('p'); empty.innerHTML = '<br/>'; empty.dataset.blankPage = '1'
  groups.splice(Math.max(0, Math.min(afterPage, groups.length)), 0, [empty])
  rebuildPageGroups(el, groups)
  activePage.value = afterPage + 1
  onInput(); paginate()
  nextTick(() => {
    if (empty.isConnected) { focusEditor(); placeCaretIn(empty, false) }
    goPage(afterPage + 1)
    requestAnimationFrame(() => { if (empty.isConnected) placeCaretIn(empty, false) })
  })
  flash(afterPage > 0 ? 'Đã thêm trang trống sau trang ' + afterPage + '. Gõ nội dung vào tờ trắng mới.' : 'Đã thêm trang trống ở đầu văn bản. Gõ nội dung vào tờ trắng mới.')
}
function rebuildPageGroups(el: HTMLElement, groups: HTMLElement[][]) {
  const kept = groups.filter((g, i) => g.length || i < groups.length - 1)
  el.innerHTML = ''
  kept.forEach((g, i) => {
    if (i > 0) { const b = document.createElement('div'); b.className = 'page-break'; el.appendChild(b) }
    if (g.length) {
      // Nhóm chỉ có đoạn rỗng = trang trống thật (thêm trang/dời trang trống
      // lên đầu): đánh dấu để paginate chèn đệm, nếu không chữ trang sau
      // chảy lên trang 1 còn shape neo tuyệt đối ở trang 2 (tách nhau).
      if (!g.some(h => (h.innerText || '').trim() || h.querySelector('img,table') || h.classList.contains('float-box'))) g[0].dataset.blankPage = '1'
      g.forEach(h => el.appendChild(h))
    } else { const p = document.createElement('p'); p.innerHTML = '<br/>'; p.dataset.blankPage = '1'; el.appendChild(p) }
  })
  if (!el.children.length) el.innerHTML = '<p></p>'
}
function movePage(from: number, to: number) {
  const el = editor(); if (!el || from === to || from < 1 || to < 1) return
  pushStructuralUndo('dời trang')
  const groups = pageGroups(el)
  if (from > groups.length || to > groups.length) { flash('Chưa dời được trang, thử kéo lại giúp em.'); return }
  // Hình neo tuyệt đối phải đi theo trang của nó (trang bị dời và các trang
  // nằm giữa đều đổi vị trí), nếu không chữ xuống trang mới còn hình ở lại.
  const order = groups.map((_, i) => i + 1)
  const [movedPage] = order.splice(from - 1, 1)
  order.splice(to - 1, 0, movedPage)
  const newPos = new Map(order.map((oldPage, i) => [oldPage, i + 1]))
  shiftAbsoluteByPage(el, p => newPos.get(p) || p)
  const [moved] = groups.splice(from - 1, 1)
  groups.splice(to - 1, 0, moved)
  rebuildPageGroups(el, groups)
  activePage.value = to
  onInput(); paginate(); nextTick(() => goPage(to))
  flash('Đã dời trang ' + from + ' tới vị trí ' + to + '.')
}
function dropPage(to: number, ev?: DragEvent) {
  const from = dragPage.value || Number(ev?.dataTransfer?.getData('text/plain')) || 0
  dragPage.value = 0; dragOverPage.value = 0
  if (from && from !== to) movePage(from, to)
}
function deletePage(n: number) {
  const el = editor(); if (!el) return
  const groups = pageGroups(el)
  const group = groups[n - 1]
  if (!group) return
  if (pageCount.value <= 1) { flash('Văn bản chỉ còn một trang.'); return }
  const hasContent = group.some(h => (h.innerText || '').trim() || h.querySelector('img,table'))
  const doDelete = () => {
    pushStructuralUndo('xóa trang ' + n)
    const gs = pageGroups(el)
    shiftAbsoluteByPage(el, p => p > n ? p - 1 : p)
    gs.splice(n - 1, 1)
    rebuildPageGroups(el, gs)
    activePage.value = Math.max(1, Math.min(n, pageCount.value - 1))
    onInput(); paginate(); nextTick(() => goPage(activePage.value))
    flash('Đã xóa trang ' + n + '.')
  }
  if (!hasContent) { doDelete(); return }
  openDialog({ title: 'Xóa trang ' + n + '?', note: 'Trang này có nội dung. Xóa trang sẽ xóa luôn nội dung trên trang đó.', fields: [], submitLabel: 'Xóa trang' }, {}, doDelete)
}
function deleteBlankPage(n: number) {
  const el = editor(); if (!el) return
  const groups = pageGroups(el)
  const group = groups[n - 1]
  if (!group) return
  const hasContent = group.some(h => (h.innerText || '').trim() || h.querySelector('img,table'))
  if (hasContent) { flash('Trang ' + n + ' có nội dung nên không xóa. Chỉ xóa được trang trống.'); return }
  if (pageCount.value <= 1) { flash('Văn bản chỉ còn một trang.'); return }
  group.forEach(h => h.remove())
  // Bỏ một ngắt trang kề bên để số trang giảm đúng một tờ
  const breaks = Array.from(el.children).filter(c => (c as HTMLElement).classList.contains('page-break')) as HTMLElement[]
  const target = breaks[Math.min(n - 1, breaks.length - 1)]
  if (target) target.remove()
  if (!el.children.length) el.innerHTML = '<p></p>'
  activePage.value = Math.max(1, Math.min(n, pageCount.value - 1))
  onInput(); paginate(); nextTick(() => goPage(activePage.value))
  flash('Đã xóa trang trống ' + n + '.')
}
function insertPageBreak() {
  // Ngắt trang đúng tại con trỏ: phần sau sang tờ mới, con trỏ + view ở tờ
  // mới (không nhảy về trang đầu). Viết riêng thay vì insertBlocksHtml vì
  // khối rỗng + cuộn theo div ngắt từng làm view/con trỏ lạc trang.
  const el = editor(); if (!el) return
  pushStructuralUndo('ngắt trang')
  const sel0 = window.getSelection()
  if (!(sel0?.rangeCount && sel0.anchorNode && el.contains(sel0.anchorNode))) restoreRange()
  const sel = window.getSelection()
  const hasCaret = !!(sel?.rangeCount && sel.anchorNode && el.contains(sel.anchorNode))
  const brk = document.createElement('div'); brk.className = 'page-break'
  const empty = document.createElement('p'); empty.innerHTML = '<br/>'
  let target: HTMLElement = empty
  if (!hasCaret) {
    el.append(brk, empty)
  } else {
    const range = sel!.getRangeAt(0)
    if (!range.collapsed) range.deleteContents()
    if (range.startContainer === el) {
      const ref = el.childNodes[range.startOffset] || null
      el.insertBefore(brk, ref); el.insertBefore(empty, ref)
    } else {
      let top: Node = range.startContainer
      while (top.parentNode && top.parentNode !== el) top = top.parentNode
      if (top.parentNode !== el || (top as HTMLElement).tagName === 'TABLE' || (top as HTMLElement).classList?.contains('auto-gap') || (top as HTMLElement).classList?.contains('float-box') || (top as HTMLElement).classList?.contains('toc')) {
        // Con trỏ trong bảng: ngắt sau cả bảng gồm mảnh tiếp nối qua trang,
        // không chèn giữa hai mảnh làm mất phần bảng ở trang sau
        let ref: Node | null = top.nextSibling
        while (ref && ((ref as HTMLElement).classList?.contains('auto-gap') || (ref as HTMLElement).hasAttribute?.('data-cont'))) ref = ref.nextSibling
        el.insertBefore(brk, ref); el.insertBefore(empty, ref)
      } else {
        const topEl = top as HTMLElement
        const beforeRange = document.createRange()
        beforeRange.setStart(topEl, 0); beforeRange.setEnd(range.startContainer, range.startOffset)
        const afterRange = document.createRange()
        afterRange.setStart(range.startContainer, range.startOffset); afterRange.setEnd(topEl, topEl.childNodes.length)
        const mkPart = (frag: DocumentFragment) => {
          const c = topEl.cloneNode(false) as HTMLElement
          c.appendChild(frag)
          return (c.innerText?.trim() || c.querySelector('img,table')) ? c : null
        }
        const beforeNode = mkPart(beforeRange.cloneContents())
        const afterNode = mkPart(afterRange.cloneContents())
        const anchor = topEl.nextSibling
        topEl.remove()
        if (beforeNode) el.insertBefore(beforeNode, anchor)
        el.insertBefore(brk, anchor)
        if (afterNode) { el.insertBefore(afterNode, anchor); target = afterNode }
        else el.insertBefore(empty, anchor)
      }
    }
  }
  focusEditor()
  const placeCaret = () => {
    if (!target.isConnected) return
    const r = document.createRange(); r.setStart(target, 0); r.collapse(true)
    const s2 = window.getSelection(); s2?.removeAllRanges(); s2?.addRange(r); saveRange()
  }
  placeCaret()
  keepCaretVisibleUntil = Date.now() + 1400
  keepCaretBlock = target
  onInput()
  requestAnimationFrame(() => {
    paginate()
    placeCaret()
    const sc = scrollRef.value
    if (sc && target.isConnected) {
      const scr = sc.getBoundingClientRect(), tr = target.getBoundingClientRect()
      sc.scrollTop += (tr.top - scr.top) - 110
      // Ghim view ở tờ mới một lúc: paginate hẹn giờ khôi phục scroll theo
      // offset cũ từng kéo view nhảy về trang đầu. Cuộn thật thì nhả ghim.
      const pinned = sc.scrollTop
      let pin = window.setInterval(() => { if (Math.abs(sc.scrollTop - pinned) > 2) sc.scrollTop = pinned }, 50)
      const release = () => { window.clearInterval(pin); sc.removeEventListener('wheel', release) }
      sc.addEventListener('wheel', release, { passive: true })
      window.setTimeout(release, 900)
    }
    const groups = pageGroups(el)
    const gi = groups.findIndex(g => g.includes(target))
    if (gi >= 0) activePage.value = gi + 1
    repaintSheet()
  })
}
function insertDate() {
  const d = new Date()
  // Thêm khoảng cách nếu chữ ngay trước con trỏ chưa có khoảng trắng
  const sel = window.getSelection()
  const before = sel?.anchorNode?.textContent?.slice(0, sel.anchorOffset) || ''
  const lead = before && !/\s$/.test(before) ? ' ' : ''
  insertHtml(`${lead}ngày ${d.getDate()} tháng ${d.getMonth() + 1} năm ${d.getFullYear()}&nbsp;`)
}
function insertSignature() {
  insertBlocksHtml('<table class="sign-table"><tbody><tr><td style="width:55%"></td><td style="text-align:center"><i>…, ngày … tháng … năm …</i><br/><b>NGƯỜI KÝ</b><br/><i>(Ký, ghi rõ họ tên)</i><br/><br/><br/><b>……………………</b></td></tr></tbody></table><p></p>', { fallback: 'end', caretAt: 'end' })
}


// --- Bổ sung chức năng Word: đoạn văn, danh sách ---
function currentBlock(): HTMLElement | null {
  const el = editor(), sel = window.getSelection()
  if (!el || !sel?.rangeCount || !el.contains(sel.anchorNode)) return null
  let n: Node | null = sel.anchorNode
  while (n && n.parentNode !== el) n = n.parentNode
  return n && n !== el ? n as HTMLElement : null
}
function applyParaSpacing() {
  const block = currentBlock()
  if (!block) { flash('Đặt con trỏ vào đoạn cần chỉnh giãn đoạn/thụt dòng.'); return }
  block.style.marginTop = spaceBefore.value + 'pt'
  block.style.marginBottom = spaceAfter.value + 'pt'
  block.style.textIndent = firstLineIndent.value ? firstLineIndent.value + 'cm' : ''
  if (firstLineIndent.value < 0) block.style.paddingLeft = Math.abs(firstLineIndent.value) + 'cm'
  else block.style.paddingLeft = ''
  refreshParaIndent()
  onInput()
}
function applyListStyle() {
  const el = editor(), sel = window.getSelection()
  if (!el || !sel?.anchorNode) return
  let n: Node | null = sel.anchorNode
  while (n && !(n instanceof HTMLElement && /^(UL|OL)$/.test(n.tagName))) n = n.parentNode
  if (!n) { flash('Đặt con trỏ trong danh sách rồi chọn kiểu danh sách.'); return }
  const list = n as HTMLElement
  const wantOl = ['decimal', 'lower-alpha', 'upper-alpha', 'lower-roman'].includes(listStyle.value)
  if ((list.tagName === 'OL') !== wantOl) {
    const repl = document.createElement(wantOl ? 'ol' : 'ul')
    repl.innerHTML = list.innerHTML
    list.replaceWith(repl)
    repl.style.listStyleType = listStyle.value
  } else list.style.listStyleType = listStyle.value
  onInput()
}
function onPaste(ev: ClipboardEvent){
  let t=ev.clipboardData?.getData('text/plain')
  if(t==null) return
  if(!/[\n\r\u2028]/.test(t)) {
    // Clipboard chỉ có HTML khối (Word/trang web): lấy dòng từ HTML
    const html=ev.clipboardData?.getData('text/html')||''
    if(/<(p|div|br|li|tr)[\s>]/i.test(html)) {
      const d=document.createElement('div'); d.innerHTML=html
      d.querySelectorAll('br').forEach(b=>b.replaceWith('\n'))
      d.querySelectorAll('p,div,li,tr').forEach(b=>b.append('\n'))
      const ht=(d.textContent||'').replace(/\n{3,}/g,'\n\n').trim()
      if(ht.includes('\n')) t=ht
    }
  }
  ev.preventDefault(); restoreRange()
  const lines=t.replace(/\r\n?|\u2028/g,'\n').split('\n')
  if(lines.length>1) {
    // Nhiều dòng: mỗi dòng một đoạn thật, không dính chữ
    insertBlocksHtml(lines.map(l=>`<p>${escHtml(l)||'<br/>'}</p>`).join(''), { fallback: 'end', caretAt: 'end' })
    return
  }
  const sel=window.getSelection(); if(!sel?.rangeCount) return
  const range=sel.getRangeAt(0); range.deleteContents()
  const node=document.createTextNode(t)
  range.insertNode(node)
  const r=document.createRange(); r.setStartAfter(node); r.collapse(true); sel.removeAllRanges(); sel.addRange(r)
  saveRange(); onInput()
}
function onEditorKeydown(ev: KeyboardEvent) {
  const sel = window.getSelection()
  if ((ev.ctrlKey || ev.metaKey) && !ev.altKey) {
    const k = (ev.key || '').toLowerCase()
    if (k === 's') { ev.preventDefault(); save(true); return }
    if (k === 'f' || k === 'h') { ev.preventDefault(); openFindPanel(); return }
    if (k === 'k') { ev.preventDefault(); saveRange(); insertLink(); return }
    if (k === 'e') { ev.preventDefault(); exec('justifyCenter'); return }
    if (k === 'l') { ev.preventDefault(); exec('justifyLeft'); return }
    if (k === 'r') { ev.preventDefault(); exec('justifyRight'); return }
    if (k === 'j') { ev.preventDefault(); exec('justifyFull'); return }
    if (ev.key === 'Enter') { ev.preventDefault(); insertPageBreak(); return }
    if (k === 'z' && !ev.shiftKey && structuralUndo) { ev.preventDefault(); undoStructural(); return }
  }
  if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Home') {
    ev.preventDefault()
    const el = editor(); if (!el) return
    const r = document.createRange(); r.setStart(el, 0); r.collapse(true)
    sel?.removeAllRanges(); sel?.addRange(r)
    scrollRef.value?.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  if (ev.key === 'Enter' && !ev.shiftKey) {
    // Trong ô bảng / mục danh sách để trình duyệt xử lý; còn lại xuống đoạn mới thật
    let n: Node | null = sel?.anchorNode || null
    let inCellOrList = false
    while (n) { if (n instanceof HTMLElement && /^(TD|TH|LI)$/.test(n.tagName)) { inCellOrList = true; break } n = n.parentNode }
    if (!inCellOrList) {
      ev.preventDefault()
      document.execCommand('defaultParagraphSeparator', false, 'p')
      document.execCommand('insertParagraph')
      saveRange(); onInput()
    }
    return
  }
  if (ev.key !== 'Tab') return
  const cell = cellAtCaret()
  if (cell) {
    ev.preventDefault()
    const table = cell.closest('table') as HTMLTableElement
    const cells = Array.from(table.querySelectorAll('td,th')) as HTMLElement[]
    const idx = cells.indexOf(cell)
    if (ev.shiftKey) {
      const prev = cells[idx - 1]
      if (prev) placeCaretIn(prev, true)
    } else if (idx === cells.length - 1) {
      tableOp('rowBelow')
      const all = Array.from(table.querySelectorAll('td,th')) as HTMLElement[]
      placeCaretIn(all[idx + 1] || all[all.length - 1], false)
    } else placeCaretIn(cells[idx + 1], false)
    return
  }
  let n: Node | null = sel?.anchorNode || null
  let inList = false
  while (n) { if (n instanceof HTMLElement && /^(UL|OL|LI)$/.test(n.tagName)) { inList = true; break } n = n.parentNode }
  if (!inList) return
  ev.preventDefault()
  exec(ev.shiftKey ? 'outdent' : 'indent')
}
function placeCaretIn(el: HTMLElement, atEnd: boolean) {
  const r = document.createRange()
  r.selectNodeContents(el); r.collapse(!atEnd)
  const sel = window.getSelection(); sel?.removeAllRanges(); sel?.addRange(r)
  saveRange()
}
function isLocked(el: HTMLElement | null | undefined) { return !!el?.dataset.locked }
function toggleLock(el: HTMLElement) {
  ctxMenu.value = null
  const targets = multiSel.value.length > 1 && multiSel.value.includes(el) ? [...multiSel.value] : [el]
  const lock = !el.dataset.locked
  targets.forEach(n => {
    if (lock) { n.dataset.locked = '1'; n.classList.add('locked-obj') }
    else { delete n.dataset.locked; n.classList.remove('locked-obj') }
  })
  onInput()
  flash(lock ? 'Đã khóa ' + targets.length + ' đối tượng, không di chuyển được. Chuột phải để mở khóa.' : 'Đã mở khóa đối tượng.')
}
function onEditorContextMenu(ev: MouseEvent) {
  const t = ev.target as HTMLElement
  const cell = t.closest('td,th') as HTMLElement | null
  const img = t.closest('img') as HTMLElement | null
  const anch = t.closest('.docx-anchor') as HTMLElement | null
  const block = t.closest('p,h1,h2,h3,li') as HTMLElement | null
  const target = (img && editor()?.contains(img) ? img : anch || block || cell) as HTMLElement | null
  if (!target) return
  ev.preventDefault()
  ctxTarget.value = target
  ctxInTable.value = !!cell && !cell.closest('.sign-table')
  if (ctxInTable.value && cell) placeCaretIn(cell, false)
  ctxMenu.value = { x: Math.min(ev.clientX, window.innerWidth - 260), y: Math.min(ev.clientY, window.innerHeight - 360) }
}
function ctxAction(op: string) { ctxMenu.value = null; tableOp(op) }

// --- Hộp chữ / hình khối kéo-thả ---
function caretPagePos(): { x: number; y: number } {
  const el = editor(), sel = window.getSelection()
  if (el && sel?.rangeCount && el.contains(sel.anchorNode)) {
    const r = sel.getRangeAt(0).getBoundingClientRect(), er = el.getBoundingClientRect()
    return { x: Math.max(40, (r.left - er.left) / zoom.value), y: Math.max(40, (r.top - er.top) / zoom.value) }
  }
  return { x: 120, y: (activePage.value - 1) * (pageHpx.value + PAGE_GAP) + 160 }
}
function insertFloatBox(kind: string, text: string) {
  const el = editor(); if (!el) return
  const pos = caretPagePos()
  const box = document.createElement('div')
  box.className = 'float-box shape-' + kind
  box.style.left = pos.x + 'px'; box.style.top = (pos.y + 36) + 'px'
  box.style.width = '260px'; box.style.minHeight = '90px'
  const inner = document.createElement('div')
  inner.className = 'box-text'; inner.textContent = text
  box.appendChild(inner)
  el.appendChild(box)
  decorateBox(box)
  focusEditor()
  const r = document.createRange(); r.selectNodeContents(inner)
  const sel = window.getSelection(); sel?.removeAllRanges(); sel?.addRange(r)
  onInput()
  flash('Kéo thanh trên hộp để di chuyển, kéo góc dưới-phải để đổi cỡ, bấm đúp chữ để sửa.')
}
function insertTextbox() { insertFloatBox('textbox', 'Hộp chữ — bấm để sửa nội dung') }
function insertShape(kind: string) { insertFloatBox(kind, 'Hình khối') }
function decorateBoxes() { editor()?.querySelectorAll('.float-box').forEach(b => decorateBox(b as HTMLElement)) }
function decorateBox(box: HTMLElement) {
  if (box.querySelector('.box-handle')) return
  const handle = document.createElement('div')
  handle.className = 'box-handle'; handle.contentEditable = 'false'; handle.title = 'Kéo để di chuyển hộp'
  handle.textContent = '⠿'
  const resize = document.createElement('div')
  resize.className = 'box-resize'; resize.contentEditable = 'false'; resize.title = 'Kéo để đổi cỡ hộp'
  box.append(handle, resize)
  const drag = (ev: PointerEvent, mode: 'move' | 'resize') => {
    ev.preventDefault(); ev.stopPropagation()
    const startX = ev.clientX, startY = ev.clientY
    const left = box.offsetLeft, top = box.offsetTop, w = box.offsetWidth, h = box.offsetHeight
    const move = (e: PointerEvent) => {
      const dx = (e.clientX - startX) / zoom.value, dy = (e.clientY - startY) / zoom.value
      if (mode === 'move') { box.style.left = Math.max(0, left + dx) + 'px'; box.style.top = Math.max(0, top + dy) + 'px' }
      else { box.style.width = Math.max(70, w + dx) + 'px'; box.style.minHeight = Math.max(36, h + dy) + 'px' }
    }
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); onInput() }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
  }
  handle.addEventListener('pointerdown', ev => drag(ev, 'move'))
  resize.addEventListener('pointerdown', ev => drag(ev, 'resize'))
}

// --- Liên kết sửa/xóa, dấu trang ---
function linkAtCaret(): HTMLAnchorElement | null {
  const sel = window.getSelection()
  let n: Node | null = sel?.anchorNode || null
  while (n) { if (n instanceof HTMLAnchorElement) return n; n = n.parentNode }
  return null
}
function editLink() {
  const a = linkAtCaret()
  if (!a) { flash('Đặt con trỏ vào liên kết cần sửa.'); return }
  openDialog({ title: 'Sửa liên kết', fields: [{ key: 'url', label: 'Địa chỉ liên kết' }], submitLabel: 'Lưu liên kết' }, { url: a.href }, v => {
    if (v.url.trim()) { a.href = v.url.trim(); onInput(); flash('Đã sửa liên kết.') }
  })
}
function removeLink() {
  const a = linkAtCaret()
  if (!a) { flash('Đặt con trỏ vào liên kết cần xóa.'); return }
  a.replaceWith(...Array.from(a.childNodes))
  onInput(); flash('Đã xóa liên kết, giữ nguyên chữ.')
}
function insertBookmark() {
  openDialog({ title: 'Chèn dấu trang', fields: [{ key: 'name', label: 'Tên dấu trang (không dấu cách)' }], submitLabel: 'Chèn dấu trang' },
    { name: 'muc-' + (bookmarks.value.length + 1) }, v => {
      const name = v.name.trim().replace(/\s+/g, '-')
      if (!name) return
      if (bookmarks.value.includes(name)) { flash('Dấu trang "' + name + '" đã có.'); return }
      insertHtml(`<span class="bookmark" data-bm="${escHtml(name)}" title="Dấu trang ${escHtml(name)}">🔖</span>`)
      refreshFootnotes()
    })
}
function goBookmark(name: string) {
  const el = editor()?.querySelector(`.bookmark[data-bm="${CSS.escape(name)}"]`) as HTMLElement | null
  if (!el) return
  const page = Math.floor(el.offsetTop / (pageHpx.value + PAGE_GAP)) + 1
  goPage(page)
  flash('Đã nhảy tới dấu trang "' + name + '" (trang ' + page + ').')
}

// --- Mục lục tự động ---
function headingPage(h: HTMLElement) { return Math.floor(h.offsetTop / (pageHpx.value + PAGE_GAP)) + 1 }
function tocHtml(): string {
  const el = editor(); if (!el) return ''
  const heads = Array.from(el.querySelectorAll('h1,h2,h3')) as HTMLElement[]
  if (!heads.length) return ''
  const rows = heads.map((h, i) => {
    if (!h.id) h.id = 'muc-' + uid()
    const level = Number(h.tagName[1])
    return `<p class="toc-row toc-l${level}" data-target="${h.id}"><span>${escHtml(h.innerText.trim() || ('Mục ' + (i + 1)))}</span><span class="toc-dots"></span><span>${headingPage(h)}</span></p>`
  }).join('')
  return `<p class="toc-title"><b>MỤC LỤC</b></p>${rows}`
}
function insertToc() {
  const inner = tocHtml()
  if (!inner) { flash('Chưa có Tiêu đề 1–3 nào. Hãy đặt kiểu Tiêu đề cho các mục rồi chèn mục lục.'); return }
  insertBlocksHtml(`<div class="toc" contenteditable="false">${inner}</div><p></p>`, { fallback: 'start', caretAt: 'end' })
  flash('Đã chèn mục lục. Bấm dòng mục lục để nhảy tới mục; sửa tiêu đề xong bấm Cập nhật mục lục.')
}
function updateToc() {
  const toc = editor()?.querySelector('.toc') as HTMLElement | null
  if (!toc) { insertToc(); return }
  const inner = tocHtml()
  if (!inner) { flash('Không còn Tiêu đề 1–3 nào để cập nhật mục lục.'); return }
  toc.innerHTML = inner
  onInput(); requestAnimationFrame(() => paginate())
  flash('Đã cập nhật mục lục.')
}

// --- Chú thích chân trang ---
function insertFootnote() {
  openDialog({ title: 'Chú thích chân trang', fields: [{ key: 'text', label: 'Nội dung chú thích', type: 'textarea', rows: 3 }], submitLabel: 'Chèn chú thích' }, { text: '' }, v => {
    const text = v.text.trim(); if (!text) return
    const id = uid()
    footnotes.value.push({ id, text })
    insertHtml(`<sup class="fn-ref" data-fn="${id}" title="Chú thích: ${escHtml(text)}">${footnotes.value.length}</sup>`)
    requestAnimationFrame(() => requestAnimationFrame(() => { paginate(); refreshFootnotes(); repaintSheet() })); [120, 400, 900].forEach(ms => setTimeout(() => { refreshFootnotes(); repaintSheet() }, ms))
  })
}
function editFootnote(id: string) {
  const f = footnotes.value.find(x => x.id === id); if (!f) return
  openDialog({ title: 'Sửa chú thích chân trang', fields: [{ key: 'text', label: 'Nội dung chú thích', type: 'textarea', rows: 3 }], submitLabel: 'Lưu chú thích' }, { text: f.text }, v => {
    if (v.text.trim()) { f.text = v.text.trim(); refreshFootnotes(); save() }
  })
}
function deleteFootnote(id: string) {
  footnotes.value = footnotes.value.filter(f => f.id !== id)
  editor()?.querySelector(`.fn-ref[data-fn="${id}"]`)?.remove()
  onInput(); requestAnimationFrame(() => { paginate(); refreshFootnotes() })
}

// --- Bình luận ---
function addComment() {
  const sel = window.getSelection()
  if (!sel || sel.isCollapsed || !editor()?.contains(sel.anchorNode)) { flash('Bôi đen đoạn chữ cần bình luận trước.'); return }
  const quote = sel.toString().trim().slice(0, 80)
  const range = sel.getRangeAt(0).cloneRange()
  openDialog({ title: 'Bình luận', note: 'Đoạn: “' + quote + '”', fields: [{ key: 'text', label: 'Nội dung bình luận', type: 'textarea', rows: 3 }], submitLabel: 'Thêm bình luận' }, { text: '' }, v => {
  const text = v.text.trim(); if (!text) return
  const id = uid()
  const sel2 = window.getSelection(); sel2?.removeAllRanges(); sel2?.addRange(range)
  const sel = sel2; if (!sel) return
  const mark = document.createElement('span')
  mark.className = 'comment-mark'; mark.dataset.cid = id; mark.title = 'Bình luận: ' + text.trim()
  try { sel.getRangeAt(0).surroundContents(mark) }
  catch { document.execCommand('insertHTML', false, `<span class="comment-mark" data-cid="${id}">${escHtml(sel.toString())}</span>`) }
  comments.value.push({ id, quote, text })
  activeComment.value = id
  onInput(); save()
  })
}
function goComment(id: string) {
  activeComment.value = id
  const mark = editor()?.querySelector(`.comment-mark[data-cid="${id}"]`) as HTMLElement | null
  editor()?.querySelectorAll('.comment-mark').forEach(m => m.classList.toggle('active', (m as HTMLElement).dataset.cid === id))
  if (mark) goPage(Math.floor(mark.offsetTop / (pageHpx.value + PAGE_GAP)) + 1)
}
function deleteComment(id: string) {
  comments.value = comments.value.filter(c => c.id !== id)
  const mark = editor()?.querySelector(`.comment-mark[data-cid="${id}"]`)
  if (mark) mark.replaceWith(...Array.from(mark.childNodes))
  onInput(); save()
}

// --- Bảng ---
let lastTableCell: HTMLTableCellElement | null = null
function cellAtCaret(): HTMLTableCellElement | null {
  const sel = window.getSelection()
  for (const start of [sel?.anchorNode, savedRange?.startContainer]) {
    let n: Node | null = start || null
    while (n) { if (n instanceof HTMLTableCellElement) { lastTableCell=n; return n } n = n.parentNode }
  }
  return lastTableCell && editor()?.contains(lastTableCell) ? lastTableCell : null
}
function tableOp(op: string) {
  const stOpBefore = scrollRef.value?.scrollTop || 0
  const cell = cellAtCaret()
  if (!cell) { flash('Đặt con trỏ vào ô bảng cần sửa (tab Bảng).'); return }
  const row = cell.parentElement as HTMLTableRowElement
  const table = cell.closest('table') as HTMLTableElement
  const ci = cell.cellIndex, ri = row.rowIndex
  const newCell = () => { const td = document.createElement('td'); td.innerHTML = '&nbsp;'; return td }
  if (op === 'rowAbove' || op === 'rowBelow') {
    const tr = document.createElement('tr')
    for (let i = 0; i < row.cells.length; i++) tr.appendChild(newCell())
    if (op === 'rowAbove') row.before(tr); else row.after(tr)
  } else if (op === 'colLeft' || op === 'colRight') {
    Array.from(table.rows).forEach(r => {
      const ref = r.cells[Math.min(ci, r.cells.length - 1)]
      if (ref) { if (op === 'colLeft') ref.before(newCell()); else ref.after(newCell()) }
      else r.appendChild(newCell())
    })
  } else if (op === 'delRow') { if (table.rows.length > 1) row.remove(); else flash('Bảng chỉ còn 1 hàng.') }
  else if (op === 'delCol') {
    if (row.cells.length <= 1) flash('Bảng chỉ còn 1 cột.')
    else Array.from(table.rows).forEach(r => r.cells[Math.min(ci, r.cells.length - 1)]?.remove())
  } else if (op === 'mergeRight') {
    const next = row.cells[ci + 1]
    if (!next) { flash('Không có ô bên phải để gộp.'); return }
    cell.colSpan = (cell.colSpan || 1) + (next.colSpan || 1)
    cell.innerHTML += ' ' + next.innerHTML; next.remove()
  } else if (op === 'mergeDown') {
    const below = table.rows[ri + 1]?.cells[ci]
    if (!below) { flash('Không có ô bên dưới để gộp.'); return }
    cell.rowSpan = (cell.rowSpan || 1) + (below.rowSpan || 1)
    cell.innerHTML += ' ' + below.innerHTML; below.remove()
  } else if (op === 'split') {
    const cs = cell.colSpan || 1, rs = cell.rowSpan || 1
    if (cs <= 1 && rs <= 1) { flash('Ô này chưa gộp nên không tách được.'); return }
    cell.colSpan = 1; cell.rowSpan = 1
    for (let i = 1; i < cs; i++) cell.after(newCell())
    for (let r = 1; r < rs; r++) {
      const tr = table.rows[ri + r]; if (!tr) continue
      const ref = tr.cells[Math.min(ci, tr.cells.length - 1)]
      if (ref) ref.before(newCell()); else tr.appendChild(newCell())
    }
  } else if (op === 'alignLeft') cell.style.textAlign = 'left'
  else if (op === 'alignCenter') cell.style.textAlign = 'center'
  else if (op === 'alignRight') cell.style.textAlign = 'right'
  else if (op === 'shade') cell.style.background = cellColor.value
  else if (op === 'colWidth') {
    Array.from(table.rows).forEach(r => { const c = r.cells[ci]; if (c) c.style.width = colWidth.value + 'px' })
    table.style.tableLayout = 'fixed'
  }
  else if (op === 'delTable') { table.remove(); flash('Đã xóa bảng.') }
  else if (op === 'headerRow') {
    const first = table.rows[0]
    if (first) Array.from(first.cells).forEach(c => { c.style.fontWeight='700'; c.style.background='#eef2ff' })
    table.dataset.headerRow = '1'; flash('Đã đánh dấu hàng đầu là tiêu đề bảng.')
  } else if (op === 'sortAsc' || op === 'sortDesc') {
    // Chỉ xếp hàng dữ liệu: hàng tiêu đề (th/đậm/hàng đầu đã đánh dấu),
    // hàng đánh số cột (1)(2)… và hàng trống giữ nguyên vị trí, không bị
    // xếp lẫn vào dữ liệu làm tách header khỏi bảng (tờ khai Bảng I/II).
    const rows = Array.from(table.rows)
    const cellText = (c: HTMLTableCellElement) => (c.innerText || '').trim()
    const isNumbering = (r: HTMLTableRowElement) => { const ts = Array.from(r.cells).map(cellText).filter(Boolean); return ts.length >= 2 && ts.every(t => /^\(?\d+\)?$/.test(t)) }
    const isHeader = (r: HTMLTableRowElement, i: number) => {
      if (i === 0 && table.dataset.headerRow) return true
      const cells = Array.from(r.cells), filled = cells.filter(c => cellText(c))
      if (!filled.length) return false
      if (cells.some(c => c.tagName === 'TH')) return true
      const bold = filled.filter(c => c.style.fontWeight === '700' || c.style.fontWeight === 'bold' || !!c.querySelector('b,strong'))
      return bold.length >= Math.ceil(filled.length / 2)
    }
    let headCount = 0
    while (headCount < rows.length - 1 && (isHeader(rows[headCount], headCount) || isNumbering(rows[headCount]))) headCount++
    const val = (r: HTMLTableRowElement) => (r.cells[Math.min(ci, r.cells.length-1)]?.innerText || '').trim()
    const num = (t:string) => Number(t.replace(/[^0-9,.-]/g,'').replace(/\./g,'').replace(',','.'))
    const slots: number[] = [], data: HTMLTableRowElement[] = []
    rows.forEach((r, i) => { if (i >= headCount && (r.innerText || '').trim()) { slots.push(i); data.push(r) } })
    data.sort((a,b)=>{ const x=val(a),y=val(b),nx=num(x),ny=num(y); const c=(!Number.isNaN(nx)&&!Number.isNaN(ny)&&/\d/.test(x)&&/\d/.test(y))?nx-ny:x.localeCompare(y,'vi'); return op==='sortAsc'?c:-c })
    const parent = rows[0]?.parentElement || table.tBodies[0] || table
    const ordered = [...rows]
    slots.forEach((slot, k) => { ordered[slot] = data[k] })
    ordered.forEach(r=>parent.appendChild(r)); flash('Đã sắp xếp cột theo '+(op==='sortAsc'?'A→Z.':'Z→A.'))
  }
  onInput(); paginate(); window.clearTimeout(paginateTimer)
  if (cell.isConnected) placeCaretIn(cell, false); repaintSheet()
  // Ghim vị trí nhìn một lúc: paginate hẹn giờ/khôi phục con trỏ theo offset
  // sau sắp xếp từng kéo view xuống chân trang mất bảng. Người dùng cuộn
  // thật (wheel) thì nhả ghim ngay.
  const sc = scrollRef.value
  if (sc) {
    sc.scrollTop = stOpBefore
    let pin = window.setInterval(() => { sc.scrollTop = stOpBefore }, 50)
    const release = () => { window.clearInterval(pin); sc.removeEventListener('wheel', release) }
    sc.addEventListener('wheel', release, { passive: true })
    window.setTimeout(release, 700)
  }
}

// --- Ảnh chọn / đổi cỡ / căn / quấn chữ ---
function imgWrapOf(img: HTMLImageElement) {
  const w = img.dataset.wrap
  if (w === 'left' || w === 'right' || w === 'front' || w === 'behind' || w === 'block') return w
  if (img.style.float === 'left') return 'left'
  if (img.style.float === 'right') return 'right'
  if (img.style.position === 'absolute') return (Number.parseInt(img.style.zIndex || '0', 10) || 0) < 0 ? 'behind' : 'front'
  return 'block'
}
function selectImage(img: HTMLImageElement | null) {
  editor()?.querySelectorAll('img.sel-img').forEach(i => i.classList.remove('sel-img'))
  selectedImg.value = img
  if (img) {
    img.classList.add('sel-img')
    imgWidth.value = Math.round(img.clientWidth || img.naturalWidth || 480)
    imgWrap.value = imgWrapOf(img)
    // Bấm hình là hiện ngay lựa chọn quấn chữ (nhóm Ảnh ở tab Chèn)
    ribbonTab.value = 'insert'
  }
}
function applyImgWidth() {
  if (!selectedImg.value) { flash('Bấm vào ảnh để chọn trước.'); return }
  selectedImg.value.style.width = imgWidth.value + 'px'
  selectedImg.value.style.height = 'auto'
  onInput(); requestAnimationFrame(() => paginate())
}
function alignImage(align: string) {
  const img = selectedImg.value
  if (!img) { flash('Bấm vào ảnh để chọn trước.'); return }
  img.style.float = ''; img.style.position = ''; img.style.zIndex = ''; img.style.left = ''; img.style.top = ''; delete img.dataset.wrap
  const parent = img.closest('p,div') as HTMLElement | null
  if (parent && parent !== editor()) parent.style.textAlign = align
  else { img.style.display = 'block'; img.style.marginLeft = align === 'left' ? '0' : 'auto'; img.style.marginRight = align === 'right' ? '0' : 'auto' }
  imgWrap.value = 'block'
  onInput()
}
function applyImgWrap() {
  const img = selectedImg.value || (selectedAnchor.value?.tagName === 'IMG' ? selectedAnchor.value as HTMLImageElement : null)
  if (!img) { flash('Bấm vào ảnh để chọn trước.'); return }
  const el = editor(); if (!el) return
  const mode = imgWrap.value
  img.dataset.wrap = mode
  if (mode === 'block') {
    // Trên/dưới chữ: hình chiếm một hàng riêng, chữ không chạy quanh
    img.style.float = ''; img.style.position = ''; img.style.zIndex = ''; img.style.left = ''; img.style.top = ''
    img.style.display = 'block'; img.style.margin = '8px auto'
    flash('Hình nằm trên/dưới chữ.')
  } else if (mode === 'left' || mode === 'right') {
    // Giữa chữ: chữ chạy xung quanh hình
    img.style.position = ''; img.style.zIndex = ''; img.style.left = ''; img.style.top = ''
    img.style.display = 'block'; img.style.float = mode
    img.style.margin = mode === 'left' ? '4px 14px 8px 0' : '4px 0 8px 14px'
    flash(mode === 'left' ? 'Hình ở giữa, chữ chạy quanh bên phải.' : 'Hình ở giữa, chữ chạy quanh bên trái.')
  } else {
    // Trước/sau chữ: hình neo tự do tại đúng vị trí hiện tại, chữ chạy dưới/trên
    const ir = img.getBoundingClientRect(), er = el.getBoundingClientRect(), z = zoom.value || 1
    img.style.float = ''; img.style.margin = '0'; img.style.display = 'block'
    img.style.position = 'absolute'
    img.style.left = Math.round((ir.left - er.left) / z) + 'px'
    img.style.top = Math.round((ir.top - er.top) / z) + 'px'
    img.style.zIndex = mode === 'front' ? '6' : '-1'
    flash(mode === 'front' ? 'Hình nằm trước chữ — kéo để dời vị trí.' : 'Hình nằm sau chữ — kéo để dời vị trí.')
  }
  selectedImg.value = img
  onInput(); requestAnimationFrame(() => paginate())
}
function onEditorMousedown(ev: MouseEvent) {
  ctxMenu.value = null
  const t = ev.target as HTMLElement
  if (ev.shiftKey) {
    ev.preventDefault()
    const img = t.closest('img') as HTMLElement | null
    const anch = anchorAtPoint(ev.clientX, ev.clientY)
    const block = t.closest('p,h1,h2,h3,li,td') as HTMLElement | null
    // Ưu tiên: ảnh/logo bấm trúng > đối tượng neo nhỏ > đoạn text
    const pick = img && editor()?.contains(img) ? img
      : anch && anch.getBoundingClientRect().width < 500 ? anch
      : (block && editor()?.contains(block) ? block : anch)
    if (pick && editor()?.contains(pick)) toggleMultiSel(pick)
    return
  }
  const floatBox = t.closest('.float-box') as HTMLElement | null
  if (floatBox && !t.closest('.box-resize') && !t.closest('.box-handle')) {
    // Nắm thẳng thân hình khối/hộp chữ kéo dời như Slide (trước chỉ kéo
    // được tay nắm nhỏ nên kéo thân elip không xuống). Kéo quá 4px mới
    // dời; bấm không kéo vẫn đặt con trỏ sửa chữ như cũ.
    const startX = ev.clientX, startY = ev.clientY
    const left = floatBox.offsetLeft, top = floatBox.offsetTop
    let moved = false
    const move = (e: PointerEvent) => {
      const dx = (e.clientX - startX) / zoom.value, dy = (e.clientY - startY) / zoom.value
      if (!moved && Math.hypot(dx, dy) < 4) return
      if (!moved) { moved = true; window.getSelection()?.removeAllRanges() }
      e.preventDefault()
      floatBox.style.left = Math.max(0, Math.round(left + dx)) + 'px'
      floatBox.style.top = Math.max(0, Math.round(top + dy)) + 'px'
    }
    const up = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up)
      if (moved) { onInput(); flash('Đã dời vị trí hình khối/hộp chữ.') }
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
    return
  }
  if (t === editor()) {
    clearMultiSel()
    // Bấm vùng trống của tờ (lề trên/dưới, khoảng giữa các tờ): đặt con trỏ
    // vào khối gần nhất theo chiều dọc để gõ được ngay tại đó.
    ev.preventDefault(); focusEditor()
    const el = editor()!
    const y = (ev.clientY - el.getBoundingClientRect().top) / zoom.value
    const blocks = Array.from(el.children).filter(c => { const h = c as HTMLElement; return !h.classList.contains('auto-gap') && !h.classList.contains('float-box') && !h.classList.contains('page-break') }) as HTMLElement[]
    let target: HTMLElement | null = null, atEnd = false
    for (const b of blocks) {
      if (y < b.offsetTop) { target = b; atEnd = false; break }
      target = b; atEnd = true
    }
    if (target) placeCaretIn(target, atEnd)
    return
  }
  const handle = t.closest('.anchor-handle') as HTMLElement | null
  if (handle && selectedAnchor.value) { startAnchorResize(ev, selectedAnchor.value, handle.dataset.handle || 'se'); return }
  const anch = (t.closest('.docx-anchor') as HTMLElement | null) || anchorAtPoint(ev.clientX, ev.clientY)
  const anchRect = anch?.getBoundingClientRect()
  // Hộp text: kéo ở giữa hộp là quét chọn text; kéo sát viền mới dời hộp
  if (anch && anch.tagName !== 'IMG' && anchRect && t.closest('.docx-anchor')) {
    const edge = Math.min(ev.clientX - anchRect.left, anchRect.right - ev.clientX, ev.clientY - anchRect.top, anchRect.bottom - ev.clientY)
    if (edge > 12) {
      if (!multiSel.value.includes(anch)) { clearMultiSel(); selectAnchor(anch) }
      return
    }
  }
  const isFrame = !!anchRect && anchRect.width > 500 && anchRect.height > 500
  const nearFrameEdge = !!anchRect && (ev.clientX - anchRect.left < 28 || anchRect.right - ev.clientX < 28 || ev.clientY - anchRect.top < 28 || anchRect.bottom - ev.clientY < 28)
  if (anch && (!isFrame || nearFrameEdge || t.closest('.docx-anchor'))) {
    const members = groupMembers(anch)
    if (members.length > 1) setMultiSel(members)
    else if (!multiSel.value.includes(anch)) { clearMultiSel(); selectAnchor(anch) }
    else selectAnchor(anch)
    if (isLocked(anch)) { flash('Đối tượng đang khóa 🔒 Chuột phải chọn Mở khóa để di chuyển.'); return }
    const dragItems = (multiSel.value.length > 1 && multiSel.value.includes(anch) ? [...multiSel.value] : [anch]).filter(n => !isLocked(n))
    const origins = dragItems.map(n => ({ n, l: Number.parseFloat(n.style.left || '0') || 0, t: Number.parseFloat(n.style.top || '0') || 0 }))
    const startX = ev.clientX, startY = ev.clientY
    let moved = false
    const move = (e: PointerEvent) => {
      const dx = (e.clientX - startX) / zoom.value, dy = (e.clientY - startY) / zoom.value
      if (!moved && Math.hypot(dx, dy) < 4) return
      moved = true
      origins.forEach(o => {
        if (!o.n.classList.contains('docx-anchor') && getComputedStyle(o.n).position === 'static') o.n.style.position = 'relative'
        o.n.style.left = Math.round(o.l + dx) + 'px'
        o.n.style.top = Math.round(o.t + dy) + 'px'
      })
    }
    const up = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up)
      if (moved) { onInput(); flash(dragItems.length > 1 ? 'Đã dời cả nhóm ' + dragItems.length + ' đối tượng.' : 'Đã dời vị trí.') }
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
    if (anch.tagName === 'IMG') ev.preventDefault()
    return
  }
  if (t.tagName !== 'IMG') return
  const img = t as HTMLImageElement
  selectImage(img)
  const members = groupMembers(img)
  if (members.length > 1) setMultiSel(members)
  else if (!multiSel.value.includes(img)) setMultiSel([img])
  const rect = img.getBoundingClientRect()
  const nearCorner = ev.clientX > rect.right - 18 && ev.clientY > rect.bottom - 18
  if (!nearCorner) {
    // Kéo logo/ảnh: dời cả nhóm đang chọn
    if (isLocked(img)) { flash('Ảnh/logo đang khóa 🔒 Chuột phải chọn Mở khóa để di chuyển.'); ev.preventDefault(); return }
    const dragItems = (multiSel.value.length ? [...multiSel.value] : [img]).filter(n => !isLocked(n))
    const origins = dragItems.map(n => ({ n, l: Number.parseFloat(n.style.left || '0') || 0, t: Number.parseFloat(n.style.top || '0') || 0 }))
    const sx = ev.clientX, sy = ev.clientY
    let moved = false
    const move = (e: PointerEvent) => {
      const dx = (e.clientX - sx) / zoom.value, dy = (e.clientY - sy) / zoom.value
      if (!moved && Math.hypot(dx, dy) < 4) return
      moved = true
      origins.forEach(o => {
        if (getComputedStyle(o.n).position === 'static') o.n.style.position = 'relative'
        o.n.style.left = Math.round(o.l + dx) + 'px'
        o.n.style.top = Math.round(o.t + dy) + 'px'
      })
    }
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); if (moved) onInput() }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
    ev.preventDefault()
    return
  }
  ev.preventDefault()
  const startX = ev.clientX, startW = img.clientWidth
  const move = (e: PointerEvent) => {
    const w = Math.max(40, startW + (e.clientX - startX) / zoom.value)
    img.style.width = w + 'px'; img.style.height = 'auto'; imgWidth.value = Math.round(w)
  }
  const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); onInput(); requestAnimationFrame(() => paginate()) }
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
}
function anchorAtPoint(clientX: number, clientY: number): HTMLElement | null {
  const all = Array.from(editor()?.querySelectorAll('.docx-anchor') || []) as HTMLElement[]
  const hits = all.filter(a => {
    const r = a.getBoundingClientRect()
    return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom
  })
  if (!hits.length) return null
  // Ưu tiên đối tượng nhỏ nhất (chữ ký/hộp tên) thay vì khung nền to phủ cả trang;
  // cùng cỡ thì lớp trên thắng.
  hits.sort((a, b) => {
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect()
    const d = ra.width * ra.height - rb.width * rb.height
    if (Math.abs(d) > 4000) return d
    return (Number.parseInt(b.style.zIndex || '0', 10) || 0) - (Number.parseInt(a.style.zIndex || '0', 10) || 0)
  })
  return hits[0]
}
function groupMembers(el: HTMLElement): HTMLElement[] {
  const gid = el.dataset.group
  if (!gid) return [el]
  return Array.from(editor()?.querySelectorAll('[data-group="' + gid + '"]') || []) as HTMLElement[]
}
function groupSelected() {
  if (multiSel.value.length < 2) { flash('Shift+bấm chọn từ 2 đối tượng/đoạn rồi Ctrl+G để nhóm.'); return }
  const gid = 'g' + Date.now().toString(36)
  multiSel.value.forEach(n => { n.dataset.group = gid })
  onInput()
  flash('Đã nhóm ' + multiSel.value.length + ' đối tượng. Kéo một đối tượng là cả nhóm đi cùng. Ctrl+Shift+G để rã nhóm.')
}
function ungroupSelected() {
  const targets = multiSel.value.length ? multiSel.value : selectedAnchor.value ? [selectedAnchor.value] : []
  let n = 0
  targets.forEach(el => groupMembers(el).forEach(m => { delete m.dataset.group; n++ }))
  onInput()
  flash(n ? 'Đã rã nhóm.' : 'Đối tượng đang chọn chưa thuộc nhóm nào.')
}
function onWordAppKeydown(ev: KeyboardEvent) {
  if ((ev.ctrlKey || ev.metaKey) && (ev.key || '').toLowerCase() === 'g' && (multiSel.value.length > 1 || selectedAnchor.value?.dataset.group)) {
    ev.preventDefault(); ev.stopPropagation()
    if (ev.shiftKey) ungroupSelected(); else groupSelected()
  }
}
function setMultiSel(items: HTMLElement[]) {
  multiSel.value.forEach(n => n.classList.remove('sel-anchor', 'sel-multi'))
  multiSel.value = items
  items.forEach(n => n.classList.add('sel-anchor', 'sel-multi'))
  if (items.length) {
    selectedAnchor.value = items[items.length - 1]
    anchorZ.value = Number.parseInt(selectedAnchor.value?.style?.zIndex || '0', 10) || 0
    anchorLabel.value = selectedAnchor.value?.tagName === 'IMG' ? 'Ảnh/chữ ký/khung' : (selectedAnchor.value?.innerText || 'Hộp chữ').replace(/\s+/g, ' ').trim().slice(0, 40)
  }
}
function clearMultiSel() {
  multiSel.value.forEach(n => n.classList.remove('sel-anchor', 'sel-multi'))
  multiSel.value = []
  selectAnchor(null)
}
function toggleMultiSel(el: HTMLElement) {
  const i = multiSel.value.indexOf(el)
  if (i >= 0) { multiSel.value.splice(i, 1); el.classList.remove('sel-anchor', 'sel-multi') }
  else { multiSel.value.push(el); el.classList.add('sel-anchor', 'sel-multi') }
  if (multiSel.value.length === 1 && multiSel.value[0].classList.contains('docx-anchor')) selectAnchor(multiSel.value[0])
  else if (multiSel.value.length) { selectedAnchor.value = multiSel.value[multiSel.value.length - 1]; anchorZ.value = Number.parseInt(selectedAnchor.value?.style?.zIndex || '0', 10) || 0 }
  flash('Đã chọn ' + multiSel.value.length + ' đối tượng/đoạn. Bấm icon canh trên thanh công cụ.')
}
function moveSelectedEl(el: HTMLElement, dx: number, dy: number) {
  if (!dx && !dy) return
  if (!el.classList.contains('docx-anchor') && getComputedStyle(el).position === 'static') el.style.position = 'relative'
  el.style.left = Math.round((Number.parseFloat(el.style.left || '0') || 0) + dx) + 'px'
  el.style.top = Math.round((Number.parseFloat(el.style.top || '0') || 0) + dy) + 'px'
}
function alignSelected(mode: string) {
  const items = (multiSel.value.length ? [...multiSel.value] : selectedAnchor.value ? [selectedAnchor.value] : []).filter(n => !isLocked(n))
  if (items.length < 2) { flash('Giữ Shift + bấm để chọn thêm đối tượng/đoạn rồi mới canh.'); return }
  const rects = items.map(el => ({ el, r: el.getBoundingClientRect() }))
  const minL = Math.min(...rects.map(x => x.r.left)), maxR = Math.max(...rects.map(x => x.r.right))
  const minT = Math.min(...rects.map(x => x.r.top)), maxB = Math.max(...rects.map(x => x.r.bottom))
  const z = zoom.value || 1
  if (mode === 'distH' || mode === 'distV') {
    if (items.length < 3) { flash('Cách đều cần chọn từ 3 đối tượng/đoạn.'); return }
    const horiz = mode === 'distH'
    const sorted = [...rects].sort((a, b) => horiz ? a.r.left - b.r.left : a.r.top - b.r.top)
    const start = horiz ? sorted[0].r.left : sorted[0].r.top
    const end = horiz ? sorted[sorted.length - 1].r.right : sorted[sorted.length - 1].r.bottom
    const totalSize = sorted.reduce((n, x) => n + (horiz ? x.r.width : x.r.height), 0)
    const gap = (end - start - totalSize) / (sorted.length - 1)
    let cursor = start
    sorted.forEach(x => {
      const cur = horiz ? x.r.left : x.r.top
      moveSelectedEl(x.el, horiz ? (cursor - cur) / z : 0, horiz ? 0 : (cursor - cur) / z)
      cursor += (horiz ? x.r.width : x.r.height) + gap
    })
  } else {
    rects.forEach(({ el, r }) => {
      let dx = 0, dy = 0
      if (mode === 'left') dx = minL - r.left
      else if (mode === 'right') dx = maxR - r.right
      else if (mode === 'centerH') dx = (minL + maxR) / 2 - (r.left + r.right) / 2
      else if (mode === 'top') dy = minT - r.top
      else if (mode === 'bottom') dy = maxB - r.bottom
      else if (mode === 'middleV') dy = (minT + maxB) / 2 - (r.top + r.bottom) / 2
      moveSelectedEl(el, dx / z, dy / z)
    })
  }
  onInput()
  const names: Record<string, string> = { left: 'canh trái', centerH: 'canh giữa ngang', right: 'canh phải', top: 'canh trên', middleV: 'canh giữa dọc', bottom: 'canh dưới', distH: 'cách đều theo ngang', distV: 'cách đều theo dọc' }
  flash('Đã ' + (names[mode] || 'canh') + ' cho ' + items.length + ' đối tượng/đoạn.')
}
function refreshAnchorHandles(a: HTMLElement | null) {
  editor()?.querySelectorAll('.anchor-handle').forEach(n => n.remove())
  if (!a || a.tagName === 'IMG') return
  for (const hd of ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']) {
    const h = document.createElement('span')
    h.className = 'anchor-handle handle-' + hd
    h.dataset.handle = hd
    h.title = 'Kéo để thu hẹp/mở rộng hộp'
    a.appendChild(h)
  }
}
function selectAnchor(a: HTMLElement | null) {
  editor()?.querySelectorAll('.sel-anchor').forEach(n => { if (!multiSel.value.includes(n as HTMLElement)) n.classList.remove('sel-anchor') })
  selectedAnchor.value = a
  refreshAnchorHandles(multiSel.value.length > 1 ? null : a)
  if (a) {
    a.classList.add('sel-anchor')
    anchorZ.value = Number.parseInt(a.style.zIndex || '0', 10) || 0
    anchorLabel.value = a.tagName === 'IMG' ? 'Ảnh/chữ ký/khung' : (a.innerText || 'Hộp chữ').replace(/\s+/g, ' ').trim().slice(0, 40) || 'Hộp chữ'
    if (a.tagName === 'IMG') selectImage(a as HTMLImageElement)
  }
}
function moveAnchorLayer(dir: number) {
  const targets = multiSel.value.filter(n => n.classList.contains('docx-anchor'))
  if (targets.length > 1) {
    targets.forEach(a => {
      const cur = Number.parseInt(a.style.zIndex || '0', 10) || 0
      a.style.zIndex = String(dir === 99 ? cur + 10 : dir === -99 ? cur - 10 : cur + dir)
    })
    onInput(); flash('Đã đổi lớp cho ' + targets.length + ' đối tượng.'); return
  }
  const a = selectedAnchor.value; if (!a) return
  const all = Array.from(editor()?.querySelectorAll('.docx-anchor') || []) as HTMLElement[]
  const zs = all.map(n => Number.parseInt(n.style.zIndex || '0', 10) || 0)
  const cur = Number.parseInt(a.style.zIndex || '0', 10) || 0
  const next = dir === 99 ? Math.max(...zs, cur) + 1 : dir === -99 ? Math.min(...zs, cur) - 1 : cur + dir
  a.style.zIndex = String(next); anchorZ.value = next
  onInput()
  flash(dir > 0 ? 'Đã đưa lên lớp trên (lớp ' + next + ').' : 'Đã đưa xuống lớp dưới (lớp ' + next + ').')
}
function onEditorDblclick(ev: MouseEvent) {
  const t = ev.target as HTMLElement
  const anch = t.closest('.docx-anchor') as HTMLElement | null
  if (!anch || anch.tagName === 'IMG') return
  selectAnchor(anch)
  anch.contentEditable = 'true'
  anch.classList.add('editing-anchor')
  anch.focus()
  flash('Đang sửa chữ trong hộp: quét chọn text, sửa trực tiếp. Bấm ra ngoài để xong.')
}
function startAnchorResize(ev: MouseEvent, a: HTMLElement, hd: string) {
  ev.preventDefault(); ev.stopPropagation()
  if (isLocked(a)) { flash('Đối tượng đang khóa 🔒 Chuột phải chọn Mở khóa.'); return }
  const startX = ev.clientX, startY = ev.clientY
  const ow = a.offsetWidth, oh = a.offsetHeight
  const ol = Number.parseFloat(a.style.left || '0') || 0
  const ot = Number.parseFloat(a.style.top || '0') || 0
  const move = (e: PointerEvent) => {
    const dx = (e.clientX - startX) / zoom.value, dy = (e.clientY - startY) / zoom.value
    let w = ow, h = oh, l = ol, t = ot
    if (hd.includes('e')) w = ow + dx
    if (hd.includes('w')) { w = ow - dx; l = ol + dx }
    if (hd.includes('s')) h = oh + dy
    if (hd.includes('n')) { h = oh - dy; t = ot + dy }
    w = Math.max(40, w); h = Math.max(24, h)
    if (hd.includes('w')) l = ol + (ow - w)
    if (hd.includes('n')) t = ot + (oh - h)
    a.style.width = Math.round(w) + 'px'; a.style.height = Math.round(h) + 'px'
    a.style.left = Math.round(l) + 'px'; a.style.top = Math.round(t) + 'px'
  }
  const up = () => {
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up)
    onInput(); flash('Đã đổi cỡ hộp: ' + Math.round(a.offsetWidth / 37.8 * 10) / 10 + ' × ' + Math.round(a.offsetHeight / 37.8 * 10) / 10 + ' cm.')
  }
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
}
async function removeBgSelected() {
  const img = (selectedAnchor.value?.tagName === 'IMG' ? selectedAnchor.value : selectedImg.value) as HTMLImageElement | null
  if (!img) { flash('Bấm chọn ảnh/khung/chữ ký trước rồi bấm Xóa nền.'); return }
  try {
    if (!img.dataset.origSrc) img.dataset.origSrc = img.src
    const bmp = await createImageBitmap(await (await fetch(img.src)).blob())
    const cap = 2000, k = Math.min(1, cap / Math.max(bmp.width, bmp.height))
    const cw = Math.max(1, Math.round(bmp.width * k)), ch = Math.max(1, Math.round(bmp.height * k))
    const c = document.createElement('canvas'); c.width = cw; c.height = ch
    const ctx = c.getContext('2d')!
    ctx.drawImage(bmp, 0, 0, cw, ch)
    const data = ctx.getImageData(0, 0, cw, ch), d = data.data
    // Tách nền kiểu PPT/PDF: nền trắng/sáng -> trong suốt, nét màu/đậm giữ nguyên
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2]
      const lum = 0.299 * r + 0.587 * g + 0.114 * b
      const sat = Math.max(r, g, b) - Math.min(r, g, b)
      if (sat < 42) d[i + 3] = Math.round(d[i + 3] * Math.min(1, Math.max(0, (246 - lum) / 42)))
    }
    ctx.putImageData(data, 0, 0)
    img.src = c.toDataURL('image/png')
    onInput()
    flash('Đã xóa nền ảnh. Bấm Khôi phục nền nếu muốn trả lại ảnh gốc.')
  } catch { flash('Không xóa nền được ảnh này.') }
}
function restoreBgSelected() {
  const img = (selectedAnchor.value?.tagName === 'IMG' ? selectedAnchor.value : selectedImg.value) as HTMLImageElement | null
  if (img?.dataset.origSrc) { img.src = img.dataset.origSrc; delete img.dataset.origSrc; onInput(); flash('Đã khôi phục nền gốc.') }
}
function onEditorClick(ev: MouseEvent) {
  const t = ev.target as HTMLElement
  const anch = (t.closest('.docx-anchor') as HTMLElement | null) || anchorAtPoint(ev.clientX, ev.clientY)
  const aRect = anch?.getBoundingClientRect()
  const frameOnly = !!aRect && aRect.width > 500 && aRect.height > 500 && !t.closest('.docx-anchor')
  editor()?.querySelectorAll('.editing-anchor').forEach(n => {
    const a = n as HTMLElement
    if (a !== anch) { a.contentEditable = 'false'; a.classList.remove('editing-anchor'); onInput() }
  })
  if (t.tagName === 'IMG' && !t.closest('.docx-anchor')) { /* logo/anh inline: giu thanh chon */ }
  else if (frameOnly) clearMultiSel()
  else if (anch && multiSel.value.length > 1 && multiSel.value.includes(anch)) { /* giu nhom dang chon */ }
  else if (anch) selectAnchor(anch)
  else clearMultiSel()
  if (t.tagName !== 'IMG') selectImage(null)
  const tocRow = t.closest('.toc-row') as HTMLElement | null
  if (tocRow?.dataset.target) {
    const h = editor()?.querySelector('#' + CSS.escape(tocRow.dataset.target)) as HTMLElement | null
    if (h) goPage(headingPage(h))
    return
  }
  const mark = t.closest('.comment-mark') as HTMLElement | null
  if (mark?.dataset.cid) { activeComment.value = mark.dataset.cid; goComment(mark.dataset.cid); return }
  const fn = t.closest('.fn-ref') as HTMLElement | null
  if (fn?.dataset.fn) {
    const f = footnotes.value.find(x => x.id === fn.dataset.fn)
    if (f) flash('Chú thích ' + fn.textContent + ': ' + f.text)
  }
}

// --- Đọc to ---
function readAloud() {
  if (!('speechSynthesis' in window)) { flash('Trình duyệt này không hỗ trợ đọc to.'); return }
  if (speaking.value) { speechSynthesis.pause(); speaking.value = false; return }
  if (speechSynthesis.paused) { speechSynthesis.resume(); speaking.value = true; return }
  const sel = window.getSelection()?.toString().trim()
  const text = sel || editor()?.innerText.trim() || ''
  if (!text) { flash('Văn bản đang trống.'); return }
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text.slice(0, 8000))
  u.lang = 'vi-VN'
  const voice = speechSynthesis.getVoices().find(v => (v.lang || '').toLowerCase().startsWith('vi'))
  if (voice) u.voice = voice
  u.onend = () => { speaking.value = false }
  u.onerror = () => { speaking.value = false }
  speaking.value = true
  speechSynthesis.speak(u)
}
function stopRead() { if ('speechSynthesis' in window) speechSynthesis.cancel(); speaking.value = false }

// --- Phân trang cột báo: đo ở 1 cột, chèn vách ngăn spanning để mỗi tờ có đủ cột ---
function paginateColumns(el: HTMLElement, caret: { start: number; end: number } | null) {
  el.querySelectorAll('.auto-gap').forEach(n => n.remove())
  mergeCont(el)
  if (!el.children.length) el.innerHTML = '<p></p>'
  const top = margins.value.top * MM, bottom = margins.value.bottom * MM
  const contentH = pageHpx.value - top - bottom
  const capacity = (contentH - (footnotes.value.length ? 72 : 0)) * columns.value
  el.style.columnCount = '1'
  const children = Array.from(el.children) as HTMLElement[]
  const heights = children.map(c => c.classList.contains('float-box') || c.classList.contains('page-break') ? 0 : c.offsetHeight + 8)
  el.style.columnCount = ''
  let pages = 1, acc = 0
  const insertGap = (before: HTMLElement | null, sectionAcc: number) => {
    const g = document.createElement('div')
    g.className = 'auto-gap col-gap'; g.contentEditable = 'false'; g.setAttribute('aria-hidden', 'true')
    const sectionH = Math.min(contentH, sectionAcc / columns.value)
    g.style.height = Math.max(0, contentH - sectionH) + bottom + PAGE_GAP + top + 'px'
    if (before) before.before(g); else el.appendChild(g)
    pages++
  }
  children.forEach((child, i) => {
    if (child.classList.contains('float-box')) return
    if (child.classList.contains('page-break')) {
      if (acc > 0 || pages > 1 || (child.previousElementSibling as HTMLElement | null)?.dataset?.blankPage) { insertGap(child.nextElementSibling as HTMLElement | null, acc); acc = 0 }
      return
    }
    const h = heights[i]
    if (acc > 0 && acc + h > capacity) { insertGap(child, acc); acc = 0 }
    acc += h
    if (h > capacity) { // khối dài hơn 1 tờ cột: tính thêm trang, vách ngăn sau khối
      const extra = Math.floor((acc - 1) / capacity)
      if (extra > 0) { pages += extra; acc -= extra * capacity }
    }
  })
  refreshThumb()
  pageCount.value = Math.max(1, pages, thumbPages.value.length)
  while (thumbPages.value.length < pageCount.value) thumbPages.value.push('')
  if (activePage.value > pageCount.value) activePage.value = pageCount.value
  restoreCaret(caret)
  refreshFootnotes()
}

// --- Mẫu hành chính Việt Nam (Nghị định 30/2020/NĐ-CP) ---
const quocHieu = `<p style="text-align:center"><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br/><b>Độc lập - Tự do - Hạnh phúc</b><br/>───────────────</p>`
const diaDanh = `<p style="text-align:right"><i>…………, ngày … tháng … năm …</i></p>`
const kyTen = `<table class="sign-table"><tbody><tr><td style="width:55%"></td><td style="text-align:center"><b>NGƯỜI LÀM ĐƠN</b><br/><i>(Ký, ghi rõ họ tên)</i><br/><br/><br/><b>……………………</b></td></tr></tbody></table>`
const templates = [
  { name: 'Đơn xin việc', body: `${quocHieu}${diaDanh}<p style="text-align:center"><b>ĐƠN XIN VIỆC</b></p><p>Kính gửi: Ban Giám đốc Công ty ……………………</p><p>Tôi tên là: …………………… Sinh năm: …………</p><p>Địa chỉ: …………………… Điện thoại: ……………………</p><p>Qua thông tin tuyển dụng, tôi được biết Quý công ty đang tuyển vị trí …………………… Tôi nhận thấy trình độ và kinh nghiệm của mình phù hợp với yêu cầu công việc.</p><p>Tôi cam kết làm việc nghiêm túc, tuân thủ nội quy của công ty. Kính mong Quý công ty xem xét và tạo điều kiện cho tôi được làm việc.</p><p>Tôi xin chân thành cảm ơn!</p>${kyTen}` },
  { name: 'Đơn xin nghỉ phép', body: `${quocHieu}${diaDanh}<p style="text-align:center"><b>ĐƠN XIN NGHỈ PHÉP</b></p><p>Kính gửi: ……………………</p><p>Tôi tên là: …………………… Chức vụ: ……………………</p><p>Nay tôi làm đơn này kính xin được nghỉ phép từ ngày …… đến ngày …… với lý do: ……………………</p><p>Trong thời gian nghỉ, tôi đã bàn giao công việc cho …………………… và cam kết hoàn thành các công việc còn tồn đọng sau khi trở lại.</p><p>Kính mong được sự chấp thuận. Tôi xin chân thành cảm ơn!</p>${kyTen}` },
  { name: 'Biên bản cuộc họp', body: `${quocHieu}${diaDanh}<p style="text-align:center"><b>BIÊN BẢN CUỘC HỌP</b></p><p>Thời gian: …… giờ …… phút, ngày …… tháng …… năm ……</p><p>Địa điểm: ……………………</p><p>Thành phần tham dự: ……………………</p><p>Chủ trì: …………………… Thư ký: ……………………</p><p><b>Nội dung cuộc họp:</b></p><p>1. ……………………</p><p>2. ……………………</p><p><b>Kết luận:</b> ……………………</p><p>Cuộc họp kết thúc vào …… giờ …… phút cùng ngày.</p><table class="sign-table"><tbody><tr><td style="text-align:center"><b>THƯ KÝ</b><br/><i>(Ký, ghi rõ họ tên)</i><br/><br/><br/>……………………</td><td style="text-align:center"><b>CHỦ TRÌ</b><br/><i>(Ký, ghi rõ họ tên)</i><br/><br/><br/>……………………</td></tr></tbody></table>` },
  { name: 'Báo cáo công việc', body: `${quocHieu}${diaDanh}<p style="text-align:center"><b>BÁO CÁO CÔNG VIỆC</b></p><p>Kính gửi: ……………………</p><p><b>1. Kết quả đã thực hiện</b></p><p>……………………</p><p><b>2. Khó khăn, vướng mắc</b></p><p>……………………</p><p><b>3. Kế hoạch thời gian tới</b></p><p>……………………</p><p>Kính đề nghị …………………… xem xét, chỉ đạo.</p>${kyTen}` },
  { name: 'Hợp đồng lao động', body: `${quocHieu}${diaDanh}<p style="text-align:center"><b>HỢP ĐỒNG LAO ĐỘNG</b></p><p><b>Bên A (Người sử dụng lao động):</b> ……………………</p><p>Đại diện: …………………… Chức vụ: ……………………</p><p><b>Bên B (Người lao động):</b> …………………… Sinh năm: …………</p><p>Địa chỉ: ……………………</p><p>Hai bên thỏa thuận ký hợp đồng lao động với các điều khoản sau:</p><p><b>Điều 1.</b> Công việc: …………………… Địa điểm làm việc: ……………………</p><p><b>Điều 2.</b> Thời hạn hợp đồng: từ ngày …… đến ngày ……</p><p><b>Điều 3.</b> Mức lương: …………………… đồng/tháng.</p><p><b>Điều 4.</b> Quyền và nghĩa vụ của hai bên theo quy định của pháp luật lao động.</p><table class="sign-table"><tbody><tr><td style="text-align:center"><b>BÊN B</b><br/><i>(Ký, ghi rõ họ tên)</i><br/><br/><br/>……………………</td><td style="text-align:center"><b>BÊN A</b><br/><i>(Ký, đóng dấu)</i><br/><br/><br/>……………………</td></tr></tbody></table>` },
  { name: 'Công văn', body: `<table class="sign-table"><tbody><tr><td style="text-align:center;width:45%"><b>CƠ QUAN ………………</b><br/>Số: ……/CV-……</td><td style="text-align:center"><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br/><b>Độc lập - Tự do - Hạnh phúc</b><br/>───────────────</td></tr></tbody></table>${diaDanh}<p style="text-align:center"><b>CÔNG VĂN</b></p><p style="text-align:center"><i>V/v ……………………</i></p><p>Kính gửi: ……………………</p><p>……………………</p><p>Trân trọng./.</p><table class="sign-table"><tbody><tr><td style="width:55%"><i>Nơi nhận:</i><br/>- Như trên;<br/>- Lưu: VT.</td><td style="text-align:center"><b>THỦ TRƯỞNG ĐƠN VỊ</b><br/><i>(Ký, đóng dấu)</i><br/><br/><br/>……………………</td></tr></tbody></table>` },
  { name: 'Đơn xin nghỉ việc', body: `${quocHieu}${diaDanh}<p style="text-align:center"><b>ĐƠN XIN NGHỈ VIỆC</b></p><p>Kính gửi: Ban Giám đốc Công ty ……………………</p><p>Tôi tên là: …………………… Sinh năm: …………</p><p>Chức vụ: …………………… Phòng/Ban: ……………………</p><p>Nay tôi làm đơn này kính xin được nghỉ việc kể từ ngày …… tháng …… năm …… với lý do: ……………………</p><p>Trong thời gian làm việc, tôi đã bàn giao đầy đủ công việc cho ……………………</p><p>Kính mong Ban Giám đốc xem xét, chấp thuận. Tôi xin chân thành cảm ơn!</p>${kyTen}` },
  { name: 'Đơn đề nghị', body: `${quocHieu}${diaDanh}<p style="text-align:center"><b>ĐƠN ĐỀ NGHỊ</b></p><p>Kính gửi: ……………………</p><p>Tôi tên là: …………………… Sinh năm: …………</p><p>Địa chỉ: …………………… Điện thoại: ……………………</p><p>Nay tôi làm đơn này đề nghị …………………… xem xét, giải quyết việc: ……………………</p><p>Lý do: ……………………</p><p>Kính mong được xem xét, giải quyết. Tôi xin chân thành cảm ơn!</p>${kyTen}` },
  { name: 'Giấy ủy quyền', body: `${quocHieu}${diaDanh}<p style="text-align:center"><b>GIẤY ỦY QUYỀN</b></p><p><b>BÊN ỦY QUYỀN:</b></p><p>Họ tên: …………………… Sinh năm: …………</p><p>CMND/CCCD số: …………………… Cấp ngày: ……/……/…… Nơi cấp: ……………………</p><p>Địa chỉ: ……………………</p><p><b>BÊN ĐƯỢC ỦY QUYỀN:</b></p><p>Họ tên: …………………… Sinh năm: …………</p><p>CMND/CCCD số: …………………… Cấp ngày: ……/……/…… Nơi cấp: ……………………</p><p>Địa chỉ: ……………………</p><p><b>Nội dung ủy quyền:</b> ……………………</p><p><b>Thời hạn ủy quyền:</b> từ ngày ……/……/…… đến ngày ……/……/……</p><p>Giấy ủy quyền này được lập thành 02 bản có giá trị như nhau, mỗi bên giữ 01 bản.</p><table class="sign-table"><tbody><tr><td style="text-align:center"><b>BÊN ĐƯỢC ỦY QUYỀN</b><br/><i>(Ký, ghi rõ họ tên)</i><br/><br/><br/>……………………</td><td style="text-align:center"><b>BÊN ỦY QUYỀN</b><br/><i>(Ký, ghi rõ họ tên)</i><br/><br/><br/>……………………</td></tr></tbody></table>` },
  { name: 'Đơn xác nhận', body: `${quocHieu}${diaDanh}<p style="text-align:center"><b>ĐƠN XÁC NHẬN</b></p><p>Kính gửi: ……………………</p><p>Tôi tên là: …………………… Sinh năm: …………</p><p>CMND/CCCD số: …………………… Cấp ngày: ……/……/…… Nơi cấp: ……………………</p><p>Địa chỉ: …………………… Điện thoại: ……………………</p><p>Nay tôi làm đơn này kính đề nghị …………………… xác nhận: ……………………</p><p>Lý do xin xác nhận: ……………………</p><p>Kính mong được xem xét, xác nhận. Tôi xin chân thành cảm ơn!</p>${kyTen}` },
  { name: 'Tờ trình', body: `${quocHieu}${diaDanh}<p style="text-align:center"><b>TỜ TRÌNH</b></p><p style="text-align:center"><i>V/v ……………………</i></p><p>Kính gửi: ……………………</p><p><b>1. Căn cứ:</b> ……………………</p><p><b>2. Nội dung trình:</b> ……………………</p><p><b>3. Đề xuất:</b> ……………………</p><p>Kính trình …………………… xem xét, phê duyệt.</p>${kyTen}` },
  { name: 'Quyết định', body: `${quocHieu}${diaDanh}<p style="text-align:center"><b>QUYẾT ĐỊNH</b></p><p style="text-align:center"><i>V/v ……………………</i></p><p style="text-align:center"><b>THỦ TRƯỞNG ……………………</b></p><p>Căn cứ ……………………;</p><p>Căn cứ ……………………;</p><p>Xét đề nghị của ……………………,</p><p style="text-align:center"><b>QUYẾT ĐỊNH:</b></p><p><b>Điều 1.</b> ……………………</p><p><b>Điều 2.</b> Quyết định này có hiệu lực kể từ ngày ký.</p><p><b>Điều 3.</b> …………………… chịu trách nhiệm thi hành Quyết định này./.</p><table class="sign-table"><tbody><tr><td style="width:55%"><i>Nơi nhận:</i><br/>- Như trên;<br/>- Lưu: VT.</td><td style="text-align:center"><b>THỦ TRƯỞNG ĐƠN VỊ</b><br/><i>(Ký, đóng dấu)</i><br/><br/><br/>……………………</td></tr></tbody></table>` },
]
// --- Tìm mẫu: gõ không dấu vẫn ra (vd. "don xin nghi viec") ---
const tplSearch = ref('')
const tplOpen = ref(false)
const tplChosen = ref('')
function chooseTemplate(t: { name: string; body: string }) { tplChosen.value = t.name; tplOpen.value = false; insertTemplate(t) }
const normVi = (s: string) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
const filteredTemplates = computed(() => {
  const q = normVi(tplSearch.value.trim())
  return q ? templates.filter(t => normVi(t.name).includes(q)) : templates
})
function insertTemplate(t: { name: string; body: string }) {
  const el = editor()
  if (!el) return
  // Mẫu luôn chèn ở trang mới riêng SAU toàn bộ nội dung hiện có, bất kể
  // con trỏ đang ở đâu: không tách đoạn tại con trỏ, không sinh tờ thừa.
  // Đây là đường chèn mẫu duy nhất (nút mẫu cột phải); không dùng
  // insertBlocksHtml tại con trỏ cho mẫu.
  el.querySelectorAll('.auto-gap').forEach(n => n.remove())
  mergeCont(el)
  const isJunk = (n: Element) => n.classList.contains('page-break') || n.classList.contains('auto-gap')
    || (!n.textContent?.trim() && !n.querySelector('img,table'))
  // Dọn đệm/ngắt trang/khối rỗng ở cuối để không tạo tờ gần trắng thừa
  while (el.lastElementChild && isJunk(el.lastElementChild)) el.lastElementChild.remove()
  const hasContent = Array.from(el.children).some(c => !isJunk(c))
  if (!hasContent) el.innerHTML = ''
  const tpl = document.createElement('template')
  tpl.innerHTML = (hasContent ? '<div class="page-break"></div>' : '') + t.body
  const nodes = Array.from(tpl.content.childNodes)
  nodes.forEach(n => el.appendChild(n))
  const first = nodes.find(n => !(n as HTMLElement).classList?.contains('page-break')) as HTMLElement | undefined
  focusEditor()
  if (first) {
    const sel = window.getSelection()
    const r = document.createRange()
    r.setStart(first, 0); r.collapse(true)
    sel?.removeAllRanges(); sel?.addRange(r)
  }
  saveRange(); onInput()
  paginate()
  requestAnimationFrame(() => goPage(pageCount.value))
  flash('Đã chèn mẫu ' + t.name + ' ở trang mới. Sửa các chỗ … trực tiếp trên trang.')
}
// --- Tìm & thay nâng cao: hoa/thường, từ nguyên vẹn, đếm chỗ ---
function findNextMatchRange(): Range | null {
  // Tìm chỗ khớp tiếp theo từ vị trí con trỏ (nếu con trỏ đang trong editor),
  // trả về Range của chỗ khớp mà KHÔNG chọn/di chuyển gì — để findNext() chọn
  // và replaceOne() thay trực tiếp được, kể cả khi focus đang trong ô "Thay bằng".
  if (!findText.value) return null
  const el = editor(); if (!el) return null
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const nodes: Text[] = []
  while (walker.nextNode()) { const n = walker.currentNode as Text; if (!n.parentElement?.closest('.auto-gap')) nodes.push(n) }
  const sel = window.getSelection()
  let startNode = 0, startOff = 0
  if (sel?.rangeCount && el.contains(sel.anchorNode)) {
    const idx = nodes.indexOf(sel.anchorNode as Text)
    if (idx >= 0) { startNode = idx; startOff = sel.focusOffset }
  }
  const re = findRegex(false)
  for (let pass = 0; pass < 2; pass++) {
    for (let i = pass === 0 ? startNode : 0; i < nodes.length; i++) {
      const text = nodes[i].data
      const from = pass === 0 && i === startNode ? startOff : 0
      const m = re.exec(text.slice(from))
      if (m) {
        const r = document.createRange()
        r.setStart(nodes[i], from + m.index); r.setEnd(nodes[i], from + m.index + m[0].length)
        return r
      }
    }
  }
  return null
}
function findNext() {
  if (!findText.value) return
  const el = editor(); if (!el) return
  const r = findNextMatchRange()
  if (!r) { flash('Không tìm thấy "' + findText.value + '".'); return }
  const sel = window.getSelection()
  focusEditor(); sel?.removeAllRanges(); sel?.addRange(r); saveRange()
  const host = r.startContainer.parentElement
  if (host) goPage(Math.floor(host.offsetTop / (pageHpx.value + PAGE_GAP)) + 1)
}
function replaceAll() {
  const el = editor()
  if (!el || !findText.value) return
  let count = 0
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const nodes: Text[] = []
  while (walker.nextNode()) { const n = walker.currentNode as Text; if (!n.parentElement?.closest('.auto-gap')) nodes.push(n) }
  nodes.forEach(n => {
    const matches = findMatches(n.data)
    if (matches.length) { count += matches.length; n.data = n.data.replace(findRegex(true), replaceText.value) }
  })
  if (count) { onInput(); updateFindCount(); flash('Đã thay ' + count + ' chỗ.') }
  else flash('Không tìm thấy "' + findText.value + '" để thay.')
}

function replaceOne() {
  if (!findText.value) return
  const sel = window.getSelection()
  const selectedIsMatch = (s: string) => !!s && findRegex(false).test(s) && s.length === (s.match(findRegex(false))?.[0].length || 0)
  // 1) Vùng chọn hiện tại đúng là 1 chỗ khớp thì thay nó.
  let range: Range | null = null
  const selected = sel?.toString() || ''
  if (selectedIsMatch(selected) && sel?.rangeCount && editor()?.contains(sel.anchorNode)) {
    range = sel.getRangeAt(0).cloneRange()
  } else {
    // 2) Nếu không (vd. focus đang trong ô "Thay bằng" nên vùng chọn trong
    // editor rỗng) thì tự tìm chỗ khớp tiếp theo từ vị trí con trỏ và thay
    // LUÔN — không bắt bấm 2 lần. Trước đây rơi vào nhánh này là gọi findNext()
    // chỉ để chọn, nên bấm lần 1 không thay gì.
    range = findNextMatchRange()
  }
  if (!range) { flash('Không tìm thấy "' + findText.value + '".'); return }
  // Thay đúng vùng khớp bằng DOM, không dùng execCommand('insertText'):
  // insertText trên vùng chọn nằm trong <mark> tô vàng làm Chrome bọc chữ mới
  // trong <span> nền vàng (kẹt vĩnh viễn trong văn bản) và từng làm mất dấu
  // cách sau từ thay. deleteContents + insertNode chỉ chạm đúng ký tự đã chọn.
  range.deleteContents()
  const node = document.createTextNode(replaceText.value)
  range.insertNode(node)
  const caret = document.createRange()
  caret.setStartAfter(node); caret.collapse(true)
  sel?.removeAllRanges(); sel?.addRange(caret)
  saveRange(); onInput(); updateFindCount(); flash('Đã thay 1 chỗ.')
}
function transformSelection(fn:(t:string)=>string): boolean {
  const el=editor(); if(!el||!restoreRange()) return false
  const sel=window.getSelection(); if(!sel?.rangeCount||sel.isCollapsed) return false
  const range=sel.getRangeAt(0), walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT), targets:{node:Text,start:number,end:number}[]=[]
  while(walker.nextNode()){const node=walker.currentNode as Text;if(!range.intersectsNode(node)||node.parentElement?.closest('.auto-gap'))continue;const start=node===range.startContainer?range.startOffset:0;const end=node===range.endContainer?range.endOffset:node.data.length;if(end>start)targets.push({node,start,end})}
  const pos = caretOffset()
  targets.forEach(t=>{t.node.data=t.node.data.slice(0,t.start)+fn(t.node.data.slice(t.start,t.end))+t.node.data.slice(t.end)})
  if (pos) restoreCaret(pos, true)
  saveRange(); onInput()
  if (pos) requestAnimationFrame(() => { restoreCaret(pos, true); saveRange() })
  return targets.length>0
}
function changeCase() {
  const mode=caseMode.value; caseMode.value=''
  const fn = mode==='upper' ? (t:string)=>t.toLocaleUpperCase('vi-VN')
    : mode==='lower' ? (t:string)=>t.toLocaleLowerCase('vi-VN')
    : mode==='title' ? (t:string)=>t.toLocaleLowerCase('vi-VN').replace(/(^|\s)(\p{L})/gu,(_m,a,b)=>a+b.toLocaleUpperCase('vi-VN'))
    : (t:string)=>t.toLocaleLowerCase('vi-VN').replace(/(^|[.!?]\s+)(\p{L})/gu,(_m,a,b)=>a+b.toLocaleUpperCase('vi-VN'))
  if(!mode || !transformSelection(fn)) flash('Hãy bôi đen đoạn chữ cần đổi hoa/thường trước.')
}
function toggleFormatPainter() {
  if (formatPainterArmed.value) { formatPainterArmed.value=false; copiedFormat=null; return }
  const sel=window.getSelection(), node=sel?.anchorNode, host=node?.nodeType===Node.ELEMENT_NODE?node as HTMLElement:node?.parentElement
  if(!host || !editor()?.contains(host)) { flash('Đặt con trỏ vào đoạn có định dạng cần sao chép.'); return }
  const cs=getComputedStyle(host)
  copiedFormat={'font-family':cs.fontFamily,'font-size':cs.fontSize,'font-weight':cs.fontWeight,'font-style':cs.fontStyle,'color':cs.color,'background-color':cs.backgroundColor,'text-decoration-line':cs.textDecorationLine}
  formatPainterArmed.value=true; flash('Đã sao chép định dạng, bôi đen đoạn đích rồi thả chuột.')
}
function applyFormatPainter() {
  if(!formatPainterArmed.value||!copiedFormat) return
  const sel=window.getSelection(); if(!sel||sel.isCollapsed) return
  Object.entries(copiedFormat).forEach(([p,v])=>applyInlineStyle(p,v))
  formatPainterArmed.value=false; copiedFormat=null; flash('Đã áp định dạng đã sao chép.')
}
function openSpecialChars() {
  openDialog({title:'Ký tự đặc biệt',note:'Bấm ký tự để chèn tại con trỏ.',kind:'math',fields:[],submitLabel:'Đóng'},{},()=>{})
}
function backupCurrent() {
  try{localStorage.setItem('office-word-backup-v1',JSON.stringify({title:docTitle.value,html:cleanHtml(),comments:comments.value,footnotes:footnotes.value,at:Date.now()}))}catch{}
}
function snapshotWordTab() {
  const t = wordTabs.value.find(x => x.id === activeWordTab.value)
  if (!t) return
  t.title = docTitle.value || t.title; t.html = cleanHtml()
  // Khổ/hướng/lề… là của từng tài liệu: chụp theo tab, không rò sang file khác
  t.paper = paper.value; t.orientation = orientation.value; t.marginPreset = marginPreset.value
  t.docxMargins = docxMargins.value ? { ...docxMargins.value } : null
  t.columns = columns.value; t.watermarkOn = watermarkOn.value; t.watermarkText = watermarkText.value; t.watermarkOpacity = watermarkOpacity.value
  t.headerText = headerText.value; t.footerText = footerText.value
  t.fontName = fontName.value; t.baseFontPt = baseFontPt.value; t.fontPt = fontPt.value; t.lineHeight = lineHeight.value
  t.comments = [...comments.value]; t.footnotes = [...footnotes.value]; t.bookmarks = [...bookmarks.value]
  t.origDocxBuf = origDocxBuf; t.origDocxName = origDocxName; t.origImgCount = origImgCount; t.origTblCount = origTblCount
  t.scrollTop = scrollRef.value?.scrollTop || 0
}
function loadWordTab(t: WordTab) {
  const el = editor(); if (!el) return
  selectedAnchor.value = null; selectedImg.value = null; multiSel.value = []; lastTableCell = null; savedRange = null; savedOffset = null
  activeWordTab.value = t.id
  docTitle.value = t.title
  // Khôi phục thiết lập trang riêng của tab này (mặc định nếu tab mới)
  paper.value = t.paper || 'A4'; orientation.value = t.orientation || 'portrait'; marginPreset.value = t.marginPreset || 'admin'
  docxMargins.value = t.docxMargins ? { ...t.docxMargins } : null
  columns.value = t.columns || 1; watermarkOn.value = !!t.watermarkOn; watermarkText.value = t.watermarkText || 'BẢN NHÁP'; watermarkOpacity.value = t.watermarkOpacity || 12
  headerText.value = t.headerText || ''; footerText.value = t.footerText || ''
  fontName.value = t.fontName || 'Times New Roman'; baseFontPt.value = t.baseFontPt || 13; fontPt.value = t.fontPt || 13; lineHeight.value = t.lineHeight || 1.5
  comments.value = t.comments ? [...t.comments] : []; footnotes.value = t.footnotes ? [...t.footnotes] : []; bookmarks.value = t.bookmarks ? [...t.bookmarks] : []
  fnPlacements.value = []
  origDocxBuf = t.origDocxBuf || null; origDocxName = t.origDocxName || ''; origImgCount = t.origImgCount || 0; origTblCount = t.origTblCount || 0
  el.innerHTML = t.html || '<p></p>'
  onInput(); nextTick(() => { decorateBoxes(); paginate(); if (scrollRef.value) scrollRef.value.scrollTop = t.scrollTop || 0; focusEditor() })
}
// Mở file mới: tài liệu đang mở có nội dung thì mở tab mới bên cạnh,
// không thay/mất tab cũ. Tab trống/mẫu khởi đầu thì dùng luôn tab hiện tại.
function prepareTabForOpen(fileName: string) {
  const el = editor(); if (!el) return
  const base = fileName.replace(/\.[^.]+$/, '')
  if (docTitle.value === base) return
  const text = (el.innerText || '').trim()
  const starter = text.startsWith('VĂN BẢN MỚI') && !el.querySelector('table,img')
  if (!text || starter) return
  snapshotWordTab()
  const t: WordTab = { id: nextWordTabId++, title: base, html: '<p></p>' }
  wordTabs.value.push(t)
  loadWordTab(t)
}
function newWordTab() {
  snapshotWordTab()
  const t: WordTab = { id: nextWordTabId++, title: 'Văn bản ' + nextWordTabId, html: '<p></p>' }
  t.title = 'Văn bản ' + t.id
  wordTabs.value.push(t)
  loadWordTab(t)
  flash('Đã mở thêm file Word mới ở tab bên cạnh.')
}
function activateWordTab(id: number) {
  if (id === activeWordTab.value) return
  snapshotWordTab()
  const t = wordTabs.value.find(x => x.id === id)
  if (t) loadWordTab(t)
}
function closeWordTab(id: number) {
  const idx = wordTabs.value.findIndex(x => x.id === id)
  if (idx < 0) return
  if (wordTabs.value.length === 1) {
    wordTabs.value[0].html = '<p></p>'; wordTabs.value[0].title = 'Văn bản 1'
    loadWordTab(wordTabs.value[0]); return
  }
  const wasActive = id === activeWordTab.value
  wordTabs.value.splice(idx, 1)
  if (wasActive) loadWordTab(wordTabs.value[Math.min(idx, wordTabs.value.length - 1)])
}
function newDocument() {
  openDialog({title:'Tạo văn bản mới?',note:'Văn bản hiện tại sẽ được sao lưu trên trình duyệt trước khi tạo mới.',fields:[],submitLabel:'Tạo mới'}, {}, ()=>{
    backupCurrent(); const el=editor(); if(!el)return
    el.innerHTML='<p><br/></p>'; docTitle.value='Văn bản chưa đặt tên'; savedRange=null; savedOffset=null; lastTableCell=null; pageCount.value=1; activePage.value=1; comments.value=[];footnotes.value=[];fnPlacements.value=[];headerText.value='';footerText.value=''
    selectedAnchor.value=null; selectedImg.value=null; multiSel.value=[]; origDocxBuf=null; origDocxName=''; docxMargins.value=null; paper.value='A4'; orientation.value='portrait'; columns.value=1; watermarkOn.value=false; fontName.value='Times New Roman'; baseFontPt.value=13; fontPt.value=13; lineHeight.value=1.5; if(scrollRef.value) scrollRef.value.scrollTop=0
    onInput(); snapshotWordTab(); nextTick(()=>{paginate(); focusEditor(); const p=el.querySelector('p'); if(p) placeCaretIn(p as HTMLElement,false); refreshThumb()}); flash('Đã tạo văn bản mới. Bản trước đã sao lưu trên trình duyệt.')
  })
}
function downloadText() {
  const blob=new Blob([editor()?.innerText||''],{type:'text/plain;charset=utf-8'})
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(docTitle.value.trim()||'van-ban')+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  flash('Đã tải bản TXT.')
}
function sanitizeImportedHtml(html:string):string{
  const doc=new DOMParser().parseFromString(html,'text/html')
  doc.querySelectorAll('script,iframe,object,embed,form,link,meta,base').forEach(n=>n.remove())
  doc.querySelectorAll('*').forEach(n=>{Array.from(n.attributes).forEach(a=>{const v=a.value.trim().toLowerCase();if(a.name.toLowerCase().startsWith('on')||((a.name==='href'||a.name==='src')&&(v.startsWith('javascript:')||v.startsWith('data:text/html'))))n.removeAttribute(a.name)})})
  return doc.body.innerHTML
}

// --- AI viết + chính tả: AI dùng chung toàn Office (src/utils/ai.ts) ---
async function askAi(prompt: string, timeoutMs = 90000): Promise<string> { return askAiText(prompt, { timeoutMs }) }
function stripMarkdown(text: string): string {
  return String(text ?? '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^\n*]+)\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '• ')
}
function textToHtml(text: string): string {
  const clean = stripMarkdown(text).replace(/\r\n?/g, '\n')
  return clean.split('\n').map(line => `<p>${escHtml(line) || '<br/>'}</p>`).join('')
}
async function aiWrite() {
  if (aiBusy.value || !aiPrompt.value.trim()) return
  aiBusy.value = true
  try {
    const text = await askAi(`Soạn văn bản tiếng Việt theo yêu cầu sau. Nếu là văn bản hành chính thì đúng thể thức Nghị định 30/2020/NĐ-CP: quốc hiệu, tiêu ngữ "Độc lập - Tự do - Hạnh phúc", đường kẻ ngang, địa danh ngày tháng, tên loại văn bản, kính gửi, nội dung, ký tên. Không dùng markdown, không dấu sao. Yêu cầu: ${aiPrompt.value.trim()}`)
    if (!text) throw new Error('AI trả về trống')
    insertHtml(textToHtml(text))
    flash('AI đã viết và chèn vào văn bản.')
  } catch (e) {
    flash((e as any)?.message || 'AI chưa viết được. Hãy thử lại sau ít phút, hoặc chèn mẫu hành chính ở cột phải rồi sửa.')
  } finally { aiBusy.value = false }
}
const commonTypos: [RegExp, string][] = [
  [/\bngỉ\b/gi, 'nghỉ'], [/\bngĩ\b/gi, 'nghĩ'], [/\bxin fép\b/gi, 'xin phép'],
  [/\bcám ơn\b/gi, 'cảm ơn'], [/\bthât\b/gi, 'thật'], [/\bđươc\b/gi, 'được'],
  [/\bkhong\b/gi, 'không'], [/\bduoc\b/gi, 'được'], [/\bviet\b/gi, 'viết'],
  [/\bchủ tịch\b/gi, 'chủ tịch (đúng)'], [/\bsáng tạo\b/gi, 'sáng tạo (đúng)'],
]
async function spellCheck() {
  const text = editor()?.innerText.trim() || ''
  if (!text) { spellResult.value = 'Văn bản đang trống, chưa có gì để kiểm tra.'; return }
  spellBusy.value = true
  spellResult.value = 'Đang kiểm tra…'
  try {
    const result = await askAi(`Kiểm tra lỗi chính tả tiếng Việt trong văn bản sau. Liệt kê từng lỗi theo dạng: "sai" → "đúng" kèm câu chứa lỗi. Nếu không có lỗi, trả lời đúng một câu: Không phát hiện lỗi chính tả. Văn bản:\n\n${text.slice(0, 6000)}`, 35000)
    spellResult.value = stripMarkdown(result||'') || 'AI không trả kết quả, hãy thử lại.'
  } catch (err) {
    const timedOut = err instanceof Error && err.name === 'AbortError'
    const found = commonTypos.filter(([re]) => re.test(text)).map(([re, fix]) => `Có thể sai: "${text.match(re)?.[0]}" → "${fix}"`)
    spellResult.value = (aiSettings.provider !== 'free' ? ((err as any)?.message || 'AI báo lỗi.') + ' ' : timedOut ? 'Kiểm tra chính tả quá thời gian chờ (35 giây). ' : 'AI đang bận. ') + 'Kết quả kiểm tra nhanh bằng từ điển tại máy:\n' + (found.length ? found.join('\n') : 'Chưa thấy lỗi phổ biến. Kết quả này chưa đầy đủ, hãy thử lại khi AI hết bận.')
  } finally { spellBusy.value = false }
}

// --- Lưu / mở / đếm từ / trang ---
let saveTimer = 0
let countTimer = 0
let paginateTimer = 0
const composing = ref(false)
function updateStats() {
  const el = editor(); if (!el) return
  const text = el.innerText || el.textContent || '' // innerText rỗng thoáng qua khi vẽ lại
  wordCount.value = text.trim() ? text.trim().split(/\s+/).length : 0
  charCount.value = text.length
  charNoSpace.value = text.replace(/\s/g, '').length
  const blocks = el.querySelectorAll('p,h1,h2,h3,h4,li,blockquote')
  paraCount.value = blocks.length || (text.trim() ? 1 : 0)
  updateFindCount()
}
function repaintSheet() {
  // Ép trình duyệt vẽ lại tờ giấy sau thao tác DOM lớn (sắp xếp/chèn bảng,
  // đổi hoa thường) — tránh trắng trang tạm thời tới khi bấm thumbnail.
  const el = editor(); if (!el) return
  el.style.transform = 'translateZ(0)'
  void el.offsetHeight
  requestAnimationFrame(() => { if (el.isConnected) el.style.transform = '' })
}
function onInput(ev?: Event) {
  if (ev?.isTrusted) structuralUndo = null // đã gõ/sửa thật: Ctrl+Z nhường hoàn tác gõ chữ
  dedupeFnRefs()
  updateStats()
  schedulePaginate()
  // Đang tô vàng kết quả tìm thì tô lại sau khi sửa văn bản
  if (editor()?.querySelector('mark.find-hl')) scheduleHighlightFind()
  // Đếm từ/đo trang tối đa ~5 lần/giây thay vì mỗi phím gõ (tránh ép layout liên tục)
  window.clearTimeout(countTimer)
  countTimer = window.setTimeout(updateStats, 200)
  window.clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => save(), 700)
}
function save(manual = false) {
  try {
    localStorage.setItem('office-word-new-v1', JSON.stringify({
      title: docTitle.value, html: cleanHtml(),
      paper: paper.value, orientation: orientation.value, marginPreset: marginPreset.value,
      fontName: fontName.value, lineHeight: lineHeight.value, headerText: headerText.value, footerText: footerText.value,
      columns: columns.value, watermarkOn: watermarkOn.value, watermarkText: watermarkText.value, watermarkOpacity: watermarkOpacity.value,
      pageNumOn: pageNumOn.value, pageNumPos: pageNumPos.value, firstPageDifferent: firstPageDifferent.value,
      comments: comments.value, footnotes: footnotes.value,
    }))
    savedAt.value = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    // Chụp phiên bản: mỗi lần bấm Lưu, hoặc tối đa 5 phút/lần khi tự lưu
    if (manual || Date.now() - lastVersionAt > 5 * 60 * 1000) saveVersion()
    if (manual) flash('Đã lưu văn bản trên trình duyệt này.')
  } catch { flash('Không lưu được: bộ nhớ trình duyệt đã đầy (ảnh quá lớn). Hãy tải DOCX để giữ bản sao.') }
}
// --- Lịch sử phiên bản: snapshot tối đa 20 bản (copy mẫu của Slide) ---
const versions = ref<{ at: string; title: string; html: string }[]>([])
try { versions.value = JSON.parse(localStorage.getItem('office-word-versions') || '[]') } catch { versions.value = [] }
const versionsOpen = ref(false)
let lastVersionAt = 0
function saveVersion() {
  const html = cleanHtml().slice(0, 200000)
  if (!html.trim()) return
  if (versions.value[0]?.html === html) return // trùng bản mới nhất thì bỏ qua
  versions.value.unshift({ at: new Date().toLocaleString('vi-VN'), title: docTitle.value, html })
  versions.value = versions.value.slice(0, 20)
  try { localStorage.setItem('office-word-versions', JSON.stringify(versions.value)) }
  catch {
    versions.value = versions.value.slice(0, 10)
    try { localStorage.setItem('office-word-versions', JSON.stringify(versions.value)) } catch { /* hết bộ nhớ: bỏ qua */ }
  }
  lastVersionAt = Date.now()
}
function restoreVersion(i: number) {
  const v = versions.value[i]; if (!v) return
  saveVersion() // giữ lại trạng thái hiện tại để còn quay lại được
  const el = editor(); if (!el) return
  el.innerHTML = v.html || '<p></p>'
  onInput(); nextTick(() => { paginate(); focusEditor() })
  versionsOpen.value = false
  flash('Đã khôi phục phiên bản lúc ' + v.at + '.')
}
watch([docTitle, paper, orientation, marginPreset, headerText, footerText, fontName, lineHeight, columns, watermarkOn, watermarkText, watermarkOpacity, pageNumOn, pageNumPos, firstPageDifferent], () => { save(); nextTick(() => paginate()) })
// --- Phân trang thật: mỗi trang 1 tờ giấy, nội dung tự chảy sang trang sau ---
// 1 editor duy nhất; chèn khoảng đệm ẩn (.auto-gap) để đẩy khối sang tờ tiếp theo,
// đoạn văn dài bị cắt tại ranh giới trang (phần tiếp nối đánh dấu data-cont, tự gộp lại khi phân trang lại).
function schedulePaginate() {
  if (composing.value) return
  window.clearTimeout(paginateTimer)
  paginateTimer = window.setTimeout(() => paginate(), 220)
}
function refreshThumb() {
  // Thumbnail lấy đúng nhóm trang của nội dung chính (pageGroups) để
  // thumbnail 01 luôn là trang 1 thật, không lệch do ngắt trang đầu văn bản.
  const el = editor(); if (!el) { thumbPages.value = []; return }
  const pages = pageGroups(el).map((group, gi) => group.map(node => {
    const clone = node.cloneNode(true) as HTMLElement
    // Hình neo tuyệt đối mang top của toàn văn bản: trừ mốc đầu tờ của trang
    // này để thumbnail hiện hình đúng tờ (không trôi xuống dưới tờ).
    const normAbs = (h: HTMLElement) => { if (!h.classList.contains('docx-anchor') && (h.classList.contains('float-box') || h.style.position === 'absolute')) h.style.top = Math.round((Number.parseFloat(h.style.top || '0') || 0) - pageTop(gi + 1)) + 'px' }
    normAbs(clone); clone.querySelectorAll?.('.float-box, img').forEach(x => normAbs(x as HTMLElement))
    clone.querySelectorAll?.('.box-handle,.box-resize,.anchor-handle').forEach(x => x.remove())
    const stripImg = (img: HTMLElement) => { img.setAttribute('loading', 'lazy'); img.setAttribute('style', (img.getAttribute('style') || '') + ';max-width:100%;height:auto;background:#dbe4f0;min-height:40px') }
    if (clone.tagName === 'IMG') stripImg(clone)
    clone.querySelectorAll?.('img').forEach(x => stripImg(x as HTMLElement))
    clone.querySelectorAll?.('.sel-img,.sel-anchor,.sel-multi,.comment-mark.active').forEach(x => x.classList.remove('sel-img', 'active'))
    clone.classList?.remove('sel-img', 'sel-anchor', 'sel-multi')
    unwrapMarks(clone)
    return clone.outerHTML
  }).join(''))
  while (pages.length > 1 && !pages[pages.length - 1].trim()) pages.pop()
  thumbPages.value = pages.length ? pages : ['']
}
function cleanHtml(): string {
  const el = editor(); if (!el) return ''
  const clone = el.cloneNode(true) as HTMLElement
  // Ghi giá trị ô biểu mẫu đã điền vào thuộc tính để lưu/xuất không mất
  const liveFields = Array.from(el.querySelectorAll('.form-field input,.form-field select'))
  clone.querySelectorAll('.form-field input,.form-field select').forEach((node, i) => {
    const live = liveFields[i] as HTMLInputElement | undefined, copy = node as HTMLInputElement
    if (!live) return
    if (live.type === 'checkbox') { if (live.checked) copy.setAttribute('checked', ''); else copy.removeAttribute('checked') }
    else copy.setAttribute('value', live.value)
    copy.removeAttribute('disabled'); copy.removeAttribute('readonly')
  })
  clone.querySelectorAll('.auto-gap,.box-handle,.box-resize,.anchor-handle').forEach(n => n.remove())
  clone.querySelectorAll('[data-orig-src]').forEach(n => n.removeAttribute('data-orig-src'))
  clone.querySelectorAll('.sel-anchor,.sel-multi,.editing-anchor').forEach(n => { n.classList.remove('sel-anchor', 'sel-multi', 'editing-anchor'); n.removeAttribute('contenteditable') })
  unwrapMarks(clone) // tô vàng khi tìm chỉ để xem, không lưu/xuất
  clone.querySelectorAll('.sel-img,.comment-mark.active').forEach(n => n.classList.remove('sel-img', 'active'))
  mergeCont(clone)
  return clone.innerHTML
}
let caretEmptyBlock: HTMLElement | null = null
function caretOffset(): { start: number; end: number } | null {
  const el = editor(), sel = window.getSelection()
  if (!el || !sel?.rangeCount || !el.contains(sel.anchorNode)) return null
  const toOffset = (node: Node, off: number) => {
    const r = document.createRange(); r.setStart(el, 0); r.setEnd(node, off)
    return r.toString().length
  }
  const hostBlock = (sel.anchorNode!.nodeType === Node.ELEMENT_NODE ? sel.anchorNode as HTMLElement : sel.anchorNode!.parentElement)?.closest('p,h1,h2,h3,h4,li,blockquote,div') as HTMLElement | null
  caretEmptyBlock = hostBlock && hostBlock.parentElement === el && !(hostBlock.innerText || '').trim() && !hostBlock.querySelector('img,table') ? hostBlock : null
  const a = toOffset(sel.anchorNode!, sel.anchorOffset)
  const b = sel.focusNode && el.contains(sel.focusNode) ? toOffset(sel.focusNode, sel.focusOffset) : a
  return { start: Math.min(a, b), end: Math.max(a, b) }
}
function restoreCaret(pos: { start: number; end: number } | null, force = false) {
  const el = editor(); if (!el || !pos) return
  // Sau khi chọn cỡ/font ở ribbon, tiêu điểm có thể nằm ở ô select chứ
  // không ở editor: vùng chọn không thu gọn vẫn phải khôi phục, nếu không
  // phân trang gộp/cắt khối sẽ làm mất vùng chọn. Con trỏ thu gọn thì chỉ
  // khôi phục khi đang gõ trong editor, tránh cướp tiêu điểm ô nhập khác.
  if (document.activeElement !== el && !force && pos.end <= pos.start) return
  if (force || pos.end > pos.start) { try { el.focus({ preventScroll: true }) } catch { el.focus() } }
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  let acc = 0, startNode: Text | null = null, startOff = 0, endNode: Text | null = null, endOff = 0, last: Text | null = null
  while (walker.nextNode()) {
    const n = walker.currentNode as Text
    if (n.parentElement?.closest('.auto-gap')) continue
    last = n
    if (!startNode && acc + n.data.length >= pos.start) { startNode = n; startOff = pos.start - acc }
    if (!endNode && acc + n.data.length >= pos.end) { endNode = n; endOff = pos.end - acc }
    acc += n.data.length
  }
  const sel = window.getSelection(); if (!sel) return
  const r = document.createRange()
  // Con trỏ trong đoạn trống (trang mới sau ngắt trang) không có text node:
  // offset chữ map về cuối đoạn trang trước — giữ đúng đoạn trống đó.
  if (caretEmptyBlock?.isConnected && pos.end <= pos.start) { r.setStart(caretEmptyBlock, 0); r.collapse(true); sel.removeAllRanges(); sel.addRange(r); return }
  if (startNode) r.setStart(startNode, Math.min(startOff, startNode.data.length))
  else if (last) r.setStart(last, last.data.length)
  else r.setStart(el, 0)
  if (endNode) r.setEnd(endNode, Math.min(endOff, endNode.data.length))
  else r.collapse(true)
  sel.removeAllRanges(); sel.addRange(r)
}
function insertBreaksBeforeQuocHieu() {
  // Văn bản cũ: mẫu hành chính (quốc hiệu) dính giữa trang -> tách sang trang mới
  const el = editor(); if (!el) return
  Array.from(el.children).forEach(child => {
    if (!(child as HTMLElement).innerText?.includes('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM')) return
    let prev = child.previousElementSibling as HTMLElement | null
    while (prev && !prev.innerText.trim() && !prev.querySelector('img,table')) prev = prev.previousElementSibling as HTMLElement | null
    const idx = Array.from(el.children).indexOf(child)
    if (prev && !prev.classList.contains('page-break') && !(idx <= 2 && (prev.innerText || '').trim().length < 200)) {
      const brk = document.createElement('div'); brk.className = 'page-break'
      child.before(brk)
    }
  })
}
function normalizePageBreaks(el: HTMLElement) {
  // .page-break bị lồng trong đoạn (span từ DOCX, div do execCommand cũ chèn)
  // -> tách đoạn, đưa ngắt trang thành khối cấp cao nhất để phân trang thấy được
  let guard = 0
  while (guard++ < 200) {
    const span = Array.from(el.querySelectorAll('.page-break')).find(n => n.parentElement !== el)
    if (!span) break
    let top: HTMLElement = span as HTMLElement
    while (top.parentElement && top.parentElement !== el) top = top.parentElement
    const before = document.createRange(); before.setStart(top, 0); before.setEndBefore(span)
    const after = document.createRange(); after.setStartAfter(span); after.setEnd(top, top.childNodes.length)
    const mk = (frag: DocumentFragment) => { const c = top.cloneNode(false) as HTMLElement; c.appendChild(frag); return c }
    const bEl = mk(before.cloneContents()), aEl = mk(after.cloneContents())
    const brk = document.createElement('div'); brk.className = 'page-break'
    const nodes: Node[] = []
    if (bEl.innerText.trim() || bEl.querySelector('img,table')) nodes.push(bEl)
    nodes.push(brk)
    if (aEl.innerText.trim() || aEl.querySelector('img,table')) nodes.push(aEl)
    top.replaceWith(...nodes)
  }
}
function splitBlock(block: HTMLElement, pageBottom: number): HTMLElement | null {
  // Cắt khối chữ tại dòng cuối còn nằm trong trang; trả về phần tiếp nối
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT)
  const texts: Text[] = []
  while (walker.nextNode()) texts.push(walker.currentNode as Text)
  const total = texts.reduce((n, t) => n + t.data.length, 0)
  if (total < 2) return null
  const rangeAt = (idx: number) => {
    let acc = 0
    for (const t of texts) {
      if (acc + t.data.length >= idx) { const r = document.createRange(); r.setStart(t, idx - acc); r.setEnd(t, idx - acc); return r }
      acc += t.data.length
    }
    return null
  }
  const fits = (idx: number) => {
    const r = rangeAt(idx); if (!r) return false
    const rects = r.getClientRects()
    const rect = rects.length ? rects[0] : r.getBoundingClientRect()
    const elTop = editor()!.getBoundingClientRect().top
    return (rect.bottom - elTop) / (zoom.value || 1) <= pageBottom + 2
  }
  let lo = 0, hi = total
  while (lo < hi) { const mid = Math.ceil((lo + hi) / 2); if (fits(mid)) lo = mid; else hi = mid - 1 }
  if (lo <= 0 || lo >= total) return null
  // Lùi về khoảng trắng gần nhất để không cắt giữa từ (nếu có)
  const full = texts.map(t => t.data).join('')
  const sp = full.lastIndexOf(' ', lo)
  const cut = sp > lo - 40 && sp > 0 ? sp + 1 : lo
  const startRange = rangeAt(cut); if (!startRange) return null
  const tail = document.createRange()
  tail.setStart(startRange.startContainer, startRange.startOffset)
  tail.setEnd(block, block.childNodes.length)
  const cont = block.cloneNode(false) as HTMLElement
  cont.dataset.cont = '1'
  cont.appendChild(tail.extractContents())
  if (!cont.innerText.trim()) return null
  return cont
}
let paginating = false
let keepCaretVisibleUntil = 0
let keepCaretBlock: HTMLElement | null = null
function paginate() {
  const el = editor()
  if (!el || paginating || composing.value) return
  paginating = true
  try {
    const caret = caretOffset()
    const scrollTopBefore = scrollRef.value?.scrollTop || 0
    const caretRectBefore = (() => { const sel = window.getSelection(); return sel?.rangeCount && el.contains(sel.anchorNode) ? sel.getRangeAt(0).getBoundingClientRect().top : null })()
    normalizePageBreaks(el)
    // Ngắt trang thừa ở đầu/cuối (không nội dung trước/sau) không tạo tờ:
    // giữ nó làm thumbnail lệch một trang so với nội dung chính.
    while (el.firstElementChild?.classList.contains('page-break')) el.firstElementChild.remove()
    while (el.lastElementChild?.classList.contains('page-break')) el.lastElementChild.remove()
    // Chữ trực tiếp dưới editor (gõ/dán/import) bọc vào <p> để phân trang/đếm đoạn thấy
    Array.from(el.childNodes).forEach(n => {
      if (n.nodeType === Node.TEXT_NODE && n.textContent?.trim()) {
        const p = document.createElement('p'); n.before(p); p.appendChild(n)
      }
    })
    if (columns.value > 1) { paginateColumns(el, caret); return }
    // Gộp phần tiếp nối + bỏ đệm cũ để đo lại từ đầu
    el.querySelectorAll('.auto-gap').forEach(n => n.remove())
    mergeCont(el)
    if (!el.children.length) el.innerHTML = '<p></p>'
    const top = margins.value.top * MM, bottom = margins.value.bottom * MM
    const contentH = pageHpx.value - top - bottom - (footnotes.value.length ? 72 : 0)
    let pageStart = top // tọa độ offsetTop nơi nội dung trang hiện tại bắt đầu
    let pages = 1
    const gapToNextPage = (fromY: number) => {
      const g = document.createElement('div')
      g.className = 'auto-gap'; g.contentEditable = 'false'; g.setAttribute('aria-hidden', 'true')
      g.style.height = Math.max(0, pageStart + contentH - fromY) + bottom + PAGE_GAP + top + 'px'
      pageStart += contentH + bottom + PAGE_GAP + top
      pages++
      return g
    }
    // Sau khi chèn đệm, mốc trang lấy theo vị trí thật của khối kế tiếp
    // (margin collapse/bảng float làm lệch công thức, trôi mốc nửa trang).
    const syncPageStart = (node: HTMLElement | null) => { if (node?.isConnected) pageStart = node.offsetTop }
    let child = el.firstElementChild as HTMLElement | null
    let guard = 0
    while (child && guard++ < 3000) {
      const next = child.nextElementSibling as HTMLElement | null
      if (child.classList.contains('page-break')) {
        const y = child.offsetTop + child.offsetHeight
        // Ngắt trang luôn tạo tờ riêng kể cả nội dung trước ngắn/vừa trang;
        // chỉ bỏ qua khi trước nó chưa có nội dung/ngắt trang nào (đầu văn bản,
        // tránh tờ trắng thừa) — các ngắt trang liên tiếp vẫn tạo trang trắng.
        let hasBefore = false
        for (let p = child.previousElementSibling as HTMLElement | null; p; p = p.previousElementSibling as HTMLElement | null) {
          if (p.classList.contains('page-break') || p.classList.contains('auto-gap') || p.dataset?.blankPage || p.classList.contains('float-box') || p.innerText?.trim() || p.querySelector('img,table')) { hasBefore = true; break }
        }
        // Chỉ khối rỗng đứng trước ngắt trang thì không tạo tờ trắng thừa,
        // dù các khối rỗng đó có chiều cao đẩy y xuống dưới đầu trang.
        if (hasBefore) { child.after(gapToNextPage(y)); syncPageStart(next) }
        child = next; continue
      }
      if (child.classList.contains('float-box')) { child = next; continue }
      const y = child.offsetTop, h = child.offsetHeight
      const pageBottom = pageStart + contentH
      if (y + h > pageBottom + 1) {
        const splittable = /^(P|H1|H2|H3|H4|BLOCKQUOTE|LI|DIV|UL|OL)$/.test(child.tagName) && !child.querySelector('table,img') && !child.classList.contains('toc') && !child.classList.contains('float-box')
        const cont = splittable && pageBottom - y > 30 ? splitBlock(child, pageBottom) : null
        if (cont) {
          child.after(gapToNextPage(child.offsetTop + child.offsetHeight), cont)
          syncPageStart(cont)
          child = cont; continue
        }
        // Bảng không vừa phần trang còn lại: cắt theo hàng, phần đầu ở lại
        // trang này (không dồn cả bảng sang trang sau để nửa trang trống).
        if (child.tagName === 'TABLE' && pageBottom - y > 30) {
          const rows = Array.from(child.querySelectorAll(':scope > tbody > tr, :scope > tr')) as HTMLElement[]
          const elTopPx = el.getBoundingClientRect().top
          let fit = 0
          for (const r of rows) { const rb = (r.getBoundingClientRect().bottom - elTopPx) / (zoom.value || 1); if (rb <= pageBottom + 1) fit++; else break }
          if (fit >= Math.min(2, rows.length) && fit < rows.length) {
            const contT = child.cloneNode(false) as HTMLElement
            contT.dataset.cont = '1'
            const cg = child.querySelector(':scope > colgroup'); if (cg) contT.appendChild(cg.cloneNode(true))
            const tb = document.createElement('tbody'); contT.appendChild(tb)
            rows.slice(fit).forEach(r => tb.appendChild(r))
            child.after(gapToNextPage(child.offsetTop + child.offsetHeight), contT)
            syncPageStart(contT)
            child = contT; continue
          }
        }
        if (y <= pageStart + 2) {
          // Khối không cắt được mà cao hơn cả trang: cho tràn, tính trang tiếp từ đáy khối
          const extra = Math.ceil((y + h - pageStart) / (contentH + bottom + PAGE_GAP + top))
          pages += extra; pageStart += extra * (contentH + bottom + PAGE_GAP + top)
          child = next; continue
        }
        child.before(gapToNextPage(y)); syncPageStart(child)
        if (child.tagName === 'TABLE' && child.offsetHeight > contentH) { continue }
        // Khối cao hơn cả 1 trang: cho tràn, các trang sau tính tiếp từ đáy khối
        if (child.offsetHeight > contentH) {
          const extra = Math.ceil((child.offsetTop + child.offsetHeight - pageStart) / (contentH + bottom + PAGE_GAP + top))
          pages += extra; pageStart += extra * (contentH + bottom + PAGE_GAP + top)
        }
      }
      child = next
    }
    while(pages>1 && el.lastElementChild && !(el.lastElementChild as HTMLElement).innerText?.trim() && !el.lastElementChild.querySelector('img,table')){
      const prev=el.lastElementChild.previousElementSibling as HTMLElement | null
      const beforeGap = prev?.classList.contains('auto-gap') ? prev.previousElementSibling as HTMLElement | null : null
      // Đoạn trống ngay sau ngắt trang là chỗ gõ của trang mới: giữ nguyên,
      // xóa nó làm con trỏ rơi về cuối đoạn trang trước.
      if(prev?.classList.contains('page-break') || beforeGap?.classList.contains('page-break')) break
      if(caretEmptyBlock && el.lastElementChild === caretEmptyBlock) break
      el.lastElementChild.remove(); if(prev?.classList.contains('auto-gap')){prev.remove(); pages--} else break }
    refreshThumb()
    pageCount.value = Math.max(1, pages, thumbPages.value.length)
    while (thumbPages.value.length < pageCount.value) thumbPages.value.push('')
    if (activePage.value > pageCount.value) activePage.value = pageCount.value
    restoreCaret(caret)
    refreshFootnotes()
    updateStats()
    // Giữ nguyên vị trí nhìn: bù độ dịch của con trỏ sau khi đệm trang thay đổi
    repaintSheet()
    if (scrollRef.value && Date.now() < keepCaretVisibleUntil && keepCaretBlock?.isConnected) {
      const sc = scrollRef.value, scr = sc.getBoundingClientRect(), ar = keepCaretBlock.getBoundingClientRect()
      if (ar.top < scr.top + 60 || ar.top > scr.bottom - 120) sc.scrollTop += (ar.top - scr.top) - 110
    } else if (scrollRef.value && caretRectBefore !== null) {
      const sel = window.getSelection()
      if (sel?.rangeCount && el.contains(sel.anchorNode)) {
        const dy = sel.getRangeAt(0).getBoundingClientRect().top - caretRectBefore
        if (Math.abs(dy) > 1 && Math.abs(dy) < scrollRef.value.clientHeight) scrollRef.value.scrollTop = scrollTopBefore + dy
        else if (Math.abs(dy) >= scrollRef.value.clientHeight) scrollRef.value.scrollTop = scrollTopBefore
      } else scrollRef.value.scrollTop = scrollTopBefore
    } else if (scrollRef.value) scrollRef.value.scrollTop = scrollTopBefore
  } finally { paginating = false }
}
function onScroll() {
  const sc = scrollRef.value
  if (!sc) return
  const pagePx = (pageHpx.value + PAGE_GAP) * zoom.value
  activePage.value = Math.min(pageCount.value, Math.max(1, Math.floor((sc.scrollTop + sc.clientHeight / 3) / pagePx) + 1))
}
function goPage(n: number) {
  activePage.value = n
  scrollRef.value?.scrollTo({ top: Math.max(0, (n - 1) * (pageHpx.value + PAGE_GAP) * zoom.value - 40), behavior: 'smooth' })
}
async function openTextFile(ev: Event) {
  const file = (ev.target as HTMLInputElement).files?.[0]
  ;(ev.target as HTMLInputElement).value = ''
  if (!file) return
  backupCurrent()
  prepareTabForOpen(file.name)
  if (/\.docx$/i.test(file.name)) { await importDocx(file); return }
  file.text().then(text => {
    const el = editor()
    if (!el) return
    el.innerHTML = /\.html?$/i.test(file.name) ? sanitizeImportedHtml(text) : textToHtml(text)
    docTitle.value = file.name.replace(/\.[^.]+$/, '')
    decorateBoxes(); onInput(); nextTick(() => { insertBreaksBeforeQuocHieu(); paginate(); refreshFootnotes() })
    flash('Đã mở file ' + file.name + '.')
  }).catch(() => flash('Không đọc được file này.'))
}

// --- Mở DOCX thật: tự đọc OOXML bằng JSZip ---
const escHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
async function importDocx(file: File) {
  const el = editor(); if (!el) return
  docxBusy.value = true
  try {
    const { default: JSZip } = await import('jszip')
    origDocxBuf = await file.arrayBuffer(); origDocxName = file.name
    const zip = await JSZip.loadAsync(origDocxBuf)
    const docFile = zip.file('word/document.xml')
    if (!docFile) throw new Error('không thấy word/document.xml — file không phải DOCX chuẩn')
    const xml = new DOMParser().parseFromString(await docFile.async('string'), 'application/xml')
    if (xml.querySelector('parsererror')) throw new Error('XML trong DOCX bị lỗi')
    // Quan hệ: ảnh + hyperlink
    const rels = new Map<string, string>()
    const relFile = zip.file('word/_rels/document.xml.rels')
    if (relFile) {
      const relXml = new DOMParser().parseFromString(await relFile.async('string'), 'application/xml')
      relXml.getElementsByTagName('Relationship').length
      Array.from(relXml.getElementsByTagName('*')).filter(n => n.localName === 'Relationship').forEach(n => {
        const id = n.getAttribute('Id'), target = n.getAttribute('Target')
        if (id && target) rels.set(id, target)
      })
    }
    const mediaCache = new Map<string, string>()
    async function imageDataUrl(embed: string): Promise<string> {
      if (mediaCache.has(embed)) return mediaCache.get(embed)!
      let target = rels.get(embed) || ''
      if (!target) return ''
      target = target.replace(/^\//, '')
      const path = target.startsWith('word/') ? target : 'word/' + target.replace(/^\.\//, '')
      const mf = zip.file(path) || zip.file(decodeURIComponent(path))
      if (!mf) return ''
      const ext = (path.split('.').pop() || 'png').toLowerCase()
      const mime = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : ext === 'gif' ? 'image/gif' : ext === 'bmp' ? 'image/bmp' : ext === 'webp' ? 'image/webp' : 'image/png'
      const buf = await mf.async('arraybuffer')
      let bin = ''; const bytes = new Uint8Array(buf)
      for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
      const url = `data:${mime};base64,${btoa(bin)}`
      mediaCache.set(embed, url); return url
    }
    const styleFonts = new Map<string, { font: string; size: number }>()
    const attr = (n: Element, name: string) => n.getAttribute('w:' + name) || n.getAttribute(name) || ''
    const child = (n: Element, name: string) => Array.from(n.children).find(c => c.localName === name)
    const descendants = (n: Element, name: string) => Array.from(n.getElementsByTagName('*')).filter(c => c.localName === name)
    async function runHtml(r: Element): Promise<string> {
      const rPr = child(r, 'rPr')
      const has = (name: string) => !!rPr && !!child(rPr, name) && attr(child(rPr, name)!, 'val') !== 'false' && attr(child(rPr, name)!, 'val') !== '0'
      let inner = ''
      for (const node of Array.from(r.children)) {
        if (node.localName === 't' || node.localName === 'instrText') inner += escHtml(node.textContent || '')
        else if (node.localName === 'tab') inner += '&emsp;'
        else if (node.localName === 'br') inner += attr(node, 'type') === 'page' ? '<span class="page-break"></span>' : '<br/>'
        else if (node.localName === 'drawing' || node.localName === 'pict' || node.localName === 'AlternateContent') {
          // Textbox/hình neo thường nằm trong mc:AlternateContent>mc:Choice>w:drawing;
          // bỏ qua mc:Fallback để không nhân đôi.
          const drawNode = node.localName === 'AlternateContent' ? (descendants(node, 'drawing')[0] || node) : node
          const blip = descendants(drawNode, 'blip')[0]
          const embed = blip?.getAttribute('r:embed') || blip?.getAttribute('embed') || ''
          const extent = descendants(drawNode, 'extent')[0]
          const cx = Number(extent?.getAttribute('cx') || 0), cy = Number(extent?.getAttribute('cy') || 0)
          const src = embed ? await imageDataUrl(embed) : ''
          const anchor=descendants(drawNode,'anchor')[0]
          if (anchor) {
            const posH=descendants(anchor,'positionH')[0], posV=descendants(anchor,'positionV')[0]
            const off=(n:any)=>Number(descendants(n,'posOffset')[0]?.textContent||0)
            const emuX=off(posH), emuY=off(posV)
            const x=emuX*96/914400, y=emuY*96/914400
            const relH=posH?.getAttribute('relativeFrom')||'column', relV=posV?.getAttribute('relativeFrom')||'paragraph'
            const behind=anchor.getAttribute('behindDoc')==='1'
            const base=`position:absolute;left:${x}px;top:${y}px;width:${cx*96/914400}px;height:${cy*96/914400}px;max-width:none;z-index:${behind?-1:2}`
            const data=`class="docx-anchor" data-rel-h="${relH}" data-rel-v="${relV}" data-emu-x="${emuX}" data-emu-y="${emuY}" data-emu-cx="${cx}" data-emu-cy="${cy}"`
            const txbx=descendants(anchor,'txbxContent')[0]
            if (txbx) {
              let box=''
              for (const tp of Array.from(txbx.children).filter(c=>c.localName==='p')) {
                // Đoạn trong hộp chữ -> span block: <p>/<div> lồng trong <p> neo sẽ bị
                // trình duyệt tự đóng đoạn neo và đẩy hộp lên đầu trang (lỗi chứng chỉ).
                const ph = await paraHtml(tp)
                box += ph.replace(/^<(p|h1|h2|h3)(\s[^>]*)?>/, (_m, _t, attrs) => `<span class="txbx-line" style="display:block;${(attrs || '').match(/style="([^"]*)"/)?.[1] || ''}">`).replace(/<\/(p|h1|h2|h3)>$/, '</span>')
              }
              inner += `<span ${data} style="${base};display:block;overflow:hidden">${box}</span>`
            } else if (src) inner += `<img src="${src}" alt="Ảnh neo DOCX" ${data} style="${base}"/>`
            else {
              // Hình khối neo (V6: 49 shape nền sau chữ) không có ảnh/textbox:
              // giữ thành khung màu đúng cỡ/vị trí, không bỏ mất khi mở/xuất.
              const fill = descendants(anchor, 'solidFill')[0]
              const srgb = fill ? descendants(fill, 'srgbClr')[0]?.getAttribute('val') : ''
              const scheme = fill ? descendants(fill, 'schemeClr')[0]?.getAttribute('val') : ''
              const bg = srgb ? '#' + srgb : scheme === 'accent2' ? '#dbeafe' : scheme === 'accent1' ? '#e0e7ff' : '#eef2ff'
              const prst = descendants(anchor, 'prstGeom')[0]?.getAttribute('prst') || ''
              inner += `<span ${data} data-shape="1" style="${base};display:block;background:${bg};${prst === 'roundRect' ? 'border-radius:12px;' : ''}pointer-events:none"></span>`
            }
          } else if (src) inner += `<img src="${src}" alt="Ảnh trong DOCX" style="max-width:100%${cx ? `;width:${cx * 96 / 914400}px` : ''}${cy ? `;height:${cy * 96 / 914400}px` : ''}"/>`
        }
      }
      if (!inner) return ''
      const styles: string[] = []
      const color = rPr && child(rPr, 'color') ? attr(child(rPr, 'color')!, 'val') : ''
      if (color && color !== 'auto') styles.push('color:#' + color)
      const sz = rPr && child(rPr, 'sz') ? Number(attr(child(rPr, 'sz')!, 'val')) : 0
      if (sz) styles.push('font-size:' + sz / 2 + 'pt')
      const fonts = rPr ? child(rPr, 'rFonts') : undefined
      const fname = fonts ? (attr(fonts, 'ascii') || attr(fonts, 'hAnsi')) : ''
      if (fname) styles.push(`font-family:'${fname}'`)
      const hl = rPr && child(rPr, 'highlight') ? attr(child(rPr, 'highlight')!, 'val') : ''
      if (hl && hl !== 'none') styles.push('background:' + hl)
      if (styles.length) inner = `<span style="${styles.join(';')}">${inner}</span>`
      if (has('b')) inner = `<b>${inner}</b>`
      if (has('i')) inner = `<i>${inner}</i>`
      if (has('u')) inner = `<u>${inner}</u>`
      if (has('strike')) inner = `<s>${inner}</s>`
      const va = rPr && child(rPr, 'vertAlign') ? attr(child(rPr, 'vertAlign')!, 'val') : ''
      if (va === 'subscript') inner = `<sub>${inner}</sub>`
      if (va === 'superscript') inner = `<sup>${inner}</sup>`
      return inner
    }
    async function paraHtml(p: Element): Promise<string> {
      const pPr = child(p, 'pPr')
      const styleId = pPr && child(pPr, 'pStyle') ? attr(child(pPr, 'pStyle')!, 'val') : ''
      const jc = pPr && child(pPr, 'jc') ? attr(child(pPr, 'jc')!, 'val') : ''
      const align = jc === 'center' ? 'center' : jc === 'right' || jc === 'end' ? 'right' : jc === 'both' || jc === 'justify' ? 'justify' : ''
      const isList = !!(pPr && child(pPr, 'numPr'))
      let inner = ''
      for (const node of Array.from(p.children)) {
        if (node.localName === 'r') inner += await runHtml(node)
        else if (node.localName === 'hyperlink') {
          const rid = node.getAttribute('r:id') || node.getAttribute('id') || ''
          const href = rels.get(rid) || ''
          let txt = ''
          for (const r of Array.from(node.children).filter(c => c.localName === 'r')) txt += await runHtml(r)
          inner += href ? `<a href="${escHtml(href)}" target="_blank" rel="noopener">${txt || escHtml(href)}</a>` : txt
        } else if (node.localName === 'bookmarkStart' || node.localName === 'bookmarkEnd' || node.localName === 'pPr') { /* bỏ qua */ }
      }
      const tag = /heading1|title/i.test(styleId) ? 'h1' : /heading2/i.test(styleId) ? 'h2' : /heading3/i.test(styleId) ? 'h3' : 'p'
      const prefix = isList ? '• ' : ''
      const pStyles:string[]=[]; if(align)pStyles.push('text-align:'+align)
      const sf = styleId ? styleFonts.get(styleId.toLowerCase()) : undefined
      if (sf?.font) pStyles.push(`font-family:'${sf.font}'`)
      if (sf?.size) pStyles.push('font-size:' + sf.size + 'pt')
      const sp=pPr?child(pPr,'spacing'):undefined
      if(sp){const b=Number(attr(sp,'before')||0),a=Number(attr(sp,'after')||0),ln=Number(attr(sp,'line')||0),rule=attr(sp,'lineRule'); pStyles.push('margin-top:'+(b/20)+'pt'); pStyles.push('margin-bottom:'+(a/20)+'pt'); if(ln)pStyles.push('line-height:'+((rule==='exact'||rule==='atLeast')?(ln/20)+'pt':(ln/240)))}
      else pStyles.push('margin-top:0pt','margin-bottom:0pt')
      const ind=pPr?child(pPr,'ind'):undefined
      if(ind){const l=Number(attr(ind,'left')||0),r=Number(attr(ind,'right')||0),f=Number(attr(ind,'firstLine')||0); if(l)pStyles.push('margin-left:'+(l/20)+'pt'); if(r)pStyles.push('margin-right:'+(r/20)+'pt'); if(f)pStyles.push('text-indent:'+(f/20)+'pt')}
      return `<${tag}${pStyles.length?` style="${pStyles.join(';')}"`:''}>${prefix}${inner || '&nbsp;'}</${tag}>`
    }
    async function tableHtml(tbl: Element): Promise<string> {
      // Giữ độ rộng cột gốc: tblGrid/gridCol (dxa) làm tỉ lệ cột, tblW/tblInd
      // quyết bề rộng + thụt trái, gridSpan/vMerge gộp ô thẳng cột,
      // tblBorders/tcBorders quyết viền (bảng ký tên không viền).
      const tblPr = child(tbl, 'tblPr')
      const grid = descendants(tbl, 'gridCol').filter(g => g.parentElement?.parentElement === tbl).map(g => Number(attr(g, 'w')) || 0)
      const rowsEls = Array.from(tbl.children).filter(c => c.localName === 'tr')
      const borderVal = (pr: Element | undefined, name: string) => {
        const b = pr ? child(pr, name) : undefined
        return b ? attr(b, 'val') : ''
      }
      const tblBorders = tblPr ? child(tblPr, 'tblBorders') : undefined
      const tblStyleId = tblPr && child(tblPr, 'tblStyle') ? attr(child(tblPr, 'tblStyle')!, 'val') : ''
      const noBorder = (!tblBorders && !/tablegrid/i.test(tblStyleId)) || (!!tblBorders && ['top','left','bottom','right','insideH','insideV'].every(n => ['none','nil',''].includes(borderVal(tblBorders, n))))
      const cellMar = tblPr ? child(tblPr, 'tblCellMar') : undefined
      const marL = cellMar && child(cellMar, 'left') ? Number(attr(child(cellMar, 'left')!, 'w')) : 108
      const marR = cellMar && child(cellMar, 'right') ? Number(attr(child(cellMar, 'right')!, 'w')) : 108
      // rowspan từ vMerge restart + các ô continue phía dưới cùng cột lưới
      const spanAt = new Map<string, number>()
      const gridPos: number[][] = []
      rowsEls.forEach((tr, ri) => {
        let col = 0; gridPos[ri] = []
        Array.from(tr.children).filter(c => c.localName === 'tc').forEach((tc, ci) => {
          const tcPr = child(tc, 'tcPr')
          const gs = tcPr && child(tcPr, 'gridSpan') ? Number(attr(child(tcPr, 'gridSpan')!, 'val')) || 1 : 1
          gridPos[ri][ci] = col; col += gs
        })
      })
      rowsEls.forEach((tr, ri) => {
        Array.from(tr.children).filter(c => c.localName === 'tc').forEach((tc, ci) => {
          const tcPr = child(tc, 'tcPr')
          const vm = tcPr ? child(tcPr, 'vMerge') : undefined
          if (vm && attr(vm, 'val') === 'restart') {
            let span = 1
            for (let r2 = ri + 1; r2 < rowsEls.length; r2++) {
              const cells2 = Array.from(rowsEls[r2].children).filter(c => c.localName === 'tc')
              const j = gridPos[r2].indexOf(gridPos[ri][ci])
              const tc2Pr = j >= 0 ? child(cells2[j], 'tcPr') : undefined
              const vm2 = tc2Pr ? child(tc2Pr, 'vMerge') : undefined
              if (vm2 && attr(vm2, 'val') !== 'restart') span++; else break
            }
            if (span > 1) spanAt.set(ri + ':' + ci, span)
          }
        })
      })
      const anyBorder = !noBorder || rowsEls.some(tr => Array.from(tr.children).filter(c => c.localName === 'tc').some(tc => {
        const b = child(tc, 'tcPr') ? child(child(tc, 'tcPr')!, 'tcBorders') : undefined
        return !!b && ['top','left','bottom','right'].some(n => !['none','nil',''].includes(borderVal(b, n)))
      }))
      let rows = ''
      for (let ri = 0; ri < rowsEls.length; ri++) {
        let cells = ''
        const tcs = Array.from(rowsEls[ri].children).filter(c => c.localName === 'tc')
        for (let ci = 0; ci < tcs.length; ci++) {
          const tc = tcs[ci], tcPr = child(tc, 'tcPr')
          const vm = tcPr ? child(tcPr, 'vMerge') : undefined
          if (vm && attr(vm, 'val') !== 'restart') continue // ô gộp dọc phía dưới
          const gs = tcPr && child(tcPr, 'gridSpan') ? Number(attr(child(tcPr, 'gridSpan')!, 'val')) || 1 : 1
          const rs = spanAt.get(ri + ':' + ci) || 1
          let cell = ''
          for (const node of Array.from(tc.children)) {
            if (node.localName === 'p') cell += await paraHtml(node)
            else if (node.localName === 'tbl') cell += await tableHtml(node)
          }
          const st: string[] = [`padding:1.5pt ${Math.max(1, marR / 20)}pt 1.5pt ${Math.max(1, marL / 20)}pt`]
          const shd = tcPr ? child(tcPr, 'shd') : undefined
          const fill = shd ? attr(shd, 'fill') : ''
          if (fill && fill !== 'auto' && fill.toUpperCase() !== 'FFFFFF') st.push('background:#' + fill)
          const va = tcPr && child(tcPr, 'vAlign') ? attr(child(tcPr, 'vAlign')!, 'val') : ''
          if (va) st.push('vertical-align:' + (va === 'center' ? 'middle' : va))
          const tcBorders = tcPr ? child(tcPr, 'tcBorders') : undefined
          // Viền từng ô thắng viền bảng: Bảng II tờ khai tblBorders rỗng nhưng
          // tcBorders từng ô là single — tắt viền cả bảng làm mất hết viền.
          const cellBorder = (n: string) => tcBorders && child(tcBorders, n) ? borderVal(tcBorders, n) : borderVal(tblBorders, n === 'top' || n === 'bottom' ? 'insideH' : 'insideV')
          // Bảng dữ liệu có viền ở bất kỳ ô nào thì vẽ đủ lưới đậm rõ như
          // bản gốc (single/auto = đen); viền nhạt #94a3b8 bị coi như không viền.
          if (anyBorder) st.push('border:1px solid #475569')
          else st.push('border:none')
          cells += `<td${gs > 1 ? ` colspan="${gs}"` : ''}${rs > 1 ? ` rowspan="${rs}"` : ''} style="${st.join(';')}">${cell || '&nbsp;'}</td>`
        }
        rows += `<tr>${cells}</tr>`
      }
      const gridSum = grid.reduce((a, b) => a + b, 0)
      const colgroup = gridSum ? `<colgroup>${grid.map(g => `<col style="width:${(g / gridSum * 100).toFixed(2)}%"/>`).join('')}</colgroup>` : ''
      const tblW = tblPr ? child(tblPr, 'tblW') : undefined
      const tblInd = tblPr ? child(tblPr, 'tblInd') : undefined
      const indMm = tblInd && attr(tblInd, 'type') !== 'pct' ? Math.max(0, Number(attr(tblInd, 'w')) || 0) / 56.7 : 0
      let widthCss = 'width:100%'
      if (tblW && attr(tblW, 'type') === 'pct' && Number(attr(tblW, 'w'))) widthCss = `width:${Math.min(100, Number(attr(tblW, 'w')) / 50)}%`
      else if (tblW && attr(tblW, 'type') === 'dxa' && Number(attr(tblW, 'w'))) widthCss = `width:${Math.min(100, Number(attr(tblW, 'w')) / 56.7 / Math.max(1, contentWmm) * 100)}%`
      else if (gridSum) widthCss = `width:${Math.min(100, gridSum / 56.7 / Math.max(1, contentWmm) * 100)}%`
      const indCap = Math.min(indMm, Math.max(0, contentWmm - 30))
      if (indCap > 0) { const wPct = Math.min(parseFloat(widthCss.slice(6)) || 100, Math.max(10, (contentWmm - indCap) / Math.max(1, contentWmm) * 100)); widthCss = `width:${wPct}%` }
      const indCss = indCap > 0 ? `;margin-left:${indCap}mm` : ''
      const tblp = tblPr ? child(tblPr, 'tblpPr') : undefined
      const floatCss = tblp ? ';float:right;margin-left:4mm' : ''
      return `<table class="doc-table" style="${widthCss};table-layout:fixed${indCss}${floatCss}">${colgroup}<tbody>${rows}</tbody></table>${tblp ? '' : '<p></p>'}`
    }
    docxMargins.value = null; baseFontPt.value = 11; fontPt.value = 11; lineHeight.value = 1.15; fontName.value = 'Times New Roman'
    // Khổ giấy/hướng/lề đọc trước (sectPr cuối body) để bảng tính bề rộng đúng
    let contentWmm = 170
    const bodyEl0 = descendants(xml.documentElement, 'body')[0]
    const sect0 = bodyEl0 ? Array.from(bodyEl0.children).filter(c => c.localName === 'sectPr').pop() : undefined
    if (sect0) {
      const pgSz0 = child(sect0, 'pgSz'), pgMar0 = child(sect0, 'pgMar')
      if (pgSz0) {
        const w0 = Number(attr(pgSz0, 'w')), h0 = Number(attr(pgSz0, 'h'))
        orientation.value = attr(pgSz0, 'orient') === 'landscape' || w0 > h0 ? 'landscape' : 'portrait'
        const shortSide0 = Math.min(w0, h0)
        paper.value = ([['A5', 8391], ['A4', 11906], ['Letter', 12240]] as const).reduce((best, c) => Math.abs(shortSide0 - c[1]) < Math.abs(shortSide0 - best[1]) ? c : best)[0]
        contentWmm = Math.max(60, w0 / 56.7 - (pgMar0 ? (Number(attr(pgMar0, 'left')) + Number(attr(pgMar0, 'right'))) / 56.7 : 36))
      }
    }
    // Style mặc định tài liệu (docDefaults) như ONLYOFFICE: font/cỡ gốc khi run không ghi riêng
    const stylesFile = zip.file('word/styles.xml')
    if (stylesFile) {
      const sXml = new DOMParser().parseFromString(await stylesFile.async('string'), 'application/xml')
      const def = descendants(sXml.documentElement, 'docDefaults')[0]
      const rPrDef = def ? descendants(def, 'rPr')[0] : undefined
      const fDef = rPrDef ? child(rPrDef, 'rFonts') : undefined
      const fnameDef = fDef ? (attr(fDef, 'ascii') || attr(fDef, 'hAnsi')) : ''
      if (fnameDef) fontName.value = fnameDef
      const szDef = rPrDef && child(rPrDef, 'sz') ? Number(attr(child(rPrDef, 'sz')!, 'val')) / 2 : 0
      if (szDef) { baseFontPt.value = szDef; fontPt.value = szDef }
      const pPrDef = def ? descendants(def, 'pPr')[0] : undefined
      const spDef = pPrDef ? child(pPrDef, 'spacing') : undefined
      if (spDef && Number(attr(spDef, 'line'))) lineHeight.value = Math.min(2, Math.max(0.8, Number(attr(spDef, 'line')) / 240))
      descendants(sXml.documentElement, 'style').forEach(st => {
        const sid = attr(st, 'styleId'); if (!sid) return
        const rPrS = child(st, 'rPr'); const fS = rPrS ? child(rPrS, 'rFonts') : undefined
        const fnS = fS ? (attr(fS, 'ascii') || attr(fS, 'hAnsi')) : ''
        const szS = rPrS && child(rPrS, 'sz') ? Number(attr(child(rPrS, 'sz')!, 'val')) / 2 : 0
        if (fnS || szS) styleFonts.set(sid.toLowerCase(), { font: fnS, size: szS })
        if (sid.toLowerCase() === 'normal') {
          if (fnS) fontName.value = fnS
          if (szS) { baseFontPt.value = szS; fontPt.value = szS }
          const pPrS = child(st, 'pPr'); const spS = pPrS ? child(pPrS, 'spacing') : undefined
          if (spS && Number(attr(spS, 'line'))) lineHeight.value = Math.min(2, Math.max(0.8, Number(attr(spS, 'line')) / 240))
        }
      })
    }
    let marginPx = { top: 66, right: 66, bottom: 60, left: 66 }
    const body = descendants(xml.documentElement, 'body')[0]
    if (!body) throw new Error('DOCX thiếu phần body')
    let html = '', imgCount = 0, tblCount = 0
    for (const node of Array.from(body.children)) {
      if (node.localName === 'p') { const h = await paraHtml(node); imgCount += (h.match(/<img/g) || []).length; html += h }
      else if (node.localName === 'tbl') { tblCount++; const h = await tableHtml(node); imgCount += (h.match(/<img/g) || []).length; html += h }
      else if (node.localName === 'sectPr') {
        const pgSz = child(node, 'pgSz')
        if (pgSz) {
          const w = Number(attr(pgSz, 'w')), h = Number(attr(pgSz, 'h'))
          orientation.value = attr(pgSz, 'orient') === 'landscape' || w > h ? 'landscape' : 'portrait'
          const shortSide = Math.min(w, h)
          paper.value = ([['A5', 8391], ['A4', 11906], ['Letter', 12240]] as const).reduce((best, c) => Math.abs(shortSide - c[1]) < Math.abs(shortSide - best[1]) ? c : best)[0]
        }
        const colsEl = child(node, 'cols'); if (colsEl && Number(attr(colsEl, 'num')) > 1) columns.value = Number(attr(colsEl, 'num'))
        const pgMar = child(node, 'pgMar')
        if (pgMar) {
          const mm = (v: string) => Math.round(Number(attr(pgMar, v) || 0) / 56.7 * 10) / 10
          const m = { top: mm('top'), right: mm('right'), bottom: mm('bottom'), left: mm('left') }
          if (m.top && m.left) docxMargins.value = m
          const px = (v: string) => Number(attr(pgMar, v) || 0) * 96 / 1440
          marginPx = { top: px('top'), right: px('right'), bottom: px('bottom'), left: px('left') }
        }
        // Đầu/cuối trang thật từ word/header*.xml, footer*.xml qua quan hệ sectPr
        for (const refName of ['headerReference', 'footerReference']) {
          const ref = child(node, refName)
          const rid = ref ? (Array.from(ref.attributes).find(a => a.localName === 'id')?.value || '') : ''
          const target = rid ? rels.get(rid) : ''
          if (!target) continue
          const hf = zip.file('word/' + target.replace(/^\//, '').replace(/^word\//, ''))
          if (!hf) continue
          const hfXml = new DOMParser().parseFromString(await hf.async('string'), 'application/xml')
          const txt = descendants(hfXml.documentElement, 't').map(n => n.textContent || '').join(' ').trim()
          if (txt) { if (refName === 'headerReference') headerText.value = txt; else footerText.value = txt }
        }
      }
    }
    footnotes.value = []; comments.value = []; fnPlacements.value = []; selectedAnchor.value = null; selectedImg.value = null; multiSel.value = []; lastTableCell = null; savedRange = null; savedOffset = null
    columns.value = 1; watermarkOn.value = false; headerText.value = ''; footerText.value = ''
    activePage.value = 1; if (scrollRef.value) scrollRef.value.scrollTop = 0
    el.innerHTML = html || '<p></p>'
    // Tọa độ neo DOCX tính theo mốc riêng (page/margin/column/paragraph):
    // posOffset thô chưa phải tọa độ trang, phải cộng mốc tương ứng.
    await nextTick() // chờ trang đổi khổ/lề xong mới đo vị trí đoạn neo
    el.querySelectorAll('.docx-anchor').forEach(n => {
      const a = n as HTMLElement
      const para = a.closest('p,h1,h2,h3,li,td') as HTMLElement | null
      // Trang giấy tính theo mm nên tọa độ neo cũng đặt theo mm (EMU/36000),
      // tránh lệch tỉ lệ mm/px làm khung chứng chỉ lệch trái.
      const offX = Number(a.dataset.emuX || 0) / 36000, offY = Number(a.dataset.emuY || 0) / 36000
      const awRaw = Number(a.dataset.emuCx || 0) / 36000
      const contentMm = Math.max(60, paperSize.value[0] - margins.value.left - margins.value.right)
      const aw = Math.min(awRaw, contentMm)
      if (aw) { a.style.width = aw + 'mm'; a.style.height = Number(a.dataset.emuCy || 0) / 36000 + 'mm' }
      const marL = marginPx.left * 25.4 / 96, marT = marginPx.top * 25.4 / 96
      if (para) {
        para.style.position = 'relative'
        const pageRect = el.getBoundingClientRect(), paraRect = para.getBoundingClientRect()
        const pxPerMm = pageRect.width / paperSize.value[0] || 1
        const paraPageX = (paraRect.left - pageRect.left) / pxPerMm
        const paraPageY = (paraRect.top - pageRect.top) / pxPerMm
        const x = a.dataset.relH === 'page' && aw > paperSize.value[0] * 0.8 ? (paperSize.value[0] - aw) / 2 - paraPageX
          : a.dataset.relH === 'page' ? offX - paraPageX
          : a.dataset.relH === 'character' ? offX
          : marL + offX - paraPageX
        const y = a.dataset.relV === 'page' ? offY - paraPageY
          : a.dataset.relV === 'margin' ? marT + offY - paraPageY
          : offY
        a.style.left = x + 'mm'; a.style.top = y + 'mm'
      } else {
        const x = a.dataset.relH === 'page' ? offX : marL + offX
        const y = a.dataset.relV === 'page' ? offY : marT + offY
        a.style.left = x + 'mm'; a.style.top = y + 'mm'
      }
    })
    docTitle.value = file.name.replace(/\.docx$/i, '')
    decorateBoxes(); onInput(); nextTick(() => { insertBreaksBeforeQuocHieu(); paginate(); refreshFootnotes(); activePage.value = 1; if (scrollRef.value) scrollRef.value.scrollTop = 0; requestAnimationFrame(() => { if (scrollRef.value) scrollRef.value.scrollTop = 0 }); save() })
    origImgCount = imgCount; origTblCount = tblCount
    flash(`Đã mở DOCX thật "${file.name}": chữ, định dạng cơ bản${tblCount ? `, ${tblCount} bảng` : ''}${imgCount ? `, ${imgCount} ảnh nhúng` : ''}. Layout phức tạp (cột, textbox, header/footer) có thể chưa giữ nguyên.`)
  } catch (err) {
    flash('Không mở được DOCX: ' + (err instanceof Error ? err.message : 'lỗi không rõ') + '. File .doc cũ hoặc DOCX có mật khẩu chưa hỗ trợ.')
  } finally { docxBusy.value = false }
}

// --- Chẩn đoán trước khi xuất PDF: không lặng lẽ giao file lỗi dấu/font/ảnh ---
function pdfSnippet(text: string, max = 90): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > max ? clean.slice(0, max - 1) + '…' : clean
}
function firstFontFamily(fontFamily: string): string {
  return (fontFamily.split(',')[0] || '').trim().replace(/^['"]|['"]$/g, '')
}
function glyphLooksMissing(char: string, family: string, weight: string, style: string): boolean {
  try {
    const canvas = document.createElement('canvas')
    canvas.width = 96; canvas.height = 96
    const ctx = canvas.getContext('2d')
    if (!ctx) return false
    const draw = (value: string) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.font = `${style} ${weight} 48px "${family.replace(/"/g, '')}"`
      ctx.textBaseline = 'middle'
      const width = ctx.measureText(value).width
      ctx.fillText(value, 8, 50)
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
      let ink = 0, hash = 0
      for (let i = 3; i < data.length; i += 4) {
        if (data[i]) { ink++; hash = (hash * 31 + i + data[i]) >>> 0 }
      }
      return { width, ink, hash }
    }
    const glyph = draw(char)
    if (!glyph.ink) return true
    const tofu = draw('\uFFFF')
    return Math.abs(glyph.width - tofu.width) < 0.01 && glyph.ink === tofu.ink && glyph.hash === tofu.hash
  } catch { return false }
}
async function diagnosePdfExport(): Promise<PdfIssue[]> {
  const el = editor()
  if (!el) return [{ level: 'error', title: 'Không đọc được văn bản', detail: 'Vùng soạn thảo chưa sẵn sàng để kiểm tra xuất PDF.' }]
  const issues: PdfIssue[] = []
  const seen = new Set<string>()
  const add = (level: PdfIssue['level'], title: string, detail: string) => {
    const key = level + '|' + title + '|' + detail
    if (!seen.has(key)) { seen.add(key); issues.push({ level, title, detail }) }
  }

  // Chờ font và ảnh ổn định trước khi đo trang; có giới hạn thời gian để không treo hộp in.
  try { await Promise.race([document.fonts.ready, new Promise(r => window.setTimeout(r, 1500))]) } catch { /* kiểm tra tiếp bằng trạng thái hiện tại */ }
  const images = Array.from(el.querySelectorAll('img')) as HTMLImageElement[]
  await Promise.all(images.map(async (img, index) => {
    const label = img.alt?.trim() || `Ảnh ${index + 1}`
    const src = img.getAttribute('src') || ''
    if (!src) { add('error', 'Ảnh thiếu nguồn', `${label} không có địa chỉ/dữ liệu ảnh nên PDF sẽ bị trống ảnh.`); return }
    try {
      if (img.decode) await Promise.race([img.decode(), new Promise((_, reject) => window.setTimeout(() => reject(new Error('timeout')), 2500))])
    } catch {
      add('error', 'Ảnh chưa tải/giải mã được', `${label} có thể bị trống khi xuất PDF. Hãy chờ ảnh hiện rõ hoặc chèn lại ảnh.`)
    }
    if (!img.complete || !img.naturalWidth || !img.naturalHeight) {
      add('error', 'Ảnh lỗi', `${label} chưa có kích thước thật (${img.naturalWidth}×${img.naturalHeight}px), khả năng cao sẽ mất trong PDF.`)
    } else if (img.clientWidth > 240 && img.naturalWidth < img.clientWidth) {
      add('warning', 'Ảnh độ phân giải thấp', `${label} gốc ${img.naturalWidth}px nhưng đang hiển thị ${Math.round(img.clientWidth)}px; in PDF có thể bị mờ.`)
    }
  }))

  paginate()
  await nextTick()

  const textNodes: { text: string; parent: HTMLElement }[] = []
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode as Text
    const parent = node.parentElement
    if (!parent || parent.closest('.auto-gap,.box-handle,.box-resize')) continue
    if (node.data.trim()) textNodes.push({ text: node.data, parent })
  }
  const extraText = [headerText.value, footerText.value, watermarkOn.value ? watermarkText.value : ''].filter(Boolean).join('\n')
  const allText = textNodes.map(n => n.text).join('\n') + (extraText ? '\n' + extraText : '')
  if (!allText.trim() && !images.length && !el.querySelector('table')) {
    add('warning', 'Văn bản trống', 'Chưa có chữ, ảnh hoặc bảng để xuất PDF.')
  }
  const replacementCount = (allText.match(/\uFFFD/g) || []).length
  if (replacementCount) add('error', 'Có ký tự lỗi �', `${replacementCount} ký tự thay thế � cho thấy dấu/chữ đã mất khi mở hoặc sao chép văn bản.`)
  const privateUse = Array.from(new Set(allText.match(/[\uE000-\uF8FF]/g) || []))
  if (privateUse.length) add('warning', 'Có ký tự font riêng', `Ký tự ${privateUse.slice(0, 12).join(' ')} thuộc vùng font riêng; máy khác/PDF có thể hiện ô vuông hoặc mất dấu.`)
  const orphanMarks = Array.from(allText.matchAll(/(^|[\s\p{P}])(\p{M}+)/gu)).slice(0, 5)
  if (orphanMarks.length) add('error', 'Dấu tiếng Việt bị tách rời', `Dấu đứng một mình gần: ${orphanMarks.map(m => pdfSnippet(allText.slice(Math.max(0, (m.index || 0) - 24), (m.index || 0) + 28), 56)).join(' | ')}`)
  const decomposed = allText.match(/[\p{L}]\p{M}+/gu) || []
  if (decomposed.length && allText.normalize('NFC') !== allText) {
    add('warning', 'Dấu đang ở dạng tổ hợp', `${decomposed.length} cụm chữ dùng dấu tổ hợp thay vì ký tự dựng sẵn; một số font/PDF có thể đặt dấu lệch.`)
  }

  // Font thực tế theo từng đoạn chữ + kiểm tra glyph của ký tự không phải ASCII.
  const styleCache = new Map<HTMLElement, CSSStyleDeclaration>()
  const fonts = new Map<string, string>()
  const glyphChecks = new Map<string, { char: string; family: string; weight: string; style: string; sample: string }>()
  let tinyTextCount = 0
  for (const { text, parent } of textNodes) {
    let style = styleCache.get(parent)
    if (!style) { style = window.getComputedStyle(parent); styleCache.set(parent, style) }
    const family = firstFontFamily(style.fontFamily)
    if (family && !fonts.has(family)) fonts.set(family, pdfSnippet(text, 48))
    if (parseFloat(style.fontSize) < 8 && !parent.closest('sup,sub,.fn-ref')) tinyTextCount++
    for (const char of Array.from(new Set(Array.from(text)))) {
      if (char.charCodeAt(0) < 128 || /\s|\p{M}/u.test(char) || !family) continue
      const key = [family, style.fontWeight, style.fontStyle, char].join('|')
      if (!glyphChecks.has(key)) glyphChecks.set(key, { char, family, weight: style.fontWeight, style: style.fontStyle, sample: pdfSnippet(text, 56) })
      if (glyphChecks.size >= 360) break
    }
  }
  const genericFonts = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace'])
  for (const [family, sample] of fonts) {
    if (genericFonts.has(family.toLowerCase())) continue
    let available = true
    try { available = document.fonts.check(`16px "${family.replace(/"/g, '')}"`) } catch { available = false }
    if (!available) add('warning', 'Font có thể không có trên máy', `Font “${family}” dùng ở “${sample}” chưa sẵn sàng; PDF có thể tự thay font và lệch dòng/trang.`)
  }
  const missingByFont = new Map<string, { chars: Set<string>; sample: string }>()
  for (const check of glyphChecks.values()) {
    if (!glyphLooksMissing(check.char, check.family, check.weight, check.style)) continue
    const item = missingByFont.get(check.family) || { chars: new Set<string>(), sample: check.sample }
    item.chars.add(check.char); missingByFont.set(check.family, item)
  }
  for (const [family, item] of missingByFont) {
    add('error', 'Font thiếu glyph/dấu', `Font “${family}” có nguy cơ thiếu glyph ${Array.from(item.chars).slice(0, 24).join(' ')} trong “${item.sample}”; PDF có thể hiện ô vuông hoặc mất dấu.`)
  }
  if (tinyTextCount) add('warning', 'Có chữ quá nhỏ', `${tinyTextCount} đoạn chữ nhỏ hơn khoảng 6pt; khi in/PDF có thể khó đọc hoặc bị cắt nét.`)

  // Tràn ngang/dọc theo đúng khổ giấy, lề và phân trang hiện tại.
  const contentLeft = margins.value.left * MM
  const contentRight = pageW.value * MM - margins.value.right * MM
  const contentW = contentRight - contentLeft
  const contentH = pageHpx.value - (margins.value.top + margins.value.bottom) * MM
  const editorRect = el.getBoundingClientRect()
  const scale = zoom.value || 1
  const relRect = (node: HTMLElement) => {
    const r = node.getBoundingClientRect()
    return {
      left: (r.left - editorRect.left) / scale,
      right: (r.right - editorRect.left) / scale,
      top: (r.top - editorRect.top) / scale,
      bottom: (r.bottom - editorRect.top) / scale,
      width: r.width / scale,
      height: r.height / scale,
    }
  }
  const overflowSeen = new Set<HTMLElement>()
  const checkOverflow = (node: HTMLElement, label: string) => {
    if (overflowSeen.has(node) || node.classList.contains('auto-gap') || node.classList.contains('page-break')) return
    const r = relRect(node)
    if (!r.width && !r.height) return
    const page = Math.max(1, Math.floor(Math.max(0, r.top) / (pageHpx.value + PAGE_GAP)) + 1)
    const pageContentBottom = (page - 1) * (pageHpx.value + PAGE_GAP) + pageHpx.value - margins.value.bottom * MM
    const sample = pdfSnippet(node.innerText || (node as HTMLImageElement).alt || label, 64)
    if (r.left < contentLeft - 3 || r.right > contentRight + 3 || node.scrollWidth > node.clientWidth + 3) {
      overflowSeen.add(node)
      add('error', 'Nội dung tràn lề trang', `${label} ở trang ${page} “${sample}” rộng vượt vùng in ${Math.round(contentW)}px; PDF có thể bị cắt mép.`)
    }
    if (r.height > contentH + 3) {
      overflowSeen.add(node)
      add('error', 'Khối cao hơn một trang', `${label} ở trang ${page} “${sample}” cao ${Math.round(r.height)}px, vượt vùng in ${Math.round(contentH)}px; PDF có thể cắt hoặc nhảy trang xấu.`)
    } else if (r.bottom > pageContentBottom + 3) {
      overflowSeen.add(node)
      add('warning', 'Nội dung chạm/vượt chân trang', `${label} ở trang ${page} “${sample}” vượt vùng in phía dưới; hãy kiểm tra ngắt trang trước khi xuất.`)
    }
  }
  Array.from(el.children).forEach(child => checkOverflow(child as HTMLElement, 'Khối nội dung'))
  el.querySelectorAll('table,img,.float-box,pre').forEach(node => {
    const tag = (node as HTMLElement).tagName.toLowerCase()
    checkOverflow(node as HTMLElement, tag === 'table' ? 'Bảng' : tag === 'img' ? 'Ảnh' : tag === 'pre' ? 'Khối chữ cố định' : 'Hộp nổi')
  })

  const sorted = issues.sort((a, b) => (a.level === b.level ? 0 : a.level === 'error' ? -1 : 1))
  if (sorted.length > 30) {
    const rest = sorted.length - 29
    return [...sorted.slice(0, 29), { level: 'warning', title: 'Còn vấn đề khác', detail: `Còn ${rest} lỗi/cảnh báo nữa chưa liệt kê hết trong hộp kiểm tra.` }]
  }
  return sorted
}
async function printPdf() {
  if (pdfChecking.value) return
  save()
  pdfChecking.value = true
  try {
    const issues = await diagnosePdfExport()
    if (issues.length) {
      pdfIssues.value = issues
      pdfCheckOpen.value = true
      return
    }
    flash('Kiểm tra xuất PDF đạt: không thấy lỗi dấu/glyph, font, tràn trang hoặc ảnh lỗi. Trong hộp in, chọn "Lưu dưới dạng PDF", khổ ' + paper.value + '.')
    window.setTimeout(() => window.print(), 150)
  } catch {
    pdfIssues.value = [{ level: 'warning', title: 'Chưa kiểm tra hết được', detail: 'Bước chẩn đoán gặp lỗi ngoài dự kiến; chủ có thể hủy để kiểm tra lại hoặc vẫn xuất PDF.' }]
    pdfCheckOpen.value = true
  } finally { pdfChecking.value = false }
}
function cancelPrintPdf() {
  pdfCheckOpen.value = false
  flash('Đã hủy xuất PDF để sửa các vấn đề được báo.')
}
function continuePrintPdf() {
  pdfCheckOpen.value = false
  flash('Vẫn xuất PDF theo lựa chọn của chủ. Trong hộp in, chọn "Lưu dưới dạng PDF", khổ ' + paper.value + '.')
  window.setTimeout(() => window.print(), 150)
}

// --- Xuất DOCX đơn giản (tự dựng OOXML) ---
const escXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
let exportImages = new Map<HTMLImageElement, { rid: string; w: number; h: number }>()
let exportLinks = new Map<string, string>()
interface RunStyle { bold?: boolean; italic?: boolean; underline?: boolean; strike?: boolean; sub?: boolean; sup?: boolean; color?: string; sizePt?: number; highlight?: string }
function runsXml(node: Node, style: RunStyle): string {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent || ''
    if (!text) return ''
    const props = [
      style.bold ? '<w:b/>' : '', style.italic ? '<w:i/>' : '',
      style.underline ? '<w:u w:val="single"/>' : '', style.strike ? '<w:strike/>' : '', style.sub ? '<w:vertAlign w:val="subscript"/>' : '', style.sup ? '<w:vertAlign w:val="superscript"/>' : '', style.highlight ? `<w:shd w:val="clear" w:fill="${style.highlight}"/>` : '',
      style.color ? `<w:color w:val="${style.color}"/>` : '',
      style.sizePt ? `<w:sz w:val="${Math.round(style.sizePt * 2)}"/>` : '',
      `<w:rFonts w:ascii="${escXml(fontName.value)}" w:hAnsi="${escXml(fontName.value)}"/>`,
    ].join('')
    return `<w:r><w:rPr>${props}</w:rPr><w:t xml:space="preserve">${escXml(text)}</w:t></w:r>`
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return ''
  const el = node as HTMLElement
  const tag = el.tagName.toLowerCase()
  if (tag === 'br') return '<w:r><w:br/></w:r>'
  if (tag === 'input' || tag === 'select') {
    const input = el as HTMLInputElement
    const text = input.type === 'checkbox' ? (input.checked ? '☑ ' : '☐ ') : (input.value || input.getAttribute('value') || '')
    return text ? runsXml(document.createTextNode(text), style) : ''
  }
  if (el.classList.contains('math-frac')) {
    const parts = Array.from(el.children).map(c => c.textContent || '')
    return runsXml(document.createTextNode(`(${parts[0] || ''}/${parts[1] || ''})`), style)
  }
  if (tag === 'del') return Array.from(el.childNodes).map(c => runsXml(c, { ...style, strike: true, color: 'DC2626' })).join('')
  if (tag === 'ins') return Array.from(el.childNodes).map(c => runsXml(c, { ...style, underline: true, color: '16A34A' })).join('')
  const next: RunStyle = { ...style }
  if (tag === 'img') {
    const info = exportImages.get(el as HTMLImageElement)
    if (!info) return ''
    const cx = Math.round(info.w * 9525), cy = Math.round(info.h * 9525)
    const graphic = `<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="image"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${info.rid}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic>`
    const wrap = (el as HTMLImageElement).dataset.wrap || (el.style.float === 'left' ? 'left' : el.style.float === 'right' ? 'right' : '')
    if (wrap === 'left' || wrap === 'right' || wrap === 'front' || wrap === 'behind') {
      // Giữ quấn chữ khi xuất: neo wp:anchor — giữa thì wrapSquare chữ chạy
      // quanh, trước/sau thì wrapNone + behindDoc.
      const behind = wrap === 'behind' ? '1' : '0'
      const posH = wrap === 'right' ? '<wp:positionH relativeFrom="column"><wp:align>right</wp:align></wp:positionH>'
        : wrap === 'left' ? '<wp:positionH relativeFrom="column"><wp:posOffset>0</wp:posOffset></wp:positionH>'
        : `<wp:positionH relativeFrom="column"><wp:posOffset>${Math.max(0, Math.round(((Number.parseFloat(el.style.left || '0') || 0) - margins.value.left * MM) * 9525))}</wp:posOffset></wp:positionH>`
      const wrapXml = wrap === 'left' || wrap === 'right' ? '<wp:wrapSquare wrapText="bothSides"/>' : '<wp:wrapNone/>'
      return `<w:r><w:drawing><wp:anchor xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" simplePos="0" relativeHeight="${wrap === 'front' ? 251659264 : 0}" behindDoc="${behind}" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/>${posH}<wp:positionV relativeFrom="paragraph"><wp:posOffset>0</wp:posOffset></wp:positionV><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/>${wrapXml}<wp:docPr id="${info.rid.replace(/\D/g, '')}" name="Ảnh"/>${graphic}</wp:anchor></w:drawing></w:r>`
    }
    return `<w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${info.rid.replace(/\D/g, '')}" name="Ảnh"/>${graphic}</wp:inline></w:drawing></w:r>`
  }
  if (tag === 'a') {
    const href = el.getAttribute('href') || ''
    const inner = Array.from(el.childNodes).map(c => runsXml(c, { ...style, underline: true, color: '0563C1' })).join('')
    const rid = exportLinks.get(href)
    return rid ? `<w:hyperlink r:id="${rid}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${inner}</w:hyperlink>` : inner
  }
  if (el.classList.contains('fn-ref')) {
    const idx = footnotes.value.findIndex(f => f.id === el.dataset.fn)
    return idx >= 0 ? `<w:r><w:rPr><w:vertAlign w:val="superscript"/></w:rPr><w:footnoteReference w:id="${idx + 1}"/></w:r>` : ''
  }
  if (el.classList.contains('comment-mark')) {
    const idx = comments.value.findIndex(c => c.id === el.dataset.cid)
    const inner = Array.from(el.childNodes).map(c => runsXml(c, style)).join('')
    return idx >= 0 ? `<w:commentRangeStart w:id="${idx}"/>${inner}<w:commentRangeEnd w:id="${idx}"/><w:r><w:commentReference w:id="${idx}"/></w:r>` : inner
  }
  if (el.classList.contains('bookmark')) {
    const name = escXml(el.dataset.bm || 'dau-trang')
    const id = Math.abs([...name].reduce((a, c) => a + c.charCodeAt(0), 0)) % 100000
    return `<w:bookmarkStart w:id="${id}" w:name="${name}"/><w:bookmarkEnd w:id="${id}"/>`
  }
  if (el.classList.contains('box-handle') || el.classList.contains('box-resize')) return ''
  if (el.dataset.shape) {
    const cx = Math.max(1, Number(el.dataset.emuCx || 0)), cy = Math.max(1, Number(el.dataset.emuCy || 0))
    const ox = Number(el.dataset.emuX || 0), oy = Number(el.dataset.emuY || 0)
    const fill = ((el.getAttribute('style') || '').match(/background:\s*#([0-9a-fA-F]{6})/)?.[1] || 'EEF2FF').toUpperCase()
    return `<w:r><w:drawing><wp:anchor xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" simplePos="0" relativeHeight="0" behindDoc="1" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="column"><wp:posOffset>${ox}</wp:posOffset></wp:positionH><wp:positionV relativeFrom="paragraph"><wp:posOffset>${oy}</wp:posOffset></wp:positionV><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="1" name="Hình khối"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="shape"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="roundRect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="${fill}"/></a:solidFill></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r>`
  }
  if (tag === 's' || tag === 'strike') next.strike = true
  if (tag === 'sub') next.sub = true
  if (tag === 'sup') next.sup = true
  if (tag === 'b' || tag === 'strong') next.bold = true
  if (tag === 'i' || tag === 'em') next.italic = true
  if (tag === 'u') next.underline = true
  const colorMatch = (el.getAttribute('style') || '').match(/color:\s*#([0-9a-fA-F]{6})/)
  if (colorMatch) next.color = colorMatch[1].toUpperCase()
  const bgMatch = (el.getAttribute('style') || '').match(/background(?:-color)?:\s*#([0-9a-fA-F]{6})/)
  if (bgMatch) next.highlight = bgMatch[1].toUpperCase()
  const sizeMatch = (el.getAttribute('style') || '').match(/font-size:\s*([\d.]+)pt/)
  if (sizeMatch) next.sizePt = Number(sizeMatch[1])
  return Array.from(el.childNodes).map(c => runsXml(c, next)).join('')
}
function paragraphXml(el: HTMLElement): string {
  const tag = el.tagName.toLowerCase()
  const align = (el.getAttribute('style') || '').match(/text-align:\s*(center|right|justify)/)?.[1]
  const jc = align ? `<w:jc w:val="${align === 'justify' ? 'both' : align}"/>` : ''
  const styleId = tag === 'h1' ? 'Heading1' : tag === 'h2' ? 'Heading2' : tag === 'h3' ? 'Heading3' : ''
  const pStyle = styleId ? `<w:pStyle w:val="${styleId}"/>` : ''
  const st = el.getAttribute('style') || ''
  const ptVal = (re: RegExp) => { const m = st.match(re); return m ? Math.round(Number(m[1]) * 20) : null }
  const before = ptVal(/margin-top:\s*([\d.]+)pt/), after = ptVal(/margin-bottom:\s*([\d.]+)pt/)
  const spacing = `<w:spacing w:line="${Math.round(lineHeight.value * 240)}" w:lineRule="auto" w:before="${before ?? 0}" w:after="${after ?? 120}"/>`
  const ti = st.match(/text-indent:\s*(-?[\d.]+)cm/)
  const pl = st.match(/padding-left:\s*([\d.]+)cm/)
  const ind = ti || pl ? `<w:ind ${pl ? `w:left="${Math.round(Number(pl[1]) * 567)}" ` : ''}${ti ? (Number(ti[1]) >= 0 ? `w:firstLine="${Math.round(Number(ti[1]) * 567)}"` : `w:hanging="${Math.round(Math.abs(Number(ti[1])) * 567)}"`) : ''}/>` : ''
  let numPr = ''
  if (tag === 'li') {
    const list = el.closest('ul,ol')
    let level = 0, anc = el.parentElement
    while (anc) { if (/^(UL|OL)$/.test(anc.tagName)) level++; anc = anc.parentElement }
    numPr = `<w:numPr><w:ilvl w:val="${Math.min(8, Math.max(0, level - 1))}"/><w:numId w:val="${list?.tagName === 'OL' ? 2 : 1}"/></w:numPr>`
  }
  return `<w:p><w:pPr>${pStyle}${numPr}${jc}${spacing}${ind}</w:pPr>${runsXml(el, {})}</w:p>`
}
function tableXml(table: HTMLElement): string {
  const rows = Array.from(table.querySelectorAll('tr')).map(tr => {
    const cells = Array.from(tr.querySelectorAll('td,th')).map(td => {
      const c = td as HTMLTableCellElement
      const bg = (c.getAttribute('style') || '').match(/background(?:-color)?:\s*#([0-9a-fA-F]{6})/)?.[1]
      const wpx = (c.getAttribute('style') || '').match(/width:\s*([\d.]+)px/)?.[1]
      const props = [
        c.colSpan > 1 ? `<w:gridSpan w:val="${c.colSpan}"/>` : '',
        c.rowSpan > 1 ? '<w:vMerge w:val="restart"/>' : '',
        bg ? `<w:shd w:val="clear" w:fill="${bg.toUpperCase()}"/>` : '',
        wpx ? `<w:tcW w:w="${Math.round(Number(wpx) * 15)}" w:type="dxa"/>` : '',
      ].join('')
      const noB = /border:\s*none/.test(c.getAttribute('style') || '')
      return `<w:tc><w:tcPr><w:tcBorders>${['top', 'left', 'bottom', 'right'].map(b => `<w:${b} w:val="${noB ? 'nil' : 'single'}" w:sz="4" w:color="808080"/>`).join('')}</w:tcBorders>${props}</w:tcPr>${paragraphXml(c)}</w:tc>`
    }).join('')
    return `<w:tr>${cells}</w:tr>`
  }).join('')
  return `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/></w:tblPr>${rows}</w:tbl><w:p/>`
}
async function exportDocx() {
  const el = editor()
  if (!el || docxBusy.value) return
  clearFindHighlight() // không để thẻ tô vàng khi tìm lọt vào file DOCX
  docxBusy.value = true
  try {
    const { default: JSZip } = await import('jszip')
    // Lưu giữ gốc (học F-Office): mở DOCX rồi sửa chữ thì vá đúng đoạn chữ
    // trong document.xml gốc, giữ nguyên khung/logo/neo/style/media còn lại.
    const shapeCount = el.querySelectorAll('[data-shape]').length
    const nowImgCount = el.querySelectorAll('img').length
    const nowTblCount = Array.from(el.querySelectorAll('table')).filter(t => !(t as HTMLElement).dataset.cont).length
    if (origDocxBuf && !footnotes.value.length && !comments.value.length && nowImgCount <= origImgCount && nowTblCount <= origTblCount && !el.querySelector('img[data-wrap]')) {
      try {
        const zip0 = await JSZip.loadAsync(origDocxBuf)
        const doc0 = zip0.file('word/document.xml')
        if (doc0) {
          const xml0 = new DOMParser().parseFromString(await doc0.async('string'), 'application/xml')
          const body0 = Array.from(xml0.getElementsByTagName('*')).find(n => n.localName === 'body')
          const paras0 = body0 ? Array.from(body0.children).filter(c => c.localName === 'p') : []
          const parasNow = Array.from(el.children).filter(c => ['P','H1','H2','H3','H4','LI','BLOCKQUOTE'].includes(c.tagName)) as HTMLElement[]
          if (paras0.length && parasNow.length) {
            const nowTexts = parasNow.map(n => { const c = n.cloneNode(true) as HTMLElement; c.querySelectorAll('.docx-anchor,.auto-gap,.anchor-handle').forEach(x => x.remove()); return (c.innerText || '').replace(/\u00a0/g, ' ').trim() }).filter(t => t)
            let changed = 0, j = 0
            for (const p0 of paras0) {
              const ts = Array.from(p0.getElementsByTagName('*')).filter(n => n.localName === 't' && !(n as Element).closest?.('txbxContent'))
              const oldText = ts.map(t => t.textContent || '').join('').trim()
              if (!oldText) continue
              // Khớp đoạn theo thứ tự, đoạn lệch thì tìm đoạn khớp gần nhất;
              // không vì lệch số đoạn mà bỏ vá gốc (mất shape/ảnh neo V6).
              let k = nowTexts.indexOf(oldText, j)
              if (k < 0 || k > j + 3) k = j
              if (k < nowTexts.length && nowTexts[k] !== oldText && ts.length) {
                ts[0].textContent = nowTexts[k]; ts.slice(1).forEach(t => t.textContent = ''); changed++
              }
              j = Math.min(nowTexts.length, k + 1)
            }
            if (true) {
              zip0.file('word/document.xml', new XMLSerializer().serializeToString(xml0))
              const bytes0 = await zip0.generateAsync({ type: 'uint8array', compression: 'DEFLATE', compressionOptions: { level: 9 } }); const blob0 = new Blob([bytes0 as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })
              const a0 = document.createElement('a')
              a0.href = URL.createObjectURL(blob0)
              a0.download = origDocxName || ((docTitle.value || 'van-ban') + '.docx')
              a0.click(); URL.revokeObjectURL(a0.href)
              flash(changed ? `Đã tải DOCX giữ nguyên gốc, chỉ vá ${changed} đoạn chữ đã sửa.` : 'Đã tải DOCX nguyên gốc (chưa sửa chữ nào).')
              return
            }
          }
        }
      } catch { /* vá không được thì dựng lại như cũ */ }
    }

    // Chuẩn bị ảnh nhúng + hyperlink cho DOCX
    exportImages = new Map(); exportLinks = new Map()
    const mediaFiles: { name: string; data: ArrayBuffer }[] = []
    const extraRels: string[] = []
    let ridSeq = 10, skippedImgs = 0
    for (const img of Array.from(el.querySelectorAll('img'))) {
      try {
        let blob: Blob
        const src = img.getAttribute('src') || ''
        if (src.startsWith('data:')) blob = await (await fetch(src)).blob()
        else blob = await (await fetch(src, { mode: 'cors' })).blob()
        // WebP/SVG -> PNG qua canvas cho Word đọc được
        if (!/image\/(png|jpeg|gif|bmp)/.test(blob.type)) {
          const bmp = await createImageBitmap(blob)
          const canvas = document.createElement('canvas'); canvas.width = bmp.width; canvas.height = bmp.height
          canvas.getContext('2d')!.drawImage(bmp, 0, 0)
          blob = await new Promise<Blob>((res, rej) => canvas.toBlob(b => b ? res(b) : rej(new Error('canvas')), 'image/png'))
        }
        const ext = blob.type === 'image/jpeg' ? 'jpg' : blob.type === 'image/gif' ? 'gif' : blob.type === 'image/bmp' ? 'bmp' : 'png'
        const name = `media/image${mediaFiles.length + 1}.${ext}`
        mediaFiles.push({ name, data: await blob.arrayBuffer() })
        const rid = 'rId' + (++ridSeq)
        extraRels.push(`<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${name}"/>`)
        const w = Math.min(img.clientWidth || img.naturalWidth || 480, 620)
        const h = img.clientHeight || (img.naturalWidth ? Math.round(w * img.naturalHeight / img.naturalWidth) : 320)
        exportImages.set(img, { rid, w, h })
      } catch { skippedImgs++ }
    }
    for (const a of Array.from(el.querySelectorAll('a[href]'))) {
      const href = a.getAttribute('href') || ''
      if (/^https?:\/\//.test(href) && !exportLinks.has(href)) {
        const rid = 'rId' + (++ridSeq)
        exportLinks.set(href, rid)
        extraRels.push(`<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${escXml(href)}" TargetMode="External"/>`)
      }
    }
    const blocks: string[] = []
    const walk = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        if ((node.textContent || '').trim()) blocks.push(`<w:p>${runsXml(node, {})}</w:p>`)
        return
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return
      const child = node as HTMLElement
      const tag = child.tagName.toLowerCase()
      if (child.classList.contains('auto-gap')) return
      if (child.classList.contains('float-box')) {
        const txt = (child.querySelector('.box-text') as HTMLElement | null)?.innerText || child.innerText
        blocks.push(`<w:p><w:pPr><w:pBdr>${['top', 'left', 'bottom', 'right'].map(b => `<w:${b} w:val="single" w:sz="6" w:color="808080"/>`).join('')}</w:pBdr><w:shd w:val="clear" w:fill="F8FAFC"/></w:pPr>${runsXml(document.createTextNode(txt), {})}</w:p>`)
        return
      }
      if (child.classList.contains('toc')) {
        Array.from(child.querySelectorAll('.toc-title,.toc-row')).forEach(r => {
          const row = r as HTMLElement
          const spans = Array.from(row.querySelectorAll('span')).map(x => x.textContent || '')
          const txt = row.classList.contains('toc-title') ? row.innerText : `${spans[0] || ''} .......... ${spans[2] || ''}`
          blocks.push(`<w:p>${runsXml(document.createTextNode(txt), { bold: row.classList.contains('toc-title') })}</w:p>`)
        })
        return
      }
      if ((child as HTMLElement).dataset.cont && blocks.length && blocks[blocks.length - 1].endsWith('</w:p>')) {
        blocks[blocks.length - 1] = blocks[blocks.length - 1].slice(0, -6) + runsXml(child, {}) + '</w:p>'
      }
      else if (tag === 'table') blocks.push(tableXml(child))
      else if (['p', 'h1', 'h2', 'h3', 'h4', 'blockquote', 'li', 'div'].includes(tag)) {
        if (child.classList.contains('page-break')) blocks.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>')
        else if (child.querySelector('table')) Array.from(child.childNodes).forEach(walk)
        else blocks.push(paragraphXml(child))
      } else if (tag === 'ul' || tag === 'ol') Array.from(child.children).forEach(walk)
      else if (tag === 'hr') blocks.push('<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:color="808080"/></w:pBdr></w:pPr></w:p>')
      else Array.from(child.childNodes).forEach(walk)
    }
    Array.from(el.childNodes).forEach(walk)
    const mmToTwip = (mm: number) => Math.round(mm * 56.7)
    const pageField = '<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>'
    const numAlign = pageNumPos.value.endsWith('right') ? 'right' : pageNumPos.value.endsWith('left') ? 'left' : 'center'
    const hfPara = (text: string, withNum: boolean, align = 'center') =>
      `<w:p><w:pPr><w:jc w:val="${align}"/></w:pPr>${text ? runsXml(document.createTextNode(text), { sizePt: 11, color: '555555' }) : ''}${withNum ? (text ? runsXml(document.createTextNode('  '), {}) : '') + pageField : ''}</w:p>`
    const wmXml = watermarkOn.value && watermarkText.value
      ? `<w:p><w:r><w:pict><v:shape xmlns:v="urn:schemas-microsoft-com:vml" id="wm" type="#_x0000_t136" style="position:absolute;margin-left:0;margin-top:0;width:420pt;height:90pt;rotation:315;z-index:-251657216" fillcolor="#c0c0c0" stroked="f"><v:textpath style="font-family:&quot;${escXml(fontName.value)}&quot;;font-size:44pt" string="${escXml(watermarkText.value)}"/></v:shape></w:pict></w:r></w:p>` : ''
    const headerXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">${wmXml}${hfPara(headerText.value, pageNumOn.value && pageNumPos.value.startsWith('top'), pageNumPos.value.startsWith('top') ? numAlign : 'center')}</w:hdr>`
    const footerXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">${hfPara(footerText.value, pageNumOn.value && pageNumPos.value.startsWith('bottom'), pageNumPos.value.startsWith('bottom') ? numAlign : 'center')}</w:ftr>`
    const firstHeaderXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">${wmXml}<w:p/></w:hdr>`
    const firstFooterXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p/></w:ftr>`
    const footnotesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:footnotes xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">${footnotes.value.map((f, i) => `<w:footnote w:id="${i + 1}"><w:p>${runsXml(document.createTextNode(f.text), { sizePt: 11 })}</w:p></w:footnote>`).join('')}</w:footnotes>`
    const commentsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:comments xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">${comments.value.map((c, i) => `<w:comment w:id="${i}" w:author="Office Tiếng Việt"><w:p>${runsXml(document.createTextNode(c.text), {})}</w:p></w:comment>`).join('')}</w:comments>`
    const numberingXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:abstractNum w:abstractNumId="0">${[0, 1, 2].map(l => `<w:lvl w:ilvl="${l}"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="${['•', '○', '■'][l]}"/><w:pPr><w:ind w:left="${720 * (l + 1)}" w:hanging="360"/></w:pPr></w:lvl>`).join('')}</w:abstractNum>
<w:abstractNum w:abstractNumId="1">${[0, 1, 2].map(l => `<w:lvl w:ilvl="${l}"><w:start w:val="1"/><w:numFmt w:val="${['decimal', 'lowerLetter', 'lowerRoman'][l]}"/><w:lvlText w:val="%${l + 1}."/><w:pPr><w:ind w:left="${720 * (l + 1)}" w:hanging="360"/></w:pPr></w:lvl>`).join('')}</w:abstractNum>
<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num><w:num w:numId="2"><w:abstractNumId w:val="1"/></w:num></w:numbering>`
    const sectPr = `<w:sectPr><w:headerReference w:type="default" r:id="rIdHeader" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><w:footerReference w:type="default" r:id="rIdFooter" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/>${firstPageDifferent.value ? '<w:headerReference w:type="first" r:id="rIdHeaderFirst" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><w:footerReference w:type="first" r:id="rIdFooterFirst" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><w:titlePg/>' : ''}<w:pgSz w:w="${mmToTwip(paperSize.value[0])}" w:h="${mmToTwip(paperSize.value[1])}"${orientation.value === 'landscape' ? ' w:orient="landscape"' : ''}/><w:pgMar w:top="${mmToTwip(margins.value.top)}" w:right="${mmToTwip(margins.value.right)}" w:bottom="${mmToTwip(margins.value.bottom)}" w:left="${mmToTwip(margins.value.left)}"/>${columns.value > 1 ? `<w:cols w:num="${columns.value}" w:space="425"/>` : ''}</w:sectPr>`
    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${blocks.join('') || '<w:p/>'}${sectPr}</w:body></w:document>`
    const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${escXml(fontName.value)}" w:hAnsi="${escXml(fontName.value)}"/><w:sz w:val="26"/></w:rPr></w:rPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:rPr><w:b/><w:sz w:val="30"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style>
</w:styles>`
    const zip = new JSZip()
    zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="gif" ContentType="image/gif"/><Default Extension="bmp" ContentType="image/bmp"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/header.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/word/footer.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/word/headerFirst.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/word/footerFirst.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>${footnotes.value.length ? '<Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/>' : ''}${comments.value.length ? '<Override PartName="/word/comments.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml"/>' : ''}</Types>`)
    zip.file('_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`)
    zip.file('word/_rels/document.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdHeader" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header.xml"/><Relationship Id="rIdFooter" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer.xml"/><Relationship Id="rIdHeaderFirst" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="headerFirst.xml"/><Relationship Id="rIdFooterFirst" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footerFirst.xml"/><Relationship Id="rIdNumbering" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>${footnotes.value.length ? '<Relationship Id="rIdFootnotes" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/>' : ''}${comments.value.length ? '<Relationship Id="rIdComments" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="comments.xml"/>' : ''}${extraRels.join('')}</Relationships>`)
    mediaFiles.forEach(m => zip.file('word/' + m.name, m.data))
    zip.file('word/document.xml', documentXml)
    zip.file('word/styles.xml', stylesXml)
    zip.file('word/header.xml', headerXml)
    zip.file('word/footer.xml', footerXml)
    zip.file('word/headerFirst.xml', firstHeaderXml)
    zip.file('word/footerFirst.xml', firstFooterXml)
    zip.file('word/numbering.xml', numberingXml)
    if (footnotes.value.length) zip.file('word/footnotes.xml', footnotesXml)
    if (comments.value.length) zip.file('word/comments.xml', commentsXml)
    const bytes = await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE', compressionOptions: { level: 9 } }); const blob = new Blob([bytes as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = (docTitle.value || 'van-ban').replace(/[^\p{L}\p{N} -]/gu, '').trim().replace(/\s+/g, '-') + '.docx'
    a.click()
    URL.revokeObjectURL(a.href)
    flash(`Đã tải DOCX: chữ, bảng, ${mediaFiles.length} ảnh${shapeCount ? `, ${shapeCount} hình khối` : ''}, đầu/cuối trang, số trang${columns.value > 1 ? ', cột báo' : ''}${watermarkOn.value ? ', hình mờ' : ''}${footnotes.value.length ? ', chú thích' : ''}${comments.value.length ? ', bình luận' : ''}${skippedImgs ? ` (${skippedImgs} ảnh link ngoài bị chặn)` : ''}. Hộp chữ/hình khối xuất thành đoạn có khung.`)
  } catch (err) {
    flash('Xuất DOCX thất bại: ' + (err instanceof Error ? err.message : 'lỗi không rõ'))
  } finally { docxBusy.value = false }
}

// ============================================================
// Super Word — tiện ích tự viết: AI đoạn chọn, giọng nói, OCR,
// PDF→chữ, bảng CSV, biểu đồ, trộn thư, biểu mẫu, chữ ký,
// QR, công thức, so sánh phiên bản.
// ============================================================
let aiSourceRange: Range | null = null
async function runAiTool() {
  if (aiToolBusy.value) return
  const sel = window.getSelection()
  const selected = sel && !sel.isCollapsed && editor()?.contains(sel.anchorNode) ? sel.toString().trim() : ''
  aiSourceRange = selected && sel?.rangeCount ? sel.getRangeAt(0).cloneRange() : null
  aiHasSelection.value = !!selected
  const source = (selected || editor()?.innerText.trim() || '').slice(0, 6000)
  if (!source) { flash('Văn bản đang trống.'); return }
  const tasks: Record<string, string> = {
    summary: 'Tóm tắt ngắn gọn, giữ ý chính và số liệu quan trọng',
    rewrite: 'Viết lại mạch lạc, tự nhiên hơn, giữ nguyên ý và dữ kiện',
    expand: 'Mở rộng thêm chi tiết, ví dụ hợp lý, không bịa số liệu cụ thể',
    shorten: 'Rút gọn tối đa mà vẫn đủ ý chính',
    'translate-en': 'Dịch sang tiếng Anh tự nhiên, đúng thuật ngữ hành chính',
    'translate-vi': 'Dịch sang tiếng Việt tự nhiên, đúng thuật ngữ hành chính',
    grammar: 'Sửa lỗi chính tả và ngữ pháp tiếng Việt, giữ nguyên giọng văn; chỉ trả văn bản đã sửa',
    tone: 'Đổi sang giọng trang trọng, lịch sự kiểu văn bản hành chính',
  }
  aiToolBusy.value = true; aiPreview.value = ''
  try {
    const out = await askAi(`${tasks[aiAction.value]}. Chỉ trả kết quả, không giải thích, không markdown:\n\n${source}`, 60000)
    if (!out) throw new Error('trống')
    aiPreview.value = out.replace(/\*\*(.*?)\*\*/g, '$1')
  } catch (err) {
    flash((err as any)?.message || 'AI chưa xử lý được. Hãy thử lại sau ít phút.')
  } finally { aiToolBusy.value = false }
}
function applyAiPreview(mode: 'replace' | 'below') {
  if (!aiPreview.value) return
  const html = textToHtml(aiPreview.value)
  if (mode === 'replace' && !aiHasSelection.value && editor()) {
    editor()!.innerHTML = html
    onInput(); requestAnimationFrame(() => paginate())
  } else if (mode === 'replace' && aiSourceRange && editor()?.contains(aiSourceRange.startContainer)) {
    const sel = window.getSelection()
    sel?.removeAllRanges(); sel?.addRange(aiSourceRange)
    document.execCommand('insertHTML', false, html)
    saveRange(); onInput()
  } else {
    insertBlocksHtml(html, { fallback: 'end', caretAt: 'end' })
  }
  aiPreview.value = ''; aiSourceRange = null
  flash('Đã áp kết quả AI vào văn bản.')
}

// Giọng nói → chữ (Web Speech API của trình duyệt)
let recognizer: any = null
function toggleDictation() {
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
  if (!SR) { flash('Trình duyệt này không hỗ trợ nhận giọng nói. Hãy dùng Chrome/Edge và cho phép micro.'); return }
  if (dictating.value) { recognizer?.stop(); return }
  saveRange()
  recognizer = new SR()
  recognizer.lang = 'vi-VN'; recognizer.continuous = true; recognizer.interimResults = false
  recognizer.onresult = (ev: any) => {
    let text = ''
    for (let i = ev.resultIndex; i < ev.results.length; i++) if (ev.results[i].isFinal) text += ev.results[i][0].transcript
    if (text.trim()) insertHtml(escHtml(text.trim()) + ' ')
  }
  recognizer.onerror = (ev: any) => { dictating.value = false; flash('Nhận giọng nói lỗi: ' + (ev.error === 'not-allowed' ? 'chưa cấp quyền micro' : ev.error || 'không rõ')) }
  recognizer.onend = () => { dictating.value = false }
  try { recognizer.start(); dictating.value = true; flash('Đang nghe… nói tiếng Việt, chữ sẽ chèn tại con trỏ. Bấm lại để dừng.') }
  catch { flash('Không khởi động được micro.') }
}

// Tải thư viện CDN một lần (OCR / PDF), lỗi thì báo rõ
const loadedScripts = new Map<string, Promise<void>>()
function loadScript(src: string): Promise<void> {
  if (!loadedScripts.has(src)) {
    loadedScripts.set(src, new Promise((resolve, reject) => {
      const sc = document.createElement('script')
      sc.src = src; sc.onload = () => resolve(); sc.onerror = () => { loadedScripts.delete(src); reject(new Error(src)) }
      document.head.appendChild(sc)
    }))
  }
  return loadedScripts.get(src)!
}
async function ocrImage(ev: Event) {
  const file = (ev.target as HTMLInputElement).files?.[0]
  ;(ev.target as HTMLInputElement).value = ''
  if (!file) return
  flash('Đang nhận chữ từ ảnh (OCR tiếng Việt), lần đầu tải bộ nhận dạng có thể lâu…')
  try {
    await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js')
    const Tesseract = (window as any).Tesseract
    if (!Tesseract) throw new Error('thiếu Tesseract')
    const { data } = await Tesseract.recognize(file, 'vie+eng')
    const text = String(data?.text || '').trim()
    if (!text) { flash('OCR không đọc được chữ nào trong ảnh này.'); return }
    insertBlocksHtml(textToHtml(text), { fallback: 'end', caretAt: 'end' })
    flash('Đã chèn chữ OCR từ ảnh. Hãy rà soát lại dấu tiếng Việt.')
  } catch { flash('OCR chưa chạy được (mạng/CDN hoặc ảnh quá lớn). Hãy thử ảnh rõ nét, nhỏ hơn.') }
}
async function pdfToText(ev: Event) {
  const file = (ev.target as HTMLInputElement).files?.[0]
  ;(ev.target as HTMLInputElement).value = ''
  if (!file) return
  flash('Đang trích chữ từ PDF…')
  try {
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js')
    const pdfjs = (window as any).pdfjsLib
    if (!pdfjs) throw new Error('thiếu pdf.js')
    pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
    const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise
    const pages: string[] = []
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const tc = await page.getTextContent()
      let line = '', lastY: number | null = null
      const lines: string[] = []
      for (const item of tc.items) {
        const y = Math.round(item.transform[5])
        if (lastY !== null && Math.abs(y - lastY) > 2) { lines.push(line); line = '' }
        line += item.str + (item.hasEOL ? '\n' : ' ')
        lastY = y
      }
      if (line.trim()) lines.push(line)
      pages.push(lines.join('\n'))
    }
    const text = pages.join('\n\n').trim()
    if (!text) { flash('PDF này không có lớp chữ (có thể là PDF scan) — hãy dùng Ảnh → chữ (OCR).'); return }
    insertBlocksHtml(textToHtml(text), { fallback: 'end', caretAt: 'end' })
    flash(`Đã trích chữ từ ${pdf.numPages} trang PDF và chèn vào văn bản.`)
  } catch { flash('Không trích được chữ từ PDF này (file hỏng, có mật khẩu hoặc mạng/CDN lỗi).') }
}

// Bảng từ CSV / dữ liệu dán (phẩy, chấm phẩy hoặc Tab)
function parseDelimited(text: string): string[][] {
  const lines = text.split(/\r?\n/).filter(l => l.trim())
  if (!lines.length) return []
  const delim = lines[0].includes('\t') ? '\t' : lines[0].includes(';') ? ';' : ','
  return lines.map(line => {
    const cells: string[] = []; let cur = '', inQ = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (ch === '"') { if (inQ && line[i + 1] === '"') { cur += '"'; i++ } else inQ = !inQ }
      else if (ch === delim && !inQ) { cells.push(cur.trim()); cur = '' }
      else cur += ch
    }
    cells.push(cur.trim()); return cells
  })
}
function rowsToTableHtml(rows: string[][]): string {
  if (!rows.length) return ''
  const cols = Math.max(...rows.map(r => r.length))
  const body = rows.map((r, ri) => '<tr>' + Array.from({ length: cols }, (_, c) =>
    `<td>${ri === 0 ? `<b>${escHtml(r[c] || '')}</b>` : escHtml(r[c] || '&nbsp;')}</td>`).join('') + '</tr>').join('')
  return `<table class="doc-table"><tbody>${body}</tbody></table><p></p>`
}
function openCsvTable() {
  openDialog({ title: 'Tạo bảng từ dữ liệu dán vào', note: 'Mỗi dòng một hàng; cột cách nhau bằng dấu phẩy, chấm phẩy hoặc Tab. Dòng đầu là tiêu đề.',
    fields: [{ key: 'data', label: 'Dữ liệu', type: 'textarea', rows: 8, placeholder: 'Họ tên, Điểm\nNguyễn Văn A, 9\nTrần Thị B, 8' }],
    submitLabel: 'Chèn bảng' }, { data: '' }, v => {
    const rows = parseDelimited(v.data)
    if (rows.length < 1) { flash('Chưa có dữ liệu để tạo bảng.'); return }
    insertBlocksHtml(rowsToTableHtml(rows), { fallback: 'end', caretAt: 'end' })
    flash(`Đã tạo bảng ${rows.length} hàng × ${Math.max(...rows.map(r => r.length))} cột.`)
  })
}

// Biểu đồ cột/đường/tròn vẽ bằng canvas tự viết, chèn thành ảnh
function openChart() {
  openDialog({ title: 'Chèn biểu đồ', note: 'Mỗi dòng: Nhãn, Giá trị. Ví dụ: Tháng 1, 120',
    fields: [
      { key: 'type', label: 'Loại biểu đồ', type: 'select', options: [
        { value: 'bar', label: 'Cột' }, { value: 'line', label: 'Đường' }, { value: 'pie', label: 'Tròn' }] },
      { key: 'title', label: 'Tiêu đề biểu đồ', placeholder: 'Doanh thu theo tháng' },
      { key: 'data', label: 'Số liệu', type: 'textarea', rows: 6, placeholder: 'Tháng 1, 120\nTháng 2, 180\nTháng 3, 150' }],
    submitLabel: 'Chèn biểu đồ' }, { type: 'bar', title: '', data: '' }, v => {
    const rows = parseDelimited(v.data)
      .map(r => ({ label: r[0] || '', value: parseFloat(String(r[1] || '').replace(/\./g, '').replace(',', '.')) }))
      .filter(r => r.label && Number.isFinite(r.value))
    if (!rows.length) { flash('Số liệu chưa đúng dạng "Nhãn, Giá trị".'); return }
    const src = drawChart(v.type, v.title.trim(), rows)
    insertBlocksHtml(`<p style="text-align:center"><img src="${src}" style="max-width:100%;width:560px" alt="Biểu đồ ${escHtml(v.title)}"/></p><p></p>`, { fallback: 'end', caretAt: 'end' })
    flash('Đã chèn biểu đồ.')
  })
}
function drawChart(type: string, title: string, rows: { label: string; value: number }[]): string {
  const W = 880, H = 520, canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d')!
  const colors = ['#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed', '#0891b2', '#db2777', '#65a30d']
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#111827'; ctx.font = 'bold 26px Arial'; ctx.textAlign = 'center'
  if (title) ctx.fillText(title, W / 2, 42)
  const max = Math.max(...rows.map(r => r.value), 1)
  if (type === 'pie') {
    const total = rows.reduce((a, r) => a + Math.max(0, r.value), 0) || 1
    let angle = -Math.PI / 2
    rows.forEach((r, i) => {
      const sweep = Math.max(0, r.value) / total * Math.PI * 2
      ctx.beginPath(); ctx.moveTo(330, 290)
      ctx.arc(330, 290, 180, angle, angle + sweep); ctx.closePath()
      ctx.fillStyle = colors[i % colors.length]; ctx.fill()
      angle += sweep
      ctx.fillStyle = colors[i % colors.length]; ctx.fillRect(560, 110 + i * 34, 18, 18)
      ctx.fillStyle = '#111827'; ctx.font = '20px Arial'; ctx.textAlign = 'left'
      ctx.fillText(`${r.label}: ${r.value} (${Math.round(r.value / total * 100)}%)`, 588, 126 + i * 34)
    })
  } else {
    const left = 80, right = W - 40, top = 80, bottom = H - 80
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1
    for (let i = 0; i <= 4; i++) {
      const y = bottom - (bottom - top) * i / 4
      ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke()
      ctx.fillStyle = '#64748b'; ctx.font = '16px Arial'; ctx.textAlign = 'right'
      ctx.fillText(String(Math.round(max * i / 4)), left - 8, y + 5)
    }
    const step = (right - left) / rows.length
    if (type === 'bar') {
      rows.forEach((r, i) => {
        const h = (bottom - top) * Math.max(0, r.value) / max
        ctx.fillStyle = colors[i % colors.length]
        ctx.fillRect(left + step * i + step * 0.18, bottom - h, step * 0.64, h)
        ctx.fillStyle = '#111827'; ctx.font = 'bold 18px Arial'; ctx.textAlign = 'center'
        ctx.fillText(String(r.value), left + step * i + step / 2, bottom - h - 8)
        ctx.font = '17px Arial'; ctx.fillText(r.label, left + step * i + step / 2, bottom + 28)
      })
    } else {
      ctx.strokeStyle = colors[0]; ctx.lineWidth = 4; ctx.beginPath()
      rows.forEach((r, i) => {
        const x = left + step * i + step / 2, y = bottom - (bottom - top) * Math.max(0, r.value) / max
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y)
      })
      ctx.stroke()
      rows.forEach((r, i) => {
        const x = left + step * i + step / 2, y = bottom - (bottom - top) * Math.max(0, r.value) / max
        ctx.fillStyle = colors[0]; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = '#111827'; ctx.font = 'bold 18px Arial'; ctx.textAlign = 'center'
        ctx.fillText(String(r.value), x, y - 14)
        ctx.font = '17px Arial'; ctx.fillText(r.label, x, bottom + 28)
      })
    }
  }
  return canvas.toDataURL('image/png')
}

// Trộn thư: trường {{ten}} trong văn bản + CSV dữ liệu
function openMailMerge() {
  const fields = Array.from(new Set(Array.from((editor()?.innerText || '').matchAll(/\{\{\s*([\p{L}\p{N}_ ]+?)\s*\}\}/gu)).map(m => m[1].trim())))
  openDialog({ title: 'Trộn thư', note: fields.length
      ? `Trường trong văn bản: ${fields.map(f => '{{' + f + '}}').join(' ')}. Dán CSV: dòng đầu là tên trường, mỗi dòng sau tạo một bản riêng nối tiếp theo trang.`
      : 'Chưa thấy trường {{ten}} nào trong văn bản. Hãy viết ví dụ: Kính gửi {{ho_ten}}, rồi trộn thư với CSV có cột ho_ten.',
    fields: [{ key: 'data', label: 'Dữ liệu CSV', type: 'textarea', rows: 8, placeholder: 'ho_ten, dia_chi\nNguyễn Văn A, Hà Nội\nTrần Thị B, Đà Nẵng' }],
    submitLabel: 'Tạo các bản trộn thư' }, { data: '' }, v => {
    const rows = parseDelimited(v.data)
    if (rows.length < 2) { flash('CSV cần dòng tiêu đề và ít nhất một dòng dữ liệu.'); return }
    const headers = rows[0].map(h => h.trim())
    const template = cleanHtml()
    const copies = rows.slice(1).map(r => {
      let html = template
      headers.forEach((h, i) => {
        html = html.replace(new RegExp('\\{\\{\\s*' + h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\}\\}', 'gu'), escHtml(r[i] || ''))
      })
      return html
    })
    insertBlocksHtml('<div class="page-break"></div>' + copies.join('<div class="page-break"></div>') + '<p></p>', { fallback: 'end', caretAt: 'start' })
    flash(`Đã tạo ${copies.length} bản trộn thư nối tiếp theo trang. Tải DOCX để giữ toàn bộ.`)
  })
}

// Biểu mẫu điền được + khóa/mở khóa
function openFormField() {
  openDialog({ title: 'Chèn ô biểu mẫu', fields: [
      { key: 'type', label: 'Loại ô', type: 'select', options: [
        { value: 'text', label: 'Ô nhập chữ' }, { value: 'checkbox', label: 'Ô đánh dấu' },
        { value: 'date', label: 'Ngày tháng' }, { value: 'select', label: 'Danh sách chọn' }] },
      { key: 'label', label: 'Nhãn / gợi ý', placeholder: 'Ví dụ: Họ và tên' },
      { key: 'options', label: 'Lựa chọn (nếu danh sách, cách nhau dấu phẩy)', placeholder: 'Nam, Nữ, Khác' }],
    submitLabel: 'Chèn ô biểu mẫu' }, { type: 'text', label: '', options: '' }, v => {
    const label = escHtml(v.label.trim() || 'Điền vào đây')
    let html = ''
    if (v.type === 'checkbox') html = `<label class="form-field" contenteditable="false"><input type="checkbox"/> ${label}</label>&nbsp;`
    else if (v.type === 'date') html = `<span class="form-field" contenteditable="false"><input type="date" aria-label="${label}"/></span>&nbsp;`
    else if (v.type === 'select') {
      const opts = v.options.split(',').map(o => o.trim()).filter(Boolean)
      html = `<span class="form-field" contenteditable="false"><select aria-label="${label}">${(opts.length ? opts : ['Chọn…']).map(o => `<option>${escHtml(o)}</option>`).join('')}</select></span>&nbsp;`
    } else html = `<span class="form-field" contenteditable="false"><input type="text" placeholder="${label}" aria-label="${label}"/></span>&nbsp;`
    insertHtml(html)
    applyFormLock()
    flash('Đã chèn ô biểu mẫu, bấm vào ô để điền.')
  })
}
function applyFormLock() {
  editor()?.querySelectorAll('.form-field input,.form-field select').forEach(el => {
    const input = el as HTMLInputElement
    if (input.type === 'checkbox' || input.tagName === 'SELECT') input.disabled = formLocked.value
    else input.readOnly = formLocked.value
  })
}
function toggleFormLock() {
  formLocked.value = !formLocked.value
  applyFormLock()
  flash(formLocked.value ? 'Đã khóa điền biểu mẫu.' : 'Đã mở khóa điền biểu mẫu.')
}

// Chữ ký vẽ tay / ký tên chữ
let sigDrawing = false, sigLast: { x: number; y: number } | null = null
function openSignature() {
  openDialog({ title: 'Chữ ký', kind: 'signature', note: 'Vẽ chữ ký trong khung, hoặc gõ họ tên rồi bấm "Ký bằng chữ".',
    fields: [{ key: 'name', label: 'Họ tên (ký bằng chữ)', placeholder: 'Nguyễn Văn A' }],
    submitLabel: 'Chèn chữ ký vẽ tay', extraLabel: 'Ký bằng chữ' }, { name: '' }, (v, extra) => {
    if (extra) {
      const name = v.name.trim()
      if (!name) { flash('Hãy gõ họ tên để ký bằng chữ.'); return }
      insertBlocksHtml(`<p style="text-align:right;font-family:'Segoe Script','Brush Script MT',cursive;font-size:22pt">${escHtml(name)}</p><p></p>`, { fallback: 'end', caretAt: 'end' })
      return
    }
    const canvas = sigCanvas.value
    if (!canvas) return
    insertBlocksHtml(`<p style="text-align:right"><img src="${canvas.toDataURL('image/png')}" style="width:240px" alt="Chữ ký"/></p><p></p>`, { fallback: 'end', caretAt: 'end' })
    flash('Đã chèn chữ ký.')
  })
}
function sigClear() {
  const canvas = sigCanvas.value; if (!canvas) return
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'
}
function sigPos(ev: PointerEvent) {
  const rect = sigCanvas.value!.getBoundingClientRect()
  return { x: (ev.clientX - rect.left) * sigCanvas.value!.width / rect.width, y: (ev.clientY - rect.top) * sigCanvas.value!.height / rect.height }
}
function sigDown(ev: PointerEvent) { sigDrawing = true; sigLast = sigPos(ev) }
function sigMove(ev: PointerEvent) {
  if (!sigDrawing || !sigLast || !sigCanvas.value) return
  const ctx = sigCanvas.value.getContext('2d')!, pos = sigPos(ev)
  ctx.beginPath(); ctx.moveTo(sigLast.x, sigLast.y); ctx.lineTo(pos.x, pos.y); ctx.stroke()
  sigLast = pos
}
function sigUp() { sigDrawing = false; sigLast = null }

// Mã QR + công thức toán cơ bản
function qrFromSelection(){ctxMenu.value=null;const text=(window.getSelection()?.toString()||'').trim();if(!text){flash('Quét chọn nội dung trước rồi chuột phải tạo QR.');return}const src='https://api.qrserver.com/v1/create-qr-code/?size=240x240&data='+encodeURIComponent(text.slice(0,900));insertBlocksHtml(`<p style="text-align:center"><img src="${src}" style="width:150px" alt="Mã QR"/></p><p></p>`,{fallback:'end',caretAt:'end'});flash('Đã tạo QR từ nội dung đã chọn.')}
function openQr() {
  openDialog({ title: 'Chèn mã QR', fields: [{ key: 'text', label: 'Nội dung / địa chỉ', placeholder: 'https://…' }],
    submitLabel: 'Chèn mã QR' }, { text: '' }, v => {
    const text = v.text.trim(); if (!text) return
    const src = 'https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=' + encodeURIComponent(text)
    insertBlocksHtml(`<p style="text-align:center"><img src="${src}" style="width:150px" alt="Mã QR: ${escHtml(text)}"/></p><p></p>`, { fallback: 'end', caretAt: 'end' })
    flash('Đã chèn mã QR.')
  })
}
function openMath() {
  openDialog({ title: 'Công thức toán', kind: 'math', note: 'Bấm ký hiệu để chèn tại con trỏ, hoặc nhập phân số/căn ở dưới.',
    fields: [
      { key: 'num', label: 'Tử số', placeholder: 'a' },
      { key: 'den', label: 'Mẫu số', placeholder: 'b' },
      { key: 'root', label: 'Căn bậc hai của', placeholder: 'x' }],
    submitLabel: 'Chèn phân số', extraLabel: 'Chèn căn' }, { num: '', den: '', root: '' }, (v, extra) => {
    if (extra) {
      if (!v.root.trim()) { flash('Hãy nhập biểu thức dưới căn.'); return }
      insertHtml(`√<span class="math-root">${escHtml(v.root.trim())}</span>&nbsp;`)
    } else {
      if (!v.num.trim() || !v.den.trim()) { flash('Hãy nhập đủ tử số và mẫu số.'); return }
      insertHtml(`<span class="math-frac"><span>${escHtml(v.num.trim())}</span><span>${escHtml(v.den.trim())}</span></span>&nbsp;`)
    }
  })
}
function insertMathSymbol(sym: string) {
  dialog.value = null; dialogCallback = null
  restoreRange(); insertHtml(escHtml(sym) + '&nbsp;')
}

// So sánh hai phiên bản theo từ (LCS tự viết, giới hạn kích thước)
function openCompare() {
  openDialog({ title: 'So sánh với bản cũ', note: 'Dán nội dung bản cũ; phần thêm hiện xanh, phần bị xóa hiện đỏ gạch ngang.',
    fields: [{ key: 'old', label: 'Nội dung bản cũ', type: 'textarea', rows: 9 }],
    submitLabel: 'So sánh', extraLabel: 'Chèn kết quả vào cuối văn bản' }, { old: '' }, (v, extra) => {
    const oldWords = v.old.trim().split(/\s+/).filter(Boolean).slice(0, 1200)
    const newWords = (editor()?.innerText.trim() || '').split(/\s+/).filter(Boolean).slice(0, 1200)
    if (!oldWords.length || !newWords.length) { flash('Cần có cả bản cũ và nội dung hiện tại.'); return }
    const html = diffWordsHtml(oldWords, newWords)
    if (extra) {
      insertBlocksHtml(`<div class="page-break"></div><p style="text-align:center"><b>SO SÁNH PHIÊN BẢN</b></p><p>${html}</p>`, { fallback: 'end', caretAt: 'start' })
      flash('Đã chèn kết quả so sánh ở trang cuối.')
    } else {
      openDialog({ title: 'Kết quả so sánh', html: `<p class="diff-box">${html}</p>`, fields: [], submitLabel: 'Đóng' }, {}, () => {})
    }
  })
}
function diffWordsHtml(a: string[], b: string[]): string {
  const m = a.length, n = b.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0))
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--)
    dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
  let i = 0, j = 0, out = ''
  while (i < m && j < n) {
    if (a[i] === b[j]) { out += escHtml(a[i]) + ' '; i++; j++ }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { out += `<del>${escHtml(a[i])}</del> `; i++ }
    else { out += `<ins>${escHtml(b[j])}</ins> `; j++ }
  }
  while (i < m) out += `<del>${escHtml(a[i++])}</del> `
  while (j < n) out += `<ins>${escHtml(b[j++])}</ins> `
  return out
}

onMounted(() => {
  window.addEventListener('keydown', onWordAppKeydown, true)
  const el = editor()
  if (!el) return
  try {
    const saved = JSON.parse(localStorage.getItem('office-word-new-v1') || 'null')
    if (saved?.html) {
      el.innerHTML = saved.html
      docTitle.value = saved.title || docTitle.value
      paper.value = saved.paper || 'A4'
      orientation.value = saved.orientation || 'portrait'
      marginPreset.value = saved.marginPreset || 'admin'
      fontName.value = saved.fontName || 'Times New Roman'
      lineHeight.value = saved.lineHeight || 1.5
      headerText.value = saved.headerText || ''
      footerText.value = saved.footerText || ''
      columns.value = saved.columns || 1
      watermarkOn.value = !!saved.watermarkOn
      watermarkText.value = saved.watermarkText || 'BẢN NHÁP'
      watermarkOpacity.value = saved.watermarkOpacity || 12
      pageNumOn.value = saved.pageNumOn !== false
      pageNumPos.value = saved.pageNumPos || 'bottom-center'
      firstPageDifferent.value = !!saved.firstPageDifferent
      comments.value = Array.isArray(saved.comments) ? saved.comments : []
      footnotes.value = Array.isArray(saved.footnotes) ? saved.footnotes : []
    } else {
      el.innerHTML = `<p><b>VĂN BẢN MỚI</b></p><p>Bấm vào đây và bắt đầu soạn thảo. Chèn mẫu hành chính, AI viết văn bản và kiểm tra chính tả ở cột bên phải.</p>`
    }
  } catch {
    el.innerHTML = '<p>Bắt đầu soạn thảo…</p>'
  }
  document.execCommand('defaultParagraphSeparator', false, 'p')
  document.addEventListener('selectionchange', () => {
    const sel = window.getSelection()
    if (sel?.rangeCount && el.contains(sel.anchorNode)) syncSelection()
  })
  document.addEventListener('click', () => { ctxMenu.value = null; paraPop.value = false; thumbMenu.value = null; tplOpen.value = false })
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') { thumbMenu.value = null; ctxMenu.value = null; tplOpen.value = false; return }
    if (!(ev.ctrlKey || ev.metaKey) || ev.altKey || ev.shiftKey || (ev.key || '').toLowerCase() !== 'z' || !structuralUndo) return
    const t = ev.target as HTMLElement | null
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return
    if (t && el.contains(t)) return // editor tự xử lý, tránh hoàn tác hai lần
    ev.preventDefault(); undoStructural()
  })
  onInput(); { const t=el.innerText||''; wordCount.value=t.trim()?t.trim().split(/\s+/).length:0; charCount.value=t.length; charNoSpace.value=t.replace(/\s/g,'').length; paraCount.value=el.querySelectorAll('p,h1,h2,h3,h4,li,blockquote').length }
  decorateBoxes(); applyFormLock(); nextTick(() => { insertBreaksBeforeQuocHieu(); paginate(); refreshFootnotes() })
})
</script>

<style scoped>
.word-app{position:fixed;inset:0;z-index:9000;background:#e8ebf1;font-family:'Segoe UI',Arial,sans-serif;color:#1a1b23;display:flex;flex-direction:column}
.word-bar{height:48px;min-height:48px;box-sizing:border-box;background:#fff;display:flex;gap:8px;align-items:center;padding:6px 12px;flex-wrap:wrap;box-shadow:0 1px 6px #0001}
.icon-btn{width:38px;height:38px;border-radius:9px;border:1px solid #d7dde8;background:#fff;cursor:pointer;font-size:18px}
.word-title{font-family:'Segoe UI',Arial,sans-serif;font-size:14px;font-weight:600;color:#333;border:1px solid transparent;border-radius:8px;padding:7px 10px;min-width:200px}
.word-title:hover,.word-title:focus{border-color:#cbd5e1;outline:none}
.saved{font-size:12px;color:#64748b}.spacer{flex:1}
.btn{padding:8px 12px;border-radius:9px;border:1px solid #d7dde8;background:#fff;cursor:pointer;font-size:14px;display:inline-flex;align-items:center}
.btn:hover:not(:disabled){border-color:#0037b0;color:#0037b0}.btn:disabled{opacity:.65;cursor:not-allowed}
.btn.primary:disabled{opacity:1;background:#1e3a8a;border-color:#1e3a8a;color:#fff;cursor:wait}
.btn.primary{background:#0037b0;color:#fff;border-color:#0037b0}.btn.primary:hover:not(:disabled){color:#fff;background:#1d4ed8}
/* Tab nhiều file Word: + mở thêm, × đóng (giống PDF/PPT) */
.word-tabs{height:36px;background:#fff;border-bottom:1px solid #e5e5e5;display:flex;align-items:center;padding:0 8px;gap:4px;overflow-x:auto;overflow-y:hidden}
.word-tab{display:flex;align-items:center;gap:8px;height:35px;padding:0 10px;border-bottom:2px solid #4182e0;font-size:13px;color:#333;max-width:260px;flex:none;cursor:pointer;opacity:.65}
.word-tab.active{opacity:1}
.word-tab-title{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tab-close{display:grid;place-items:center;width:22px;height:22px;padding:0;line-height:1;background:none;border:none;cursor:pointer;color:#888;font-size:16px}
.tab-add{display:grid;place-items:center;width:28px;height:28px;padding:0;line-height:1;border:none;background:none;border-radius:6px;flex:none;cursor:pointer;color:#888;font-size:16px}
.tab-add:hover{background:#eef3fb;color:#4182e0}
/* Thanh điều khiển lớp cho khung/chữ ký/hộp tên neo DOCX */
.ribbon-wrap{position:relative;flex:none}
.layer-bar{position:relative;z-index:5;display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-start;background:#fff7ed;border-bottom:1px solid #fed7aa;box-shadow:none;padding:6px 12px;font-size:13px;color:#7c2d12}
.layer-bar button{padding:5px 10px;border:1px solid #fdba74;border-radius:8px;background:#fff;cursor:pointer;font-size:13px}
.layer-bar button:hover{background:#ffedd5;border-color:#f97316}
.align-tools{display:inline-flex;gap:2px;background:#fff;border:1px solid #fdba74;border-radius:9px;padding:2px}
.align-tools button{border:none;padding:4px 6px;display:grid;place-items:center}
.align-tools button:disabled{opacity:.35;cursor:not-allowed}
.align-tools svg{width:18px;height:18px;fill:none;stroke:#0037b0;stroke-width:1.7;stroke-linecap:round}
.sheet :deep(.sel-multi){outline:2px dashed #f97316;outline-offset:2px}
.sheet :deep(.docx-anchor){box-sizing:border-box;line-height:1.15;cursor:move}
.sheet :deep(.docx-anchor.sel-anchor){outline:2px dashed #0037b0;outline-offset:2px}
.sheet :deep(img.sel-multi){outline:2px dashed #0037b0;outline-offset:2px}
.sheet :deep(.locked-obj){outline:1.5px dotted #94a3b8;outline-offset:2px}
.sheet :deep(span.locked-obj)::after,.sheet :deep(p.locked-obj)::after{content:'🔒';font-size:11px;margin-left:4px;vertical-align:top}
.sheet :deep(.docx-anchor.editing-anchor){outline:2px solid #f97316;cursor:text}
.sheet :deep(.anchor-handle){position:absolute;width:10px;height:10px;background:#fff;border:2px solid #0037b0;border-radius:2px;z-index:60;box-sizing:border-box}
.sheet :deep(.handle-nw){left:-6px;top:-6px;cursor:nwse-resize}
.sheet :deep(.handle-n){left:calc(50% - 5px);top:-6px;cursor:ns-resize}
.sheet :deep(.handle-ne){right:-6px;top:-6px;cursor:nesw-resize}
.sheet :deep(.handle-e){right:-6px;top:calc(50% - 5px);cursor:ew-resize}
.sheet :deep(.handle-se){right:-6px;bottom:-6px;cursor:nwse-resize}
.sheet :deep(.handle-s){left:calc(50% - 5px);bottom:-6px;cursor:ns-resize}
.sheet :deep(.handle-sw){left:-6px;bottom:-6px;cursor:nesw-resize}
.sheet :deep(.handle-w){left:-6px;top:calc(50% - 5px);cursor:ew-resize}
.sheet :deep(.docx-anchor span){line-height:1.15}
.sheet :deep(.txbx-line){display:block;line-height:1.25;margin:0}
.ribbon-tabs{display:flex;gap:2px;background:#f1f5f9;padding:3px 10px 0}
.ribbon-tabs span{padding:5px 15px;border-radius:8px 8px 0 0;cursor:pointer;font-size:13.5px;color:#475569;white-space:nowrap}
.ribbon-tabs span.active{background:#fff;color:#0037b0;font-weight:700;box-shadow:0 -1px 5px #0001}
/* Ribbon gọn kiểu Word: tối đa 2 hàng nút nhỏ + nhãn nhóm nhỏ ở dưới */
.ribbon{display:flex;flex-wrap:wrap!important;height:auto!important;min-height:104px;gap:0;background:#fff;padding:5px 8px 2px;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;border-bottom:1px solid #e2e8f0;scrollbar-width:thin;height:104px;box-sizing:border-box;flex:none;align-items:stretch}
.ribbon-group{padding:0 10px;border-right:1px solid #e2e8f0;display:flex;flex-direction:column;flex:none;min-height:0;box-sizing:border-box}
.ribbon-group:first-child{padding-left:2px}
.ribbon-group:last-child{border-right:none}
.ribbon-row{display:flex;gap:7px;align-items:center;margin-bottom:5px;flex-wrap:nowrap;white-space:nowrap;flex:none}
.ribbon-row button,.big-btn{padding:4px 7px;border:1px solid transparent;background:none;border-radius:6px;cursor:pointer;font-size:13px;line-height:1.25;white-space:nowrap}
.ribbon-row button:hover,.big-btn:hover{background:#eef2ff;border-color:#c7d2fe}
.ribbon-row select{padding:3px 5px;border:1px solid #d7dde8;border-radius:6px;font-size:13px;max-width:150px}
.ribbon-row.big button,.ribbon-row.big .big-btn{display:flex;flex-direction:column;align-items:center;gap:1px;padding:4px 6px;font-size:12px}
.ribbon-row.big b{font-size:17px;line-height:1.15}
.ms{font-family:'Material Symbols Outlined';font-weight:400;font-style:normal;font-size:20px;line-height:1;letter-spacing:normal;text-transform:none;display:inline-block;white-space:nowrap;word-wrap:normal;direction:ltr;-webkit-font-smoothing:antialiased;font-variation-settings:'FILL' 0,'wght' 400,'GRAD' 0,'opsz' 24;vertical-align:-4px}
.ribbon-row.big .ms{font-size:24px;color:#334155}
.ribbon-row.big button:hover .ms,.ribbon-row.big .big-btn:hover .ms{color:#0037b0}
.ribbon-row button .ms{font-size:19px}
.word-bar .btn .ms,.layer-bar button .ms,.panel-btn .ms{font-size:18px;margin-right:2px}
.btn{display:inline-flex;align-items:center;gap:4px}
.ribbon-label{text-align:center;font-size:10.5px;line-height:1.35;color:#64748b;padding:2px 2px 3px;letter-spacing:.03em;margin-top:auto;white-space:nowrap;flex:none}
.b{font-weight:800}.i{font-style:italic}.u{text-decoration:underline}.s{text-decoration:line-through}.sz{color:#2b579a;font-weight:700}
.color-btn{position:relative;padding:4px 8px;border-radius:7px;cursor:pointer;font-weight:800;border-bottom:4px solid #dc2626}
.color-btn.hl{border-bottom-color:#facc15}
.color-btn input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%}
.inline{display:inline-flex;gap:6px;align-items:center;font-size:12.5px;color:#475569;white-space:nowrap}
.inline + .inline{margin-left:6px}
.find{padding:5px 7px;border:1px solid #d7dde8;border-radius:6px;width:96px;font-size:13px}
.find.wide{width:132px}
.notice-slot{height:0;position:relative;z-index:5;flex:none;background:transparent}
.notice{position:absolute;left:0;right:0;top:0;margin:0;padding:0 14px;height:32px;line-height:32px;display:block;text-align:center;background:#fef9c3;color:#713f12;font-size:13.5px;box-sizing:border-box;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.word-main{flex:1;display:flex;min-height:0}
.word-pages{width:118px;background:#f8fafc;border-right:1px solid #e2e8f0;padding:12px 10px;overflow:auto}
.pages-head{font-size:12px;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:10px}
.add-page-btn{width:100%;display:flex;align-items:center;justify-content:center;gap:4px;padding:8px 4px;margin-bottom:10px;border:1.5px dashed #93c5fd;border-radius:10px;background:#eff6ff;color:#0037b0;font-size:12.5px;font-weight:700;cursor:pointer}
.add-page-btn:hover{background:#dbeafe;border-color:#0037b0}
.add-page-btn .ms{font-size:18px}
.thumb-menu{position:fixed;z-index:9600;background:#fff;border:1px solid #d7dde8;border-radius:10px;box-shadow:0 10px 30px #0003;padding:6px;display:flex;flex-direction:column;min-width:230px}
.thumb-menu button{display:flex;align-items:center;gap:6px;padding:8px 10px;border:none;background:none;border-radius:7px;cursor:pointer;font-size:13.5px;text-align:left}
.thumb-menu button:hover{background:#eff6ff}
.thumb-menu .ms{font-size:18px;color:#0037b0}
.page-thumb{border:2px solid #e5e7eb;border-radius:10px;padding:7px;margin-bottom:10px;cursor:pointer;background:#fff}
.page-thumb.active{border-color:#0037b0}
.page-thumb{cursor:grab}
.page-thumb.dragging{opacity:.45}
.page-thumb.drag-over{border-color:#f97316;box-shadow:0 -3px 0 #f97316}
.page-num{font-size:12px;font-weight:700;color:#0037b0}
.page-sheet{position:relative;overflow:hidden;border:1px solid #e5e7eb;border-radius:4px;margin-top:5px;background:#fff}
.thumb-inner{position:absolute;top:0;left:0;transform-origin:top left;pointer-events:none;color:#111;box-sizing:border-box}
.thumb-inner :deep(p){margin:0 0 6pt}
.thumb-inner :deep(.doc-table){width:100%;border-collapse:collapse}
.thumb-inner :deep(.doc-table td){border:1px solid #475569;padding:3pt 5pt}
.thumb-inner :deep(.auto-gap){display:block;margin:0;padding:0}
.thumb-inner :deep(.page-break){height:0;margin:0}
.thumb-inner :deep(h1){font-size:20pt}.thumb-inner :deep(h2){font-size:16pt}.thumb-inner :deep(h3){font-size:14pt}
.thumb-inner :deep(.sign-table){width:100%;border-collapse:collapse;margin:10pt 0}
.thumb-inner :deep(.sign-table td){vertical-align:top}
.thumb-inner :deep(ul),.thumb-inner :deep(ol){margin:0 0 6pt;padding-left:28px}
.thumb-inner :deep(li){margin:0 0 3pt}
.thumb-inner :deep(img){max-width:100%}
.thumb-inner :deep(.float-box){position:absolute;border:1.5px solid #64748b;background:#f8fafc;padding:16px 14px 14px;box-sizing:border-box;overflow:hidden}
.thumb-inner :deep(.shape-ellipse){border-radius:50%;text-align:center;padding:28px 34px}
.thumb-inner :deep(.shape-round){border-radius:22px}
.thumb-inner :deep(.shape-rect){background:#dbeafe}
.thumb-inner :deep(.col-gap){column-span:all}
.thumb-wm{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;transform:rotate(-32deg);font-weight:800;color:#64748b33;font-size:15px;pointer-events:none}
.thumb-pgnum{position:absolute;bottom:3px;left:0;right:0;text-align:center;font-size:9px;color:#475569;pointer-events:none}
.word-stage{flex:1;min-width:0;display:flex;flex-direction:column}
.word-scroll{flex:1;min-height:0;overflow:auto;padding:22px 16px 60px;display:flex;flex-direction:column;align-items:flex-start;overflow-anchor:none;scroll-padding-top:40px}
.ruler-bar,.sheet-wrap{margin-left:auto;margin-right:auto;flex:none}
.sheet{overflow-anchor:none}
/* top:-22px để thước dính sát mép trên khung cuộn (bù padding-top 22px của .word-scroll — sticky top:0 dính ở mép content-box, cách mép trên 22px) */
.ruler-bar{position:sticky;top:-22px;z-index:30;height:26px;flex:none}
.ruler-scale{position:relative;transform-origin:top left;height:26px}
/* Thước kiểu MS Word: nền xám, số + vạch tối, dấu thụt dạng đồng hồ cát (tam giác trên + tam giác dưới chụm tại 1 điểm, chữ nhật thụt trái nằm ngay dưới) */
.ruler-tab{position:absolute;left:-20px;top:0;width:18px;height:26px;padding:0;display:flex;align-items:center;justify-content:center;background:#fff;border:1px solid #b8b8b8;border-radius:2px;cursor:pointer;box-sizing:border-box}
.ruler-tab:hover{background:#eef3fb;border-color:#93c5fd}
.ruler-tab span{display:flex}
.ruler{position:relative;width:100%;height:26px;background:linear-gradient(#ededed,#e2e2e2);border:1px solid #b8b8b8;border-bottom:1px solid #9a9a9a;font-size:10px;color:#333;box-sizing:border-box;overflow:hidden}
.ruler-margin{position:absolute;top:0;bottom:0;background:#d2d2d2;z-index:1}
.ruler-margin.lm{left:0;border-right:1px solid #a3a3a3}
.ruler-margin.rm{right:0;border-left:1px solid #a3a3a3}
.ruler-ticks{position:absolute;left:0;right:0;top:17px;bottom:0;pointer-events:none;z-index:2;background-image:repeating-linear-gradient(90deg,#4d4d4d 0 1px,transparent 1px 10mm),repeating-linear-gradient(90deg,#8a8a8a 0 1px,transparent 1px 5mm),repeating-linear-gradient(90deg,#c2c2c2 0 1px,transparent 1px 1mm);background-size:10mm 9px,5mm 6px,1mm 3px;background-repeat:repeat-x}
.ruler-num{position:absolute;top:3px;transform:translateX(-50%);z-index:3;line-height:1;pointer-events:none}
.ruler-marker{position:absolute;transform:translateX(-50%);cursor:ew-resize;z-index:5}
.ruler-marker.first{top:0;width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:9px solid #3f3f3f}
.ruler-marker.hang{top:9px;width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-bottom:9px solid #3f3f3f}
.ruler-marker.left{top:18px;width:10px;height:8px;background:#3f3f3f;border-radius:1px}
.ruler-v{position:absolute;left:-20px;top:0;width:18px;height:100%;background:#ececec;border:1px solid #b8b8b8;font-size:9px;color:#555;box-sizing:border-box;overflow:hidden}
.ruler-v span{position:absolute;left:2px;transform:translateY(-50%)}
.ruler-v::after{content:'';position:absolute;right:0;top:0;bottom:0;width:6px;pointer-events:none;background-image:repeating-linear-gradient(0deg,#666 0 1px,transparent 1px 10mm),repeating-linear-gradient(0deg,#999 0 1px,transparent 1px 5mm),repeating-linear-gradient(0deg,#c4c4c4 0 1px,transparent 1px 1mm);background-size:100% 10mm,100% 5mm,100% 1mm;background-repeat:repeat-y}
.sheet-wrap{transform-origin:top center;margin-top:6px}
.sheet{text-align:left;background-color:transparent;font-size:13pt;color:#111;outline:none;box-sizing:border-box}
.sheet :deep(p){margin:0 0 6pt;white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%}
.sheet :deep(li){overflow-wrap:anywhere}
.sheet :deep(.doc-table td){overflow-wrap:anywhere}
.sheet :deep(.doc-table tr:nth-child(-n+3) td){padding-top:2.5pt!important}
.sheet :deep(.doc-table tr:nth-child(-n+3) td p){line-height:1.18!important}
.sheet :deep(h1){font-size:20pt}.sheet :deep(h2){font-size:16pt}.sheet :deep(h3){font-size:14pt}
.sheet :deep(.doc-table){width:100%;border-collapse:collapse;margin:2pt 0}
.sheet :deep(.doc-table td){border:1px solid #475569;padding:1.5pt 5pt;vertical-align:top;box-sizing:border-box;overflow-wrap:break-word}
.sheet :deep(.doc-table td p){margin:0!important;line-height:1.15}
.sheet :deep(.sign-table td p){margin-top:0!important}
.sheet :deep(.sign-table){width:100%;border-collapse:collapse;margin:10pt 0}
.sheet :deep(.sign-table td){vertical-align:top}
.sheet :deep(.page-break){height:0;margin:0;page-break-after:always}
.sheet :deep(.auto-gap){margin:0;padding:0;user-select:none}
.sheet :deep(img){max-width:100%}
.sheet :deep(img.docx-anchor){max-width:none}
.word-panel{width:264px;flex:none;background:#fff;border-left:1px solid #e2e8f0;padding:14px;overflow-y:scroll;scrollbar-gutter:stable;overflow-wrap:break-word;word-break:normal}
.word-panel h4{margin:18px 0 9px;font-size:13px;color:#0037b0;letter-spacing:.03em}
.word-panel h4:first-child{margin-top:0}
.word-panel textarea{width:100%;box-sizing:border-box;padding:9px;border:1px solid #d7dde8;border-radius:9px;font:inherit;resize:vertical}
.panel-btn{display:flex;align-items:center;justify-content:center;gap:4px;width:100%;box-sizing:border-box;margin-top:8px;padding:10px 8px;border:none;border-radius:9px;background:#091540;color:#7dd3fc;font-weight:700;font-size:13.5px;line-height:1.2;white-space:nowrap;cursor:pointer}
.panel-btn:disabled{opacity:1;background:#1e293b;color:#bae6fd;cursor:not-allowed}
.spell-result{margin-top:9px;padding:10px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:9px;font-size:13px;white-space:pre-wrap;line-height:1.5}
.tpl{display:block;width:100%;text-align:left;margin-bottom:7px;padding:10px 12px;border:1px solid #d7dde8;border-radius:9px;background:#f8fafc;cursor:pointer;font-size:14px}
.tpl-select{position:relative;margin-bottom:7px}
.tpl-box{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;box-sizing:border-box;text-align:left;padding:10px 12px;border:1px solid #c3cede;border-radius:9px;background:#fff;cursor:pointer;font-size:14px;color:#1a1b23}
.tpl-box:hover,.tpl-box.open{border-color:#0037b0}
.tpl-box-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tpl-arrow{flex:none;color:#475569;transition:transform .15s}
.tpl-box.open .tpl-arrow{transform:rotate(180deg)}
.tpl-dropdown{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:60;padding:8px;border:1px solid #d7dde8;border-radius:10px;background:#fff;box-shadow:0 10px 28px rgba(15,23,42,.16);max-height:340px;overflow-y:auto}
.tpl-dropdown .tpl{margin-bottom:5px}
.tpl-dropdown .tpl:last-child{margin-bottom:0}
.find.wide.tpl-search{width:100%;margin-bottom:7px;box-sizing:border-box}
.sheet :deep(mark.find-hl){background:#fde047;color:inherit;border-radius:2px}
.status-btn{border:1px solid #d7dde8;background:#fff;border-radius:6px;padding:3px 10px;cursor:pointer;font-size:13px;color:#475569}
.version-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid #eef2f7;font-size:13px}
.shortcut-row{display:flex;gap:10px;align-items:center;padding:5px 0;font-size:14px}
.shortcut-row kbd{background:#f1f5f9;border:1px solid #cbd5e1;border-radius:5px;padding:2px 8px;font-size:12px;min-width:140px;text-align:center;font-family:inherit}
.tpl:hover{border-color:#0037b0;color:#0037b0}
.panel-note{font-size:12px;color:#64748b;line-height:1.55}
.word-status{min-height:32px;background:#fff;border-top:1px solid #e2e8f0;display:flex;gap:22px;align-items:center;padding:4px 14px;font-size:13px;color:#475569;flex-wrap:wrap}
.print-head,.print-foot{display:none}
.print-wm{display:none}
.hint{font-size:12px;color:#64748b}
.mini-num{width:62px;box-sizing:border-box;padding:4px 3px 4px 7px;border:1px solid #d7dde8;border-radius:6px;font-size:13px}
.ribbon-row button.on{background:#dbeafe;border-color:#93c5fd;color:#0037b0;font-weight:700}
.mini-btn{padding:4px 9px;border:1px solid #d7dde8;background:#fff;border-radius:7px;cursor:pointer;font-size:12.5px;margin-right:5px}
.comment-card{border:1px solid #e2e8f0;border-left:4px solid #facc15;border-radius:9px;padding:9px 11px;margin-bottom:8px;cursor:pointer;font-size:13.5px}
.comment-card.active{background:#fefce8;border-color:#facc15}
.comment-card p{margin:5px 0 8px;white-space:pre-wrap}
.sheet-wrap{position:relative}
.sheet{position:relative;z-index:0;isolation:isolate}
.page-overlay{position:absolute;top:0;left:50%;transform:translateX(-50%);pointer-events:none;z-index:20}
.pg-head,.pg-foot{position:absolute;text-align:center;font-size:11pt;color:#555;font-family:'Times New Roman',serif}
.pg-num{position:absolute;font-size:12pt;color:#333;font-family:'Times New Roman',serif}
.pg-fn{position:absolute;z-index:50;background:#fff;border-top:1.5px solid #475569;padding:4px 2px 2px;min-height:22px;max-height:64px;overflow:hidden;font-size:10.5pt;color:#111;font-family:'Times New Roman',serif;line-height:1.35}
.wm{position:absolute;left:50%;transform:translate(-50%,-50%) rotate(-32deg);font-size:64pt;font-weight:800;color:#64748b;white-space:nowrap;letter-spacing:.04em;font-family:'Segoe UI',Arial,sans-serif}
.sheet :deep(.col-gap){column-span:all}
.sheet :deep(.toc){border:1px solid #e2e8f0;border-radius:8px;padding:14px 20px;margin:0 0 12pt;background:#fff}
.sheet :deep(.toc-title){text-align:center;font-size:16pt;margin:0 0 10pt}
.sheet :deep(.toc-row){display:flex;align-items:baseline;gap:6px;margin:0 0 4pt;cursor:pointer}
.sheet :deep(.toc-row:hover){color:#0037b0}
.sheet :deep(.toc-dots){flex:1;border-bottom:2px dotted #94a3b8}
.sheet :deep(.toc-l2){padding-left:22px}.sheet :deep(.toc-l3){padding-left:44px}
.sheet :deep(.fn-ref){color:#0037b0;cursor:pointer;font-weight:700}
.sheet :deep(.comment-mark){background:#fef08a;border-bottom:2px solid #eab308;cursor:pointer}
.sheet :deep(.comment-mark.active){background:#fde047}
.sheet :deep(.bookmark){font-size:11pt;cursor:default}
.sheet :deep(.float-box){cursor:move;position:absolute;border:1.5px solid #64748b;background:#f8fafc;padding:16px 14px 14px;box-sizing:border-box;z-index:2;overflow:hidden}
.sheet :deep(.shape-ellipse){border-radius:50%;text-align:center;padding:28px 34px}
.sheet :deep(.shape-round){border-radius:22px}
.sheet :deep(.shape-rect){background:#dbeafe}
.sheet :deep(.box-handle){position:absolute;top:0;left:0;right:0;height:15px;background:#e2e8f0;color:#64748b;font-size:11px;line-height:15px;text-align:center;cursor:move;user-select:none}
.sheet :deep(.box-resize){position:absolute;right:0;bottom:0;width:16px;height:16px;cursor:nwse-resize;background:linear-gradient(135deg,transparent 50%,#94a3b8 50%)}
.sheet :deep(img.sel-img){outline:2.5px solid #2563eb;outline-offset:2px}
.sheet :deep(ul),.sheet :deep(ol){margin:0 0 6pt;padding-left:28px}
.sheet :deep(li){margin:0 0 3pt}

.align-icon{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;vertical-align:middle}
.ribbon{position:relative}
.ribbon .hint{white-space:normal;max-width:380px;line-height:1.35;overflow-wrap:break-word}
.ribbon .hint-box{display:block;max-width:300px}
.table-picker{position:absolute;top:192px;left:12px;z-index:60;background:#fff;border:1px solid #cbd5e1;border-radius:10px;box-shadow:0 14px 36px #0f172a33;padding:10px}
.picker-title{font-size:13px;font-weight:700;color:#0037b0;margin-bottom:7px;text-align:center}
.picker-row{display:flex;gap:3px;margin-bottom:3px}
.picker-cell{width:20px;height:20px;border:1px solid #cbd5e1;border-radius:3px;background:#fff;cursor:pointer;padding:0}
.picker-cell.on{background:#bfdbfe;border-color:#2563eb}
.ai-preview{position:absolute;top:198px;right:16px;z-index:70;width:min(620px,92vw);background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;padding:12px 14px;box-shadow:0 14px 36px #0f172a33}
.ai-preview p{white-space:pre-wrap;line-height:1.55;margin:8px 0;max-height:180px;overflow:auto}
.para-pop{position:fixed;z-index:80;width:280px;box-sizing:border-box;background:#fff;border:1px solid #cbd5e1;border-radius:12px;box-shadow:0 16px 40px #0f172a33;padding:12px 14px}
.para-pop-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:14px;color:#0037b0}
.para-pop-head button{border:none;background:none;font-size:18px;cursor:pointer;color:#64748b;padding:0 4px}
.find-panel{position:fixed;right:24px;z-index:80;width:340px;box-sizing:border-box;background:#fff;border:1px solid #cbd5e1;border-radius:12px;box-shadow:0 16px 40px #0f172a33;padding:12px 14px}
.find-panel-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-size:14px;color:#0037b0}
.find-panel-head button{border:none;background:none;font-size:18px;cursor:pointer;color:#64748b;padding:0 4px}
.find-field{display:flex;align-items:center;gap:8px;margin-bottom:8px;font-size:13px;color:#334155}
.find-field .find{flex:1;width:auto;min-width:0}
.find-actions{display:flex;gap:6px;align-items:center;margin:10px 0 8px;flex-wrap:wrap}
.find-actions button{padding:5px 9px;border:1px solid transparent;background:none;border-radius:6px;cursor:pointer;font-size:13px;line-height:1.25;white-space:nowrap}
.find-actions button:hover{background:#eef2ff;border-color:#c7d2fe}
.find-opts{display:flex;gap:14px}
@media print{.find-panel{display:none!important}}
.para-field{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:13px;color:#334155;margin:8px 0;white-space:nowrap}
.para-field select{padding:4px 6px;border:1px solid #d7dde8;border-radius:6px;font-size:13px;max-width:150px}
.para-hint{margin:10px 0 0;font-size:12px;color:#94a3b8}
.ctx-menu{position:fixed;z-index:10000;background:#fff;border:1px solid #cbd5e1;border-radius:10px;box-shadow:0 16px 40px #0f172a33;padding:6px;min-width:210px}
.ctx-menu button{display:block;width:100%;text-align:left;padding:8px 11px;border:none;background:none;border-radius:7px;cursor:pointer;font-size:14px}
.ctx-menu button:hover{background:#eef2ff;color:#0037b0}
.dialog-backdrop{position:fixed;inset:0;z-index:10001;background:#0f172a66;display:flex;align-items:center;justify-content:center;padding:18px}
.dialog-card{background:#fff;border-radius:16px;box-shadow:0 24px 60px #0005;padding:22px;width:min(620px,100%);max-height:90vh;overflow:auto}
.dialog-card h3{margin:0 0 10px;font-size:19px;color:#091540}
.dialog-field{display:block;font-size:14px;color:#334155;margin:12px 0}
.dialog-field input,.dialog-field textarea,.dialog-field select{display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:10px 12px;border:1px solid #cbd5e1;border-radius:9px;font:inherit}
.dialog-actions{display:flex;gap:9px;justify-content:flex-end;margin-top:18px;flex-wrap:wrap}
.dialog-html{line-height:1.6}
.pdf-check-card{width:min(720px,100%)}
.pdf-issue-list{list-style:none;margin:14px 0 0;padding:0;max-height:52vh;overflow:auto;display:grid;gap:9px}
.pdf-issue-list li{border:1px solid #e2e8f0;border-left:5px solid #f59e0b;border-radius:10px;padding:10px 12px;background:#fffbeb;line-height:1.5}
.pdf-issue-list li.error{border-left-color:#dc2626;background:#fef2f2}
.pdf-issue-list b{display:block;color:#7f1d1d;font-size:14px}
.pdf-issue-list li.warning b{color:#92400e}
.pdf-issue-list span{display:block;margin-top:2px;color:#334155;font-size:13.5px;overflow-wrap:anywhere}
.diff-box del{color:#dc2626;background:#fee2e2}
.diff-box ins{color:#16a34a;background:#dcfce7;text-decoration:underline}
.sig-canvas{width:100%;height:180px;border:1.5px dashed #94a3b8;border-radius:10px;touch-action:none;background:#fff}
.math-grid{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}
.math-grid button{min-width:42px;padding:8px;border:1px solid #d7dde8;border-radius:8px;background:#f8fafc;cursor:pointer;font-size:17px}
.sheet :deep(.form-field input[type=text]),.sheet :deep(.form-field input[type=date]),.sheet :deep(.form-field select){font:inherit;padding:3px 8px;border:1px solid #94a3b8;border-radius:6px;background:#fffbeb;min-width:150px}
.sheet :deep(.form-field input[type=checkbox]){width:17px;height:17px;vertical-align:-3px}
.sheet :deep(.math-frac){display:inline-flex;flex-direction:column;text-align:center;vertical-align:middle;margin:0 3px;line-height:1.15}
.sheet :deep(.math-frac>span:first-child){border-bottom:1.5px solid currentColor;padding:0 6px}
.sheet :deep(.math-root){border-top:1.5px solid currentColor;padding:0 3px}
.sheet :deep(del){color:#dc2626;background:#fee2e2}
.sheet :deep(ins){color:#16a34a;background:#dcfce7}
@media print{.ctx-menu,.dialog-backdrop,.table-picker,.ai-preview{display:none!important}}

@media(max-width:900px){
  .word-pages,.word-panel{display:none}.saved{display:none}.word-title{min-width:130px}
  .ribbon-group{padding:0 8px}
}
@media print{
  .word-app{position:static;background:#fff}
  .word-bar,.ribbon-tabs,.ribbon,.notice,.word-pages,.word-panel,.word-status,.ruler-bar,.ruler{display:none!important}
  .word-main,.word-scroll{display:block;overflow:visible;padding:0}
  .sheet-wrap{transform:none!important}
  .sheet{filter:none;background:none!important;width:auto!important;min-height:auto!important;padding:0!important}
  .sheet :deep(.auto-gap){height:0!important;page-break-after:always;break-after:page}
  .sheet :deep(mark.find-hl){background:transparent!important}
  .sheet :deep(.page-break){page-break-after:always;break-after:page}
  .print-head{display:block;text-align:center;font-size:11pt;color:#555}
  .print-foot{display:block;text-align:center;font-size:11pt;color:#555}
  .page-overlay{display:none}
  .print-wm{display:block;position:fixed;top:45%;left:50%;transform:translate(-50%,-50%) rotate(-32deg);font-size:64pt;font-weight:800;color:#64748b;white-space:nowrap}
  .sheet :deep(.box-handle),.sheet :deep(.box-resize){display:none}
  .sheet :deep(.comment-mark){background:none;border-bottom:none}
  @page{size:A4;margin:18mm 16mm 18mm 28mm}
}

/* Icon Trang chủ đồng nhất toàn Office: nút xanh nổi bật, cùng icon nhà/cỡ/màu/vị trí đầu thanh trên */
.home-btn.icon-btn{width:31px;height:31px;flex:none;display:grid;place-items:center;padding:0;border:1px solid #1559b8;border-radius:9px;background:#1559b8;color:#fff;cursor:pointer;box-shadow:none}
.home-btn.icon-btn:hover{background:#0f47a0;border-color:#0f47a0;color:#fff}
.home-btn.icon-btn .ms{font-family:'Material Symbols Outlined';font-weight:400;font-style:normal;font-size:22px;line-height:1;letter-spacing:normal;text-transform:none;display:inline-block;white-space:nowrap;direction:ltr;-webkit-font-smoothing:antialiased;font-variation-settings:'FILL' 1,'wght' 500,'GRAD' 0,'opsz' 24}
/* Header đồng bộ chiều cao 48px như trang PPT/Slide */
.word-bar{height:48px;min-height:48px;box-sizing:border-box;align-items:center;padding:0 12px;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}
.word-bar .btn{white-space:nowrap}

/* Tên file cạnh icon home đồng bộ font/màu/size như trang PPT: Segoe UI 14px, đậm 600, màu #333 */
.word-title{font-family:'Segoe UI',Arial,sans-serif;font-size:14px;font-weight:600;color:#333}
.dialog-card button{line-height:1.4}.math-grid button,.dialog-html button{min-width:44px;min-height:44px;margin:3px}
</style>
