<template>
<div class="landing">
<section class="hero-wrap">
<nav class="topnav"><button class="brand" @click="$emit('home')"><span>P</span>Office Tiếng Việt</button><div class="links"><a href="#pdf-tools">12 công cụ PDF</a></div><button class="open" @click="$emit('open')">Mở ứng dụng</button></nav>
<div class="hero">
<div><div class="badge">📕 BỘ CÔNG CỤ PDF TRỰC TUYẾN</div><h1>Xử lý, chuyển đổi và ký PDF <span>ngay trên web</span></h1><p>Chuyển Word sang PDF, gộp tệp, tách trang, ký tên và tóm tắt bằng AI miễn phí — xử lý trực tiếp trên trình duyệt.</p></div>
<div class="drop" @click="$emit('open')"><b>● Bấm để vào trình PDF</b><div class="box"><div class="up">⬆</div><h3>Mở trình xử lý PDF</h3><p>Trong đó chọn file PDF, hoặc bấm Word → PDF để chuyển file Word</p><button>Mở trình PDF</button></div><small>✓ Xử lý cục bộ trên trình duyệt · Không lưu trữ máy chủ</small></div>
</div>
</section>
<section class="tools" id="pdf-tools">
<small class="eye">12 CÔNG CỤ CHUYÊN BIỆT</small><h2>Mọi thao tác PDF bạn cần</h2>
<div class="grid">
<button v-for="t in tools" :key="t[0]" @click="$emit('open')"><span class="material-symbols-outlined">{{t[1]}}</span><h3>{{t[0]}}</h3><p>{{t[2]}}</p></button>
</div>
</section>
<footer><span>Huỳnh Anh Khoa</span><span>Office Tiếng Việt</span></footer>
</div>
</template>
<script lang="ts" setup>
defineEmits<{ (e:'home'):void; (e:'open'):void }>()
const tools=[['Word sang PDF','article','Chọn file .docx, chuyển thành PDF giữ dấu tiếng Việt.'],['Ảnh sang PDF','image','Tạo PDF từ ảnh JPG, PNG và các ảnh khác.'],['PDF sang ảnh','slideshow','Xuất từng trang PDF thành ảnh PNG.'],['Trích xuất chữ','table_chart','Lấy toàn bộ chữ trong PDF ra file văn bản.'],['Gộp nhiều tệp PDF','call_merge','Ghép nhiều tài liệu thành một tệp hoàn chỉnh.'],['Tách trang PDF','content_cut','Tách mỗi trang thành một file PDF riêng.'],['Xoay & sắp xếp trang','rotate_right','Kéo thả đổi thứ tự, xoay hoặc xóa trang.'],['Chỉnh sửa & tô sáng','edit_note','Sửa dòng chữ, thêm text, gắn link, tô sáng.'],['Nén dung lượng PDF','compress','Tối ưu file và báo rõ dung lượng trước/sau.'],['Ký tên & đóng dấu','draw','Chèn tên ký và đóng dấu mờ lên trang.'],['Tìm, thay & che chữ','lock','Tìm chữ, thay chữ và che nội dung nhạy cảm.'],['Tóm tắt PDF bằng AI','auto_awesome','Đọc tài liệu, tóm tắt và trả lời câu hỏi.']]
</script>
<style lang="scss" scoped>
.landing{position:fixed;inset:0;z-index:9500;overflow:auto;scrollbar-gutter:stable;background:#faf8ff;color:#1a1b23;font-family:'Segoe UI',Arial,sans-serif}
.hero-wrap{background:#091540;color:#fff;padding:0 0 64px;background-image:linear-gradient(rgba(56,189,248,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(56,189,248,.08) 1px,transparent 1px);background-size:48px 48px}
.topnav{width:100%;max-width:1152px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;padding:20px 32px}
.brand{display:flex;align-items:center;gap:10px;font-weight:800;background:none;border:0;color:#fff;cursor:pointer;font-size:16px}.brand span{width:36px;height:36px;border-radius:10px;background:#0037b0;display:flex;align-items:center;justify-content:center}
.links{display:flex;gap:30px}.links a{color:#b8c7f0;text-decoration:none}
.open{border:0;background:#38bdf8;color:#091540;font-weight:800;padding:11px 22px;border-radius:999px;cursor:pointer}
.hero{width:100%;max-width:1152px;margin:40px auto 0;padding:0 32px;display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center}
.badge{display:inline-block;border:1px solid #253d8f;background:#11225e;color:#38bdf8;padding:8px 14px;border-radius:999px;font-size:12px;font-weight:800}
.hero h1{font-size:52px;line-height:1.12;font-weight:700;margin:22px 0 16px}.hero h1 span{color:#38bdf8}
.hero p{color:#b8c7f0;line-height:1.6;font-size:17px}
.drop{background:#11225e;border:1px solid #253d8f;border-radius:22px;padding:20px;cursor:pointer}
.box{border:2px dashed #253d8f;background:#091540;border-radius:16px;padding:36px;text-align:center;margin:16px 0}
.up{width:56px;height:56px;margin:0 auto;border-radius:50%;background:#11225e;color:#38bdf8;display:flex;align-items:center;justify-content:center;font-size:24px}
.box button{border:0;background:#38bdf8;color:#091540;font-weight:800;padding:13px 24px;border-radius:999px;cursor:pointer}
.tools{width:100%;max-width:1152px;margin:0 auto;padding:60px 32px}.eye{color:#0037b0;font-weight:800;font-size:12px;letter-spacing:.1em}
.tools h2{font-size:32px;margin:8px 0 26px}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.grid button{text-align:left;border:1px solid #c4c5d7;background:#fff;border-radius:24px;padding:24px;min-height:180px;cursor:pointer;color:#1a1b23}
.grid button:hover{border-color:#0037b0}.grid .material-symbols-outlined{font-family:"Material Symbols Outlined";display:inline-flex;width:40px;height:40px;align-items:center;justify-content:center;background:#dce1ff;color:#0037b0;border-radius:12px;font-size:20px}.grid h3{margin:14px 0 8px}.grid p{color:#434655;line-height:1.55}
footer{background:#091540;color:#b8c7f0;display:flex;justify-content:space-between;padding:18px max(32px,calc((100% - 1152px)/2 + 32px));font-size:12px}
@media(max-width:900px){.hero-wrap{padding:0 0 44px}.topnav,.hero{padding-left:24px;padding-right:24px}.links{display:none}.hero{grid-template-columns:1fr}.hero h1{font-size:38px}.grid{grid-template-columns:1fr}.tools{padding:44px 24px}footer{flex-direction:column;gap:6px;padding-left:24px;padding-right:24px}}
</style>
