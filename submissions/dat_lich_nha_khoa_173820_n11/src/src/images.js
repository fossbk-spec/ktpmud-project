// Mọi ảnh của web nằm trong public/img. Muốn đổi ảnh: thay file cùng tên và định dạng, hoặc sửa đường dẫn ở đây.
export const IMG = {
  logo: '/img/logo.png',
  hero: '/img/hero.jpg',
  login: '/img/dang-nhap.jpg',
  rooms: ['/img/phong-1.jpg', '/img/phong-2.jpg'],
  doctors: ['/img/phong-1.jpg', '/img/phong-2.jpg', '/img/bs-3.webp', '/img/bs-4.webp'],
  group: slug => `/img/dv-${slug}.webp`,
}
