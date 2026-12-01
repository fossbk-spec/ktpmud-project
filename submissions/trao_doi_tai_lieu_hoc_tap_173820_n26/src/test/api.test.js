// Chạy: npm test   (Node >= 20, không cần cài thêm thư viện)
// Test khởi động server thật ở cổng riêng, dùng CSDL + thư mục ảnh tạm nên KHÔNG đụng dữ liệu thật.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const PORT = 3100 + Math.floor(Math.random() * 500);
const BASE = `http://127.0.0.1:${PORT}`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "campusshelf-test-"));
let server;

async function api(method, url, { body, token } = {}) {
  const res = await fetch(BASE + url, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch {}
  return { status: res.status, data };
}
const register = async (name, email) => {
  const r = await api("POST", "/api/auth/register", { body: { name, email, password: "matkhau123" } });
  assert.equal(r.status, 201);
  return r.data.token;
};

// Như register() nhưng trả cả token lẫn id người dùng.
const registerFull = async (name, email) => {
  const r = await api("POST", "/api/auth/register", { body: { name, email, password: "matkhau123" } });
  assert.equal(r.status, 201);
  return { token: r.data.token, id: r.data.user.id };
};
let adminTokenCache;   // đăng nhập admin một lần, tránh chạm giới hạn đăng nhập
const loginAdmin = async () => adminTokenCache ??= (await api("POST", "/api/auth/login", { body: { email: "admin.test@example.com", password: "admin12345" } })).data.token;
const mk = (token, body) => api("POST", "/api/listings", { token, body: { mode: "Tặng", ...body } });
const future = () => new Date(Date.now() + 86400000).toISOString();
// Server giới hạn 20 lượt đăng ký/IP, nên các test dùng chung một cặp chủ sách + người nhận (đăng ký 1 lần, mỗi test tạo tài liệu mới).
let pool;
async function makeExchange(tag, { fresh = false } = {}) {
  let owner, buyer;
  if (fresh) { owner = await registerFull("Chủ " + tag, `owner.${tag}@example.com`); buyer = await registerFull("Nhận " + tag, `buyer.${tag}@example.com`); }
  else {
    pool ??= { owner: await registerFull("Chủ Chung", "owner.shared@example.com"), buyer: await registerFull("Nhận Chung", "buyer.shared@example.com") };
    ({ owner, buyer } = pool);
  }
  const listing = (await api("POST", "/api/listings", { token: owner.token, body: { title: "Sách " + tag, mode: "Tặng" } })).data;
  const ex = (await api("POST", "/api/exchanges", { token: buyer.token, body: { listing_id: listing.id } })).data;
  return { owner, buyer, listing, ex };
}

before(async () => {
  server = spawn(process.execPath, [path.join(__dirname, "..", "server.js")], {
    env: {
      ...process.env, PORT: String(PORT),
      DB_PATH: path.join(tmp, "test.db"), UPLOAD_DIR: path.join(tmp, "uploads"),
      EMAIL_VERIFICATION: "off", GEMINI_API_KEY: "", REG_LIMIT: "1000", ALLOWED_EMAIL_DOMAINS: "*", DEMO_MODE: "true", ADMIN_EMAIL: "admin.test@example.com", ADMIN_PASSWORD: "admin12345",
    },
    stdio: "ignore",
  });
  for (let i = 0; i < 50; i++) {   // chờ server sẵn sàng (tối đa ~10 giây)
    try { if ((await fetch(BASE + "/api/health")).ok) return; } catch {}
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error("Server không khởi động được");
});
after(async () => {
  if (server) { server.kill(); await new Promise(r => server.once("exit", r)); }   // chờ server tắt hẳn để Windows nhả file CSDL
  try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
});

test("health check", async () => {
  const r = await api("GET", "/api/health");
  assert.equal(r.status, 200);
  assert.equal(r.data.ok, true);
});

test("đăng ký, đăng nhập, từ chối sai mật khẩu và email trùng", async () => {
  await register("Nguyễn Test", "login.test@example.com");
  const ok = await api("POST", "/api/auth/login", { body: { email: "login.test@example.com", password: "matkhau123" } });
  assert.equal(ok.status, 200);
  assert.ok(ok.data.token);
  const bad = await api("POST", "/api/auth/login", { body: { email: "login.test@example.com", password: "saimatkhau" } });
  assert.equal(bad.status, 401);
  const dup = await api("POST", "/api/auth/register", { body: { name: "Trùng", email: "login.test@example.com", password: "matkhau123" } });
  assert.equal(dup.status, 409);
});

test("API cần đăng nhập trả 401 khi không có token", async () => {
  assert.equal((await api("GET", "/api/me")).status, 401);
});

test("đăng tài liệu rồi tìm thấy; thiếu tên bị từ chối", async () => {
  const token = await register("Người Đăng", "owner1.test@example.com");
  const created = await api("POST", "/api/listings", { token, body: { title: "Giải tích 1 Test", course: "MI1111", mode: "Tặng" } });
  assert.equal(created.status, 201);
  const found = await api("GET", "/api/listings?q=" + encodeURIComponent("Giải tích 1 Test"));
  assert.ok(found.data.some(l => l.title === "Giải tích 1 Test"));
  const bad = await api("POST", "/api/listings", { token, body: { title: "" } });
  assert.equal(bad.status, 400);
});

test("luồng trao đổi: gửi yêu cầu → chấp nhận → hoàn tất; chặn gửi trùng và tự gửi cho mình", async () => {
  const owner = await register("Chủ Sách", "owner2.test@example.com");
  const buyer = await register("Người Nhận", "buyer2.test@example.com");
  const listing = (await api("POST", "/api/listings", { token: owner, body: { title: "Vật lý đại cương Test", mode: "Tặng" } })).data;

  assert.equal((await api("POST", "/api/exchanges", { token: owner, body: { listing_id: listing.id } })).status, 400);
  const ex = await api("POST", "/api/exchanges", { token: buyer, body: { listing_id: listing.id, message: "Cho mình xin nhé" } });
  assert.equal(ex.status, 201);
  assert.equal((await api("POST", "/api/exchanges", { token: buyer, body: { listing_id: listing.id } })).status, 409);

  assert.equal((await api("PATCH", `/api/exchanges/${ex.data.id}`, { token: buyer, body: { status: "Đã chấp nhận" } })).status, 403);   // người nhận không được tự chấp nhận
  assert.equal((await api("PATCH", `/api/exchanges/${ex.data.id}`, { token: owner, body: { status: "Đã chấp nhận" } })).status, 200);
  assert.equal((await api("PATCH", `/api/exchanges/${ex.data.id}`, { token: owner, body: { status: "Đã hoàn tất" } })).status, 200);
});

test("phân quyền: sinh viên không vào được /api/admin, admin thì vào được", async () => {
  const student = await register("Sinh Viên", "student3.test@example.com");
  assert.equal((await api("GET", "/api/admin/users", { token: student })).status, 403);
  const adminLogin = await api("POST", "/api/auth/login", { body: { email: "admin.test@example.com", password: "admin12345" } });
  assert.equal(adminLogin.status, 200);
  assert.equal((await api("GET", "/api/admin/users", { token: adminLogin.data.token })).status, 200);
});

test("từ chối và hủy yêu cầu trao đổi; không xử lý lại yêu cầu đã xử lý", async () => {
  const a = await makeExchange("tuchoi");
  assert.equal((await api("PATCH", `/api/exchanges/${a.ex.id}`, { token: a.owner.token, body: { status: "Đã từ chối" } })).status, 200);
  assert.equal((await api("PATCH", `/api/exchanges/${a.ex.id}`, { token: a.owner.token, body: { status: "Đã chấp nhận" } })).status, 409);   // đã xử lý rồi

  const b = await makeExchange("huy");
  assert.equal((await api("PATCH", `/api/exchanges/${b.ex.id}`, { token: b.owner.token, body: { status: "Đã hủy" } })).status, 403);       // chủ sách không được hủy hộ
  assert.equal((await api("PATCH", `/api/exchanges/${b.ex.id}`, { token: b.buyer.token, body: { status: "Đã hủy" } })).status, 200);       // người gửi hủy được khi còn chờ
});

test("chat: gửi tin, người kia đọc được, tin trống bị từ chối, người ngoài không vào được", async () => {
  const x = await makeExchange("chat");
  const conv = await api("POST", "/api/conversations", { token: x.buyer.token, body: { exchange_id: x.ex.id } });
  assert.equal(conv.status, 201);
  const key = conv.data.key;
  assert.equal((await api("POST", `/api/messages/${key}`, { token: x.buyer.token, body: { content: "Chào bạn, sách còn không?" } })).status, 201);
  assert.equal((await api("POST", `/api/messages/${key}`, { token: x.buyer.token, body: { content: "   " } })).status, 400);
  const read = await api("GET", `/api/messages/${key}`, { token: x.owner.token });
  assert.equal(read.status, 200);
  assert.ok(read.data.some(m => m.content === "Chào bạn, sách còn không?"));
  const outsider = await register("Người Ngoài", "outsider.chat@example.com");
  assert.equal((await api("GET", `/api/messages/${key}`, { token: outsider })).status, 404);
});

test("đánh giá sao: chỉ sau khi hoàn tất, 1–5 sao, mỗi người một lần, điểm uy tín cập nhật", async () => {
  const x = await makeExchange("review", { fresh: true });
  const review = (token, stars) => api("POST", "/api/reviews", { token, body: { exchange_id: x.ex.id, stars, comment: "ok" } });
  assert.equal((await review(x.buyer.token, 5)).status, 409);   // chưa hoàn tất
  await api("PATCH", `/api/exchanges/${x.ex.id}`, { token: x.owner.token, body: { status: "Đã chấp nhận" } });
  await api("PATCH", `/api/exchanges/${x.ex.id}`, { token: x.owner.token, body: { status: "Đã hoàn tất" } });
  assert.equal((await review(x.buyer.token, 6)).status, 400);  // sai số sao
  const ok = await review(x.buyer.token, 4);
  assert.equal(ok.status, 201);
  assert.equal(ok.data.rating, 4);
  assert.equal(ok.data.review_count, 1);
  assert.equal((await review(x.buyer.token, 5)).status, 409);  // đánh giá lần hai
  const me = await api("GET", "/api/me", { token: x.owner.token });
  assert.equal(me.data.rating, 4);
});

test("sửa, ẩn, xóa tài liệu: chỉ chủ bài được phép", async () => {
  const owner = await registerFull("Chủ Bài", "owner.edit@example.com");
  const other = await register("Người Khác", "other.edit@example.com");
  const item = (await api("POST", "/api/listings", { token: owner.token, body: { title: "Bài để sửa", mode: "Tặng" } })).data;
  const url = `/api/listings/${item.id}`;

  assert.equal((await api("PATCH", url, { token: other, body: { title: "Bị sửa trộm" } })).status, 403);
  const edited = await api("PATCH", url, { token: owner.token, body: { title: "Bài đã sửa" } });
  assert.equal(edited.status, 200);
  assert.equal(edited.data.title, "Bài đã sửa");

  assert.equal((await api("PATCH", url, { token: owner.token, body: { status: "Đã ẩn" } })).status, 200);
  const list = await api("GET", "/api/listings?q=" + encodeURIComponent("Bài đã sửa"));
  assert.ok(!list.data.some(l => l.id === item.id));            // bài ẩn không hiện công khai

  assert.equal((await api("DELETE", url, { token: other })).status, 403);
  assert.equal((await api("DELETE", url, { token: owner.token })).status, 200);
  assert.equal((await api("PATCH", url, { token: owner.token, body: { title: "Sau khi xóa" } })).status, 404);
});

test("báo cáo vi phạm: admin gỡ bài thì bài biến khỏi danh sách; không xử lý báo cáo hai lần", async () => {
  const owner = await register("Chủ Vi Phạm", "owner.report@example.com");
  const reporter = await register("Người Báo Cáo", "reporter.report@example.com");
  const item = (await api("POST", "/api/listings", { token: owner, body: { title: "Bài vi phạm Test", mode: "Tặng" } })).data;

  assert.equal((await api("POST", "/api/reports", { token: reporter, body: { listing_id: item.id, reason: "" } })).status, 400);
  const rep = await api("POST", "/api/reports", { token: reporter, body: { listing_id: item.id, reason: "Nội dung không phù hợp" } });
  assert.equal(rep.status, 201);
  assert.equal((await api("POST", "/api/reports", { token: reporter, body: { listing_id: item.id, reason: "Báo lại" } })).status, 409);   // báo trùng khi đang xử lý

  assert.equal((await api("PATCH", `/api/admin/reports/${rep.data.id}`, { token: reporter, body: { action: "remove" } })).status, 403);   // sinh viên không xử lý được
  const admin = await loginAdmin();
  assert.equal((await api("PATCH", `/api/admin/reports/${rep.data.id}`, { token: admin, body: { action: "remove" } })).status, 200);
  assert.equal((await api("PATCH", `/api/admin/reports/${rep.data.id}`, { token: admin, body: { action: "dismiss" } })).status, 409);
  const list = await api("GET", "/api/listings?q=" + encodeURIComponent("Bài vi phạm Test"));
  assert.ok(!list.data.some(l => l.id === item.id));
});

test("admin khóa tài khoản: phiên cũ bị hủy, không đăng nhập được; mở khóa thì đăng nhập lại được", async () => {
  const user = await registerFull("Bị Khóa", "locked.user@example.com");
  const admin = await loginAdmin();
  assert.equal((await api("PATCH", `/api/admin/users/${user.id}`, { token: admin, body: { status: "locked" } })).status, 200);
  assert.equal((await api("GET", "/api/me", { token: user.token })).status, 401);   // token cũ hết hiệu lực
  const login = await api("POST", "/api/auth/login", { body: { email: "locked.user@example.com", password: "matkhau123" } });
  assert.equal(login.status, 403);
  assert.equal((await api("PATCH", `/api/admin/users/${user.id}`, { token: admin, body: { status: "active" } })).status, 200);
  assert.equal((await api("POST", "/api/auth/login", { body: { email: "locked.user@example.com", password: "matkhau123" } })).status, 200);
});

test("giới hạn đăng nhập sai: nhiều lần sai liên tiếp thì bị chặn (429)", async () => {
  await register("Thử Sai", "ratelimit.test@example.com");
  let blocked = false;
  for (let i = 0; i < 15 && !blocked; i++) {
    const r = await api("POST", "/api/auth/login", { body: { email: "ratelimit.test@example.com", password: "saimatkhau" } });
    if (r.status === 429) blocked = true;
  }
  assert.ok(blocked, "Sau tối đa 15 lần sai phải bị chặn");
});

// ======================= Mở rộng: xác thực & hồ sơ =======================

test("đăng ký: dữ liệu sai bị từ chối (tên ngắn, email sai, mật khẩu ngắn, mã SV sai)", async () => {
  const reg = body => api("POST", "/api/auth/register", { body });
  assert.equal((await reg({ name: "A", email: "v1@example.com", password: "matkhau123" })).status, 400);
  assert.equal((await reg({ name: "Tên Hợp Lệ", email: "khong-phai-email", password: "matkhau123" })).status, 400);
  assert.equal((await reg({ name: "Tên Hợp Lệ", email: "v3@example.com", password: "123" })).status, 400);
  assert.equal((await reg({ name: "Tên Hợp Lệ", email: "v4@example.com", password: "matkhau123", student_code: "12 34" })).status, 400);
});

test("đăng xuất: token bị hủy ngay", async () => {
  const token = await register("Đăng Xuất", "logout.t@example.com");
  assert.equal((await api("GET", "/api/me", { token })).status, 200);
  assert.equal((await api("POST", "/api/auth/logout", { token })).status, 200);
  assert.equal((await api("GET", "/api/me", { token })).status, 401);
});

test("hồ sơ: cập nhật tên/khoa/SĐT, ẩn SĐT, từ chối dữ liệu sai", async () => {
  const token = await register("Hồ Sơ", "profile.t@example.com");
  const ok = await api("PATCH", "/api/me", { token, body: { name: "Tên Mới", faculty: "CNTT", phone: "0912345678", phone_hidden: true } });
  assert.equal(ok.status, 200);
  assert.equal(ok.data.name, "Tên Mới");
  assert.equal(ok.data.faculty, "CNTT");
  assert.equal(ok.data.phone_hidden, true);
  assert.equal((await api("PATCH", "/api/me", { token, body: { phone: "abc" } })).status, 400);
  assert.equal((await api("PATCH", "/api/me", { token, body: { name: "A" } })).status, 400);
  assert.equal((await api("PATCH", "/api/me", { token, body: { student_code: "!!" } })).status, 400);
  assert.equal((await api("GET", "/api/me", { token })).data.name, "Tên Mới");   // dữ liệu lỗi không làm hỏng hồ sơ
});

test("đổi mật khẩu: sai mật khẩu cũ / mật khẩu mới ngắn bị từ chối; đổi xong dùng mật khẩu mới", async () => {
  const email = "pw.t@example.com";
  const token = await register("Đổi Mật Khẩu", email);
  assert.equal((await api("POST", "/api/me/password", { token, body: { current: "sai-mat-khau", next: "matkhaumoi1" } })).status, 400);
  assert.equal((await api("POST", "/api/me/password", { token, body: { current: "matkhau123", next: "123" } })).status, 400);
  assert.equal((await api("POST", "/api/me/password", { token, body: { current: "matkhau123", next: "matkhaumoi1" } })).status, 200);
  assert.equal((await api("GET", "/api/me", { token })).status, 200);   // phiên hiện tại được giữ
  assert.equal((await api("POST", "/api/auth/login", { body: { email, password: "matkhau123" } })).status, 401);
  assert.equal((await api("POST", "/api/auth/login", { body: { email, password: "matkhaumoi1" } })).status, 200);
});

test("trang đánh giá công khai của người dùng", async () => {
  const u = await registerFull("Có Đánh Giá", "pubreview.t@example.com");
  const ok = await api("GET", `/api/users/${u.id}/reviews`);
  assert.equal(ok.status, 200);
  assert.equal(ok.data.user.id, u.id);
  assert.ok(Array.isArray(ok.data.reviews));
  assert.equal((await api("GET", "/api/users/999999/reviews")).status, 404);
});

// ======================= Mở rộng: tài liệu =======================

test("tìm kiếm & lọc: hình thức, giá tối đa, loại, tình trạng, điểm hẹn, sắp xếp theo giá", async () => {
  const t = await register("Người Lọc", "filter.t@example.com");
  const course = "MH-LOC-77";
  const a = (await mk(t, { title: "Giáo trình lọc A", mode: "Bán", price: 100000, category: "Giáo trình", course, location: "Cổng Parabol" })).data;
  const b = (await mk(t, { title: "Sách lọc B", mode: "Bán", price: 50000, category: "Sách tham khảo", course })).data;
  const c = (await mk(t, { title: "Tặng lọc C", mode: "Tặng", price: 999, condition: "Rất tốt", course })).data;
  assert.equal(c.price, 0);   // không phải "Bán" thì giá luôn về 0
  const q = extra => api("GET", `/api/listings?course=${encodeURIComponent(course)}${extra}`).then(r => r.data);
  assert.equal((await q("")).length, 3);
  assert.deepEqual((await q("&mode=" + encodeURIComponent("Bán"))).map(l => l.id).sort(), [a.id, b.id].sort());
  const cheap = await q("&max_price=60000");
  assert.ok(cheap.some(l => l.id === b.id) && cheap.some(l => l.id === c.id) && !cheap.some(l => l.id === a.id));
  assert.deepEqual((await q("&category=" + encodeURIComponent("Sách tham khảo"))).map(l => l.id), [b.id]);
  assert.deepEqual((await q("&condition=" + encodeURIComponent("Rất tốt"))).map(l => l.id), [c.id]);
  assert.deepEqual((await q("&location=" + encodeURIComponent("Cổng Parabol"))).map(l => l.id), [a.id]);
  const prices = (await q("&sort=price_asc")).map(l => l.price);
  assert.deepEqual(prices, [...prices].sort((x, y) => x - y));
});

test("sắp xếp theo khoảng cách GPS: có trường distance và tăng dần", async () => {
  const t = await register("Người GPS", "gps.t@example.com");
  const course = "MH-GPS-88";
  await mk(t, { title: "GPS gần", course, location: "Cổng Parabol" });
  await mk(t, { title: "GPS xa", course, location: "KTX Bách khoa" });
  const r = await api("GET", `/api/listings?course=${course}&sort=near&lat=21.0034&lng=105.8431`);
  assert.equal(r.status, 200);
  assert.equal(r.data.length, 2);
  assert.ok(r.data.every(l => typeof l.distance === "number"));
  assert.ok(r.data[0].distance <= r.data[1].distance);
  assert.equal(r.data[0].title, "GPS gần");
});

test("đăng tài liệu: dữ liệu không hợp lệ bị từ chối", async () => {
  const t = await register("Nhập Sai", "badlisting.t@example.com");
  assert.equal((await mk(t, { title: "X", category: "Loại bậy" })).status, 400);
  assert.equal((await mk(t, { title: "X", condition: "Tình trạng bậy" })).status, 400);
  assert.equal((await mk(t, { title: "X", mode: "Hình thức bậy" })).status, 400);
  assert.equal((await mk(t, { title: "X", mode: "Bán", price: -5 })).status, 400);
  assert.equal((await mk(t, { title: "X", mode: "Bán", price: 999999999999 })).status, 400);
  assert.equal((await api("POST", "/api/listings", { body: { title: "Không token" } })).status, 401);
});

test("xem chi tiết & bài ẩn: người lạ không thấy, chủ bài thấy; mine=1 cần đăng nhập", async () => {
  const owner = await register("Chủ Ẩn", "hidden.owner@example.com");
  const other = await register("Người Lạ", "hidden.other@example.com");
  const item = (await mk(owner, { title: "Bài sẽ ẩn" })).data;
  assert.equal((await api("GET", `/api/listings/${item.id}`)).status, 200);
  await api("PATCH", `/api/listings/${item.id}`, { token: owner, body: { status: "Đã ẩn" } });
  assert.equal((await api("GET", `/api/listings/${item.id}`)).status, 404);
  assert.equal((await api("GET", `/api/listings/${item.id}`, { token: other })).status, 404);
  assert.equal((await api("GET", `/api/listings/${item.id}`, { token: owner })).status, 200);
  assert.equal((await api("GET", "/api/listings?mine=1")).status, 401);
  assert.ok((await api("GET", "/api/listings?mine=1", { token: owner })).data.some(l => l.id === item.id));
  assert.equal((await api("GET", "/api/listings/999999")).status, 404);
  // hiện lại
  await api("PATCH", `/api/listings/${item.id}`, { token: owner, body: { status: "Đang tìm chủ mới" } });
  assert.equal((await api("GET", `/api/listings/${item.id}`)).status, 200);
});

test("admin kiểm duyệt tài liệu: gỡ, chủ bài không tự sửa được, khôi phục", async () => {
  const owner = await register("Chủ Bị Gỡ", "modl.owner@example.com");
  const item = (await mk(owner, { title: "Bài bị admin gỡ" })).data;
  const admin = await loginAdmin();
  assert.equal((await api("PATCH", `/api/admin/listings/${item.id}`, { token: owner, body: { status: "Đã gỡ" } })).status, 403);   // không phải admin
  assert.equal((await api("PATCH", `/api/admin/listings/${item.id}`, { token: admin, body: { status: "Trạng thái bậy" } })).status, 400);
  assert.equal((await api("PATCH", `/api/admin/listings/${item.id}`, { token: admin, body: { status: "Đã gỡ" } })).status, 200);
  assert.equal((await api("PATCH", `/api/listings/${item.id}`, { token: owner, body: { title: "Cố sửa" } })).status, 403);
  assert.ok(!(await api("GET", "/api/listings?q=" + encodeURIComponent("Bài bị admin gỡ"))).data.some(l => l.id === item.id));
  assert.ok((await api("GET", "/api/admin/listings", { token: admin })).data.some(l => l.id === item.id));
  assert.equal((await api("PATCH", `/api/admin/listings/${item.id}`, { token: admin, body: { status: "Đang tìm chủ mới" } })).status, 200);
  assert.ok((await api("GET", "/api/listings?q=" + encodeURIComponent("Bài bị admin gỡ"))).data.some(l => l.id === item.id));
});

// ======================= Mở rộng: nhu cầu tìm tài liệu =======================

test("nhu cầu tìm tài liệu: đăng, liệt kê, đóng; người khác không đóng hộ; có tài liệu khớp thì được báo", async () => {
  const seeker = await register("Người Tìm", "seeker.t@example.com");
  const other = await register("Người Khác", "seeker.other@example.com");
  assert.equal((await api("POST", "/api/requests", { token: seeker, body: { title: "" } })).status, 400);
  const need = await api("POST", "/api/requests", { token: seeker, body: { title: "Cần Tài Liệu Zeta Test", course: "ZETA1" } });
  assert.equal(need.status, 201);
  const id = need.data.id;
  assert.ok((await api("GET", "/api/requests")).data.some(r => r.id === id));
  assert.equal((await api("PATCH", `/api/requests/${id}`, { token: other, body: { status: "Đã đóng" } })).status, 403);
  assert.equal((await api("PATCH", `/api/requests/${id}`, { token: seeker, body: { status: "Trạng thái bậy" } })).status, 400);
  assert.equal((await api("PATCH", "/api/requests/999999", { token: seeker, body: { status: "Đã đóng" } })).status, 404);

  // Người khác đăng đúng tài liệu đang được tìm -> người tìm nhận thông báo.
  await mk(other, { title: "Cần Tài Liệu Zeta Test", course: "ZETA1" });
  const unread = await api("GET", "/api/unread", { token: seeker });
  assert.ok(unread.data.notifications >= 1);

  assert.equal((await api("PATCH", `/api/requests/${id}`, { token: seeker, body: { status: "Đã đóng" } })).status, 200);
  assert.ok(!(await api("GET", "/api/requests")).data.some(r => r.id === id));
});

// ======================= Mở rộng: yêu cầu trao đổi =======================

test("gửi yêu cầu: tài liệu không tồn tại (404), bị ẩn (409), trạng thái sai (400), người ngoài không xử lý được (404)", async () => {
  const x = await makeExchange("kiemtra");
  const outsider = await register("Người Ngoài Yêu Cầu", "outsider.ex@example.com");
  assert.equal((await api("POST", "/api/exchanges", { token: x.buyer.token, body: { listing_id: 999999 } })).status, 404);
  const hidden = (await mk(x.owner.token, { title: "Bài ẩn không xin được" })).data;
  await api("PATCH", `/api/listings/${hidden.id}`, { token: x.owner.token, body: { status: "Đã ẩn" } });
  assert.equal((await api("POST", "/api/exchanges", { token: x.buyer.token, body: { listing_id: hidden.id } })).status, 409);
  assert.equal((await api("PATCH", `/api/exchanges/${x.ex.id}`, { token: x.owner.token, body: { status: "Trạng thái bậy" } })).status, 400);
  assert.equal((await api("PATCH", `/api/exchanges/${x.ex.id}`, { token: outsider, body: { status: "Đã chấp nhận" } })).status, 404);
  assert.equal((await api("PATCH", `/api/exchanges/${x.ex.id}`, { token: x.owner.token, body: { status: "Đã hoàn tất" } })).status, 409);   // chưa chấp nhận mà hoàn tất
  const mine = await api("GET", "/api/exchanges", { token: x.buyer.token });
  assert.equal(mine.status, 200);
  const found = mine.data.find(e => e.id === x.ex.id);
  assert.equal(found.status, "Chờ phản hồi");
  assert.equal(found.listing_title, "Sách kiemtra");
});

test("hoàn tất giao dịch: tài liệu thành 'Đã trao đổi', yêu cầu của người khác tự bị đóng, không xin thêm được", async () => {
  const x = await makeExchange("hoantat");
  const third = await registerFull("Người Thứ Ba", "third.t@example.com");
  const ex3 = (await api("POST", "/api/exchanges", { token: third.token, body: { listing_id: x.listing.id } })).data;
  await api("PATCH", `/api/exchanges/${x.ex.id}`, { token: x.owner.token, body: { status: "Đã chấp nhận" } });
  await api("PATCH", `/api/exchanges/${x.ex.id}`, { token: x.owner.token, body: { status: "Đã hoàn tất" } });
  const thirds = (await api("GET", "/api/exchanges", { token: third.token })).data;
  assert.equal(thirds.find(e => e.id === ex3.id).status, "Đã từ chối");
  assert.equal((await api("GET", `/api/listings/${x.listing.id}`)).data.status, "Đã trao đổi");
  const late = await registerFull("Người Đến Muộn", "late.t@example.com");
  assert.equal((await api("POST", "/api/exchanges", { token: late.token, body: { listing_id: x.listing.id } })).status, 409);
});

test("số điện thoại chỉ lộ cho đối phương sau khi chấp nhận và khi không ẩn", async () => {
  const x = await makeExchange("sdt");
  await api("PATCH", "/api/me", { token: x.buyer.token, body: { phone: "0987654321", phone_hidden: false } });
  const phoneSeenByOwner = async () => (await api("GET", "/api/exchanges", { token: x.owner.token })).data.find(e => e.id === x.ex.id).counterpart_phone;
  assert.equal(await phoneSeenByOwner(), "");                       // chưa chấp nhận
  await api("PATCH", `/api/exchanges/${x.ex.id}`, { token: x.owner.token, body: { status: "Đã chấp nhận" } });
  assert.equal(await phoneSeenByOwner(), "0987654321");             // đã chấp nhận + không ẩn
  await api("PATCH", "/api/me", { token: x.buyer.token, body: { phone_hidden: true } });
  assert.equal(await phoneSeenByOwner(), "");                       // bật ẩn lại
  await api("PATCH", "/api/me", { token: x.buyer.token, body: { phone: "", phone_hidden: false } });   // trả về trạng thái sạch cho các test sau
});

// ======================= Mở rộng: hẹn gặp =======================

test("hẹn gặp: chỉ khi đã chấp nhận, kiểm tra thời gian/địa điểm, bên kia xác nhận, hủy, người ngoài bị chặn", async () => {
  const x = await makeExchange("hengap");
  const outsider = await register("Người Ngoài Hẹn", "outsider.meet@example.com");
  const propose = (token, body) => api("POST", `/api/exchanges/${x.ex.id}/meetings`, { token, body });
  assert.equal((await propose(x.buyer.token, { meeting_time: future(), location_name: "Thư viện" })).status, 409);   // chưa chấp nhận
  await api("PATCH", `/api/exchanges/${x.ex.id}`, { token: x.owner.token, body: { status: "Đã chấp nhận" } });

  assert.equal((await propose(x.buyer.token, { meeting_time: "không phải ngày", location_name: "Thư viện" })).status, 400);
  assert.equal((await propose(x.buyer.token, { meeting_time: new Date(Date.now() - 3600000).toISOString(), location_name: "Thư viện" })).status, 400);   // quá khứ
  assert.equal((await propose(x.buyer.token, { meeting_time: future(), location_name: "A" })).status, 400);
  assert.equal((await propose(outsider, { meeting_time: future(), location_name: "Thư viện" })).status, 404);

  const m = await propose(x.buyer.token, { meeting_time: future(), location_name: "Thư viện Tạ Quang Bửu" });
  assert.equal(m.status, 201);
  const mid = m.data.id, patch = (token, status) => api("PATCH", `/api/meetings/${mid}`, { token, body: { status } });
  assert.equal((await patch(x.buyer.token, "Đã xác nhận")).status, 403);   // người đề xuất không tự xác nhận
  assert.equal((await patch(outsider, "Đã xác nhận")).status, 404);
  assert.equal((await patch(x.owner.token, "Trạng thái bậy")).status, 400);
  assert.equal((await patch(x.owner.token, "Đã xác nhận")).status, 200);
  assert.equal((await patch(x.owner.token, "Đã xác nhận")).status, 409);  // đã xử lý
  assert.equal((await patch(x.owner.token, "Đã hủy")).status, 200);       // đã xác nhận vẫn hủy được
  assert.equal((await patch(x.owner.token, "Đã hủy")).status, 409);
});

// ======================= Mở rộng: chat, thông báo =======================

test("mở hội thoại từ tài liệu: không nhắn cho chính mình, tài liệu không có thì 404; tin chưa đọc được đếm rồi xóa khi đọc", async () => {
  const x = await makeExchange("chat2");
  assert.equal((await api("POST", "/api/conversations", { token: x.owner.token, body: { listing_id: x.listing.id } })).status, 400);
  assert.equal((await api("POST", "/api/conversations", { token: x.buyer.token, body: { listing_id: 999999 } })).status, 404);
  const key = (await api("POST", "/api/conversations", { token: x.buyer.token, body: { listing_id: x.listing.id } })).data.key;
  await api("POST", `/api/messages/${key}`, { token: x.buyer.token, body: { content: "Tin thứ nhất" } });
  await api("POST", `/api/messages/${key}`, { token: x.buyer.token, body: { content: "Tin thứ hai" } });
  const before = (await api("GET", "/api/conversations", { token: x.owner.token })).data.find(c => c.key === key);
  assert.equal(before.unread, 2);
  assert.equal(before.last_message, "Tin thứ hai");
  assert.ok((await api("GET", "/api/unread", { token: x.owner.token })).data.messages >= 2);
  await api("GET", `/api/messages/${key}`, { token: x.owner.token });   // mở hội thoại = đã đọc
  const after = (await api("GET", "/api/conversations", { token: x.owner.token })).data.find(c => c.key === key);
  assert.equal(after.unread, 0);
});

test("thông báo: có thông báo khi nhận yêu cầu, 'đọc tất cả' đưa số chưa đọc về 0", async () => {
  const x = await makeExchange("thongbao");
  const unread = async () => (await api("GET", "/api/unread", { token: x.owner.token })).data.notifications;
  assert.ok((await unread()) >= 1);
  assert.ok((await api("GET", "/api/notifications", { token: x.owner.token })).data.length >= 1);
  assert.equal((await api("POST", "/api/notifications/read-all", { token: x.owner.token })).status, 200);
  assert.equal(await unread(), 0);
  assert.equal((await api("GET", "/api/notifications")).status, 401);
});

// ======================= Mở rộng: báo cáo & quản trị =======================

test("báo cáo: tài liệu không tồn tại, báo cáo chung (không gắn bài), thao tác admin không hợp lệ", async () => {
  const reporter = await register("Người Báo Cáo 2", "reporter2.t@example.com");
  const admin = await loginAdmin();
  assert.equal((await api("POST", "/api/reports", { token: reporter, body: { listing_id: 999999, reason: "Lý do" } })).status, 404);
  const general = await api("POST", "/api/reports", { token: reporter, body: { reason: "Người dùng spam" } });
  assert.equal(general.status, 201);
  const patch = (id, action) => api("PATCH", `/api/admin/reports/${id}`, { token: admin, body: { action } });
  assert.equal((await patch(general.data.id, "remove")).status, 400);        // không có bài để gỡ
  assert.equal((await patch(general.data.id, "hành động bậy")).status, 400);
  assert.equal((await patch(999999, "dismiss")).status, 404);
  assert.equal((await patch(general.data.id, "resolve")).status, 200);
  assert.equal((await patch(general.data.id, "resolve")).status, 409);
});

test("trang quản trị: tổng quan, danh sách người dùng, không khóa được chính mình / admin khác / người không tồn tại", async () => {
  const admin = await loginAdmin();
  const student = await register("Sinh Viên Thường", "plain.t@example.com");
  assert.equal((await api("GET", "/api/admin/summary")).status, 401);
  assert.equal((await api("GET", "/api/admin/summary", { token: student })).status, 403);
  const sum = await api("GET", "/api/admin/summary", { token: admin });
  assert.equal(sum.status, 200);
  assert.ok(typeof sum.data.users === "number" && sum.data.users >= 1);
  assert.ok(Array.isArray(sum.data.reports));
  const users = (await api("GET", "/api/admin/users", { token: admin })).data;
  const me = users.find(u => u.email === "admin.test@example.com");
  assert.equal((await api("PATCH", `/api/admin/users/${me.id}`, { token: admin, body: { status: "locked" } })).status, 400);   // tự khóa
  const otherAdmin = users.find(u => u.role === "admin" && u.id !== me.id);
  if (otherAdmin) assert.equal((await api("PATCH", `/api/admin/users/${otherAdmin.id}`, { token: admin, body: { status: "locked" } })).status, 403);
  assert.equal((await api("PATCH", "/api/admin/users/999999", { token: admin, body: { status: "locked" } })).status, 404);
  assert.equal((await api("PATCH", `/api/admin/users/${users.find(u => u.role === "student").id}`, { token: admin, body: { status: "trạng thái bậy" } })).status, 400);
});

// ======================= Mở rộng: AI, tiện ích =======================

test("gợi ý theo đề cương (không có khóa AI → so khớp từ khóa); nhận diện ảnh bìa báo chưa cấu hình", async () => {
  const t = await register("Người Gợi Ý", "ai.t@example.com");
  await mk(t, { title: "Xử lý tín hiệu số Proakis", course: "ET3200", author: "Proakis" });
  assert.equal((await api("POST", "/api/ai/recommend", { body: { text: "ab" } })).status, 400);
  const r = await api("POST", "/api/ai/recommend", { body: { text: "Môn Xử lý tín hiệu số, giáo trình Proakis" } });
  assert.equal(r.status, 200);
  assert.equal(r.data.ai, false);
  assert.ok(r.data.results.some(l => l.title === "Xử lý tín hiệu số Proakis"));
  assert.equal((await api("POST", "/api/ai/extract-cover", { token: t })).status, 503);
  assert.equal((await api("POST", "/api/ai/extract-cover")).status, 401);
});

test("tiện ích: API không tồn tại trả 404 JSON, trang chủ phục vụ HTML, có header bảo mật", async () => {
  const nf = await api("GET", "/api/khong-ton-tai");
  assert.equal(nf.status, 404);
  assert.ok(nf.data.error);
  const home = await fetch(BASE + "/");
  assert.equal(home.status, 200);
  assert.match(home.headers.get("content-type") || "", /text\/html/);
  assert.equal(home.headers.get("x-content-type-options"), "nosniff");
});

test("kênh SSE: token sai bị từ chối, token đúng mở được luồng sự kiện", async () => {
  assert.equal((await fetch(`${BASE}/api/stream?token=sai`)).status, 401);
  const token = await register("Người Nghe SSE", "sse.t@example.com");
  const ac = new AbortController();
  const res = await fetch(`${BASE}/api/stream?token=${token}`, { signal: ac.signal });
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type") || "", /text\/event-stream/);
  ac.abort();
});
