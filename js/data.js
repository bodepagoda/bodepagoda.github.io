/* ------------------------------------------------------------------
   Trang tự tính buổi thứ Tư gần nhất, tuần nào cũng dùng được.
   Chỉ cần sửa file này khi: có tuần nghỉ, đổi giờ, đổi địa chỉ, đổi video.
   Sửa một lần ở đây là mọi chỗ trên trang đổi theo.
   Giờ viết '19:00' hay '19h30' đều được. Ngày viết 'năm-tháng-ngày'.
------------------------------------------------------------------- */
window.CHUA = {
  // Địa chỉ. Riêng các dòng chỉ đường (metro, trường gần chùa) nằm trong index.html.
  diaChi: { so: '77', ngo: 'ngõ 136 Cầu Diễn', thon: 'thôn Ngọa Long', thanhPho: 'Hà Nội' },

  // Đường dẫn cho mọi nút Chỉ đường: mở thẳng ghim "Chùa Bồ Đề Ngọa Long" trên Google Maps.
  // Để trống thì nút tự tìm theo địa chỉ ở trên.
  banDo: 'https://www.google.com/maps/search/?api=1&query=Ch%C3%B9a%20B%E1%BB%93%20%C4%90%E1%BB%81%20Ng%E1%BB%8Da%20Long&query_place_id=ChIJ0xRtbPpUNDERrOJ2ZGXOLz4',

  tiktok: 'https://www.tiktok.com/@bode_pagoda',

  // Cách liên hệ, hiện ở phần chỉ đường và chân trang. Để trống thì trang không hiện.
  // Ví dụ: zalo: '0900 000 000' (hoặc đường dẫn nhóm Zalo), facebook: 'https://www.facebook.com/ten-trang'
  // goi: những người nhận điện thoại. Đổi người thì sửa dòng, ai thôi trực thì xoá dòng đó.
  lienHe: {
    zalo: '',
    facebook: '',
    goi: [
      { ten: 'Mẫn Chiếu Hân', so: '0966 142 198' },
      { ten: 'Đăng Nhân Trí', so: '0899 639 210' },
      { ten: 'Hoà Ân Thái', so: '0366 213 147' }
    ]
  },

  // Buổi tu tập hằng tuần. Giữ thu: 3 (thứ Tư), vì lời mời trên trang đều viết "thứ Tư".
  buoiTu: { thu: 3, batDau: '19:00', ketThuc: '21:30' },

  // Các mốc khác trong phần "Một tối ở chùa có gì?".
  // Giờ tụng kinh và giờ ra về tự lấy theo batDau và ketThuc ở trên.
  motToi: { tanHoc: '17:00', toiCong: '18:00', anNhe: '19:50', ngoiThien: '20:00', ngoiLai: '20:40' },

  // Tuần nào chùa nghỉ thì thêm ngày vào đây, trang tự nhảy sang tuần kế tiếp.
  // Ví dụ: ngayNghi: ['2027-02-03', '2027-02-10'],
  ngayNghi: [],

  // Video nổi bật: id là dãy số ở cuối đường dẫn video, anh là ảnh bìa trong thư mục anh/
  video: [
    { id: '7691156430405242130', ten: 'Nơi chữa lành 0đ giữa Hà Nội', xem: 'Hơn 870K', anh: 'v-an-nhe' },
    { id: '7672613356515118344', ten: 'Quý thầy giải đáp chuyện người trẻ', xem: 'Hơn 490K', anh: 'den-long-nho' },
    { id: '7703781049444142344', ten: 'Buổi tối thứ Tư của giới trẻ', xem: 'Hơn 280K', anh: 'v-bat-den' },
    { id: '7689696585969667346', ten: 'Bảy giờ sáng, về chùa công quả', xem: 'Hơn 110K', anh: 'v-cong-qua' },
    { id: '7665186177892338962', ten: 'Chỉ đường tới chùa Bồ Đề', xem: 'Hơn 100K', anh: 'v-chong-chong' }
  ]
};
