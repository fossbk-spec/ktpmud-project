// Nội dung giới thiệu từng nhóm dịch vụ Nha khoa Ngọc Diệu (bản rút gọn cho vừa khung ảnh).
// Mỗi ý trong `why` viết dạng "Tiêu đề: giải thích ngắn", phần trước dấu ":" sẽ được in đậm.
// Muốn sửa một nhóm, sửa trực tiếp theo tên nhóm bên dưới.
const base = {
  intro: 'Cập nhật phần giới thiệu về dịch vụ này: dịch vụ gồm những gì, phù hợp với ai và quy trình thực hiện.',
  why: ['Cập nhật lý do nên chọn dịch vụ (1)', 'Cập nhật lý do nên chọn dịch vụ (2)', 'Cập nhật lý do nên chọn dịch vụ (3)'],
}

export const serviceInfo = {
  'cay-ghep-implant': {
    intro: 'Phục hồi răng mất bằng trụ Titanium đặt vào xương hàm, gắn mão sứ thẩm mỹ bên trên. Sử dụng trụ chính hãng Hàn Quốc (Biotem, OSSTEM) và Thụy Sỹ (NEODENT).',
    why: [
      'Ăn nhai như răng thật: Trụ bám chắc vào xương hàm, chịu lực tốt, ăn uống thoải mái.',
      'Ngăn tiêu xương hàm: Giữ mật độ xương tự nhiên, tránh hóp má và xô lệch răng kế cận.',
      'Bảo tồn răng thật: Không cần mài hai răng khỏe bên cạnh như làm cầu răng sứ.',
      'Bền lâu dài: Trụ chính hãng cùng chăm sóc đúng cách cho tuổi thọ bền vững.',
    ],
  },
  'dieu-tri-rang-nguoi-lon': {
    intro: 'Xử lý triệt để tổn thương sâu trong răng như viêm tủy, răng chết tủy hay điều trị tủy lại, bằng vật liệu sinh học hiện đại (như Bioceramic) giúp làm sạch và niêm phong kín ống tủy.',
    why: [
      'Hết đau nhanh: Loại bỏ mô tủy viêm, sinh hoạt bình thường ngay sau điều trị.',
      'Giữ răng thật: Bảo tồn thân và chân răng thay vì phải nhổ bỏ.',
      'Ngừa biến chứng: Trám bít sạch ống tủy, ngăn áp xe và viêm quanh chóp.',
      'Phác đồ theo từng răng: Răng 1 chân, nhiều chân hay chưa đóng chóp đều có hướng xử lý riêng.',
    ],
  },
  'dieu-tri-rang-tre-em': {
    intro: 'Chăm sóc nha khoa chuyên biệt cho răng sữa và răng hỗn hợp: hàn răng sâu bằng Fuji, điều trị tủy, nhổ răng sữa bôi tê hoặc tiêm tê, thực hiện nhẹ nhàng để bé hợp tác thoải mái.',
    why: [
      'Răng vĩnh viễn mọc đúng chỗ: Giữ răng sữa khỏe đến kỳ thay răng, hạn chế mọc lệch, chen chúc.',
      'Nhẹ nhàng, không sợ hãi: Kỹ thuật gây tê êm ái giúp bé yên tâm khi đến phòng khám.',
      'Vật liệu an toàn: Fuji và Composite chuyên dụng, hỗ trợ ngừa sâu răng tái phát.',
      'Phát hiện sớm lệch khớp cắn: Theo dõi lộ trình thay răng và can thiệp kịp thời.',
    ],
  },
  'han-rang': {
    intro: 'Dùng Composite quang trùng hợp hoặc Fuji 9 để bù phần răng khuyết do sâu, sứt mẻ, mòn cổ răng, hoặc che tủy bảo tồn.',
    why: [
      'Đẹp tự nhiên: Composite cao cấp có màu sắc tiệp với men răng thật.',
      'Nhanh gọn: Thường chỉ một lần hẹn, khoảng 15–30 phút.',
      'Ngừa sâu lan vào tủy: Bịt kín lỗ sâu, hết ê buốt khi ăn đồ nóng, lạnh, chua, ngọt.',
      'Tiết kiệm, ít xâm lấn: Bảo tồn mô răng khỏe mà vẫn bền chắc khi ăn nhai.',
    ],
  },
  'phuc-hinh-rang-su-co-dinh': {
    intro: 'Bọc mão sứ hoặc làm cầu răng sứ cho răng nhiễm màu nặng, sứt mẻ lớn, răng đã điều trị tủy hoặc mất vài răng. Đa dạng dòng sứ, từ sứ kim loại Ni-Cr đến toàn sứ Zirconia.',
    why: [
      'Nụ cười đẹp hơn: Khắc phục răng ố vàng, xỉn màu, sứt mẻ chỉ sau vài ngày.',
      'Ăn nhai chắc khỏe: Răng sứ chế tác theo dấu hàm, chịu lực tốt.',
      'Bảo vệ cùi răng: Bao kín răng đã điều trị tủy hoặc vỡ lớn, tránh nứt gãy.',
      'Lành tính với nướu: Toàn sứ Zirconia không kim loại, không gây đen viền nướu.',
    ],
  },
  'tieu-phau': {
    intro: 'Các can thiệp ngoại khoa trong miệng: nhổ răng cửa, răng hàm, chân răng, răng khôn mọc lệch hoặc nhiều chân, và phẫu thuật tạo hình điều trị cười hở lợi.',
    why: [
      'Xử lý trọn vẹn răng khôn: Ngừa viêm lợi trùm, sâu răng số 7 và xô lệch hàm.',
      'Đường cười hài hòa: Phẫu thuật cười hở lợi cho tỷ lệ nướu – răng cân đối.',
      'An toàn, vô khuẩn: Dụng cụ và phòng tiểu phẫu theo quy trình kiểm soát nhiễm khuẩn nghiêm ngặt.',
      'Lành thương nhanh: Kỹ thuật tinh tế, có máy hỗ trợ như Piezotome, giảm sang chấn mô mềm.',
    ],
  },
  'phuc-hinh-rang-thao-lap': {
    intro: 'Hàm giả tháo lắp được để vệ sinh hằng ngày, phù hợp người mất nhiều răng hoặc mất toàn hàm, hoặc làm hàm giữ khoảng tạm thời trong lúc chờ phục hình cố định.',
    why: [
      'Chi phí hợp lý: Phương án tiết kiệm nhất cho người mất nhiều răng.',
      'Không cần phẫu thuật: Không xâm lấn xương hàm, an toàn cho người có bệnh nền.',
      'Dễ vệ sinh: Tháo ra làm sạch sau mỗi bữa ăn, hạn chế viêm nướu.',
      'Gia cố chắc chắn: Có tùy chọn gia cố lưới kim loại, tăng độ bền, giảm cộm.',
    ],
  },
  'chinh-nha': {
    intro: 'Nắn chỉnh răng hô, móm, khấp khểnh, thưa kẽ về đúng vị trí bằng mắc cài kim loại chất lượng cao từ Đức và 3M Mỹ, kết hợp khí cụ hàm chức năng cho trẻ em hoặc mini vít tăng neo.',
    why: [
      'Nụ cười đều, góc nghiêng hài hòa: Răng thẳng hàng, khít kẽ, cân đối môi – cằm.',
      'Khớp cắn chuẩn: Giảm áp lực khớp thái dương hàm, hạn chế mòn men răng.',
      'Bền vững lâu dài: Khí cụ chính hãng cho lực kéo ổn định, rút ngắn thời gian điều trị.',
      'Dễ vệ sinh hơn: Răng đều ít góc khuất, ngừa sâu răng và viêm nha chu.',
    ],
  },
  'tay-trang-dinh-da': {
    intro: 'Làm trắng răng không xâm lấn bằng đèn Plasma tại phòng khám hoặc máng tẩy cá nhân tại nhà, kết hợp đính đá thẩm mỹ để tạo điểm nhấn cho nụ cười.',
    why: [
      'Trắng sáng sau 45–60 phút: Máy Plasma hoạt hóa thuốc tẩy, làm trắng đều từ sâu trong ngà răng.',
      'Linh hoạt: Chọn tẩy nhanh tại phòng khám hoặc tự duy trì bằng máng tẩy tại nhà.',
      'An toàn cho men răng: Nồng độ hoạt chất kiểm soát chuẩn y khoa, hạn chế ê buốt.',
      'Điểm nhấn cá tính: Đính đá bằng keo chuyên dụng, bám chắc mà không khoan men răng.',
    ],
  },
  'lay-cao-rang-danh-bong': {
    intro: 'Chăm sóc răng miệng định kỳ: lấy cao răng trên và dưới nướu bằng sóng siêu âm, đánh bóng bề mặt răng, điều trị viêm lợi bằng máng thuốc và thuốc bôi đặc trị.',
    why: [
      'Ngừa viêm lợi, chảy máu chân răng: Loại bỏ ổ vi khuẩn trong cao răng, nguyên nhân gây tụt lợi, lung lay răng.',
      'Hơi thở thơm mát: Làm sạch mảng bám và vi khuẩn gây mùi.',
      'Răng trơn láng: Đánh bóng giúp hạn chế bám màu và làm chậm tái bám cao răng.',
      'Trị dứt điểm viêm lợi: Máng thuốc giúp thuốc thấm trực tiếp vào mô nướu viêm.',
    ],
  },
  'thuoc-ve-sinh-rang-mieng': {
    intro: 'Đơn thuốc sau thủ thuật (kháng sinh, giảm đau, chống viêm 3 hoặc 5 ngày) cùng thiết bị chăm sóc răng tại nhà như máy tăm nước Procare A13 và kem đánh răng bảo vệ men.',
    why: [
      'Lành thương an toàn: Thuốc kê đúng liều, kiểm soát nhiễm khuẩn, giảm sưng đau sau nhổ răng, tiểu phẫu.',
      'Vệ sinh sạch hơn tại nhà: Máy tăm nước làm sạch sâu kẽ răng, nhất là khi niềng, bọc sứ, cấy Implant.',
      'Chính hãng, bác sĩ khuyên dùng: Đúng thiết bị và hoạt chất theo tình trạng răng nướu.',
      'Tiện lợi: Nhận thuốc và dụng cụ ngay tại phòng khám sau buổi khám.',
    ],
  },
  'chup-x-quang': {
    intro: 'Chẩn đoán hình ảnh kỹ thuật số: CT ConeBeam 3D, phim toàn cảnh Panorama, phim sọ nghiêng Cephalo và phim sọ thẳng, phục vụ chẩn đoán cho mọi chuyên khoa.',
    why: [
      'Thấy rõ tổn thương ẩn: Phát hiện răng khôn mọc ngầm, nang chân răng, mật độ xương, đường đi dây thần kinh.',
      'Nền tảng lập phác đồ niềng: Cephalo và Panorama giúp đo chính xác góc răng – xương hàm.',
      'Liều tia X thấp: Kỹ thuật số thế hệ mới giảm tối đa bức xạ.',
      'Có kết quả ngay: Hình ảnh hiển thị tại chỗ, bác sĩ tư vấn trực quan và điều trị ngay trong buổi hẹn.',
    ],
  },
}

// Nối tên nhóm trong code (slug trong priceList.js) với tên nhóm ở trên
const slugAliases = {
  implant: 'cay-ghep-implant',
  'nguoi-lon': 'dieu-tri-rang-nguoi-lon',
  'tre-em': 'dieu-tri-rang-tre-em',
  'su-co-dinh': 'phuc-hinh-rang-su-co-dinh',
  'thao-lap': 'phuc-hinh-rang-thao-lap',
  'tay-trang': 'tay-trang-dinh-da',
  'cao-rang': 'lay-cao-rang-danh-bong',
  thuoc: 'thuoc-ve-sinh-rang-mieng',
  'x-quang': 'chup-x-quang',
}

export const infoOf = slug => ({ ...base, ...serviceInfo[slugAliases[slug] || slug] })
