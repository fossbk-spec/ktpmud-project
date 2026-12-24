"""Truy cập đồng thời thật: nhiều kết nối PostgreSQL cùng ghi kho một lúc, không ai bán vượt tồn.

Các test khác chạy trong một giao dịch rồi ROLLBACK. Ở đây mỗi người là một kết nối riêng và phải COMMIT thật thì
người kia mới thấy, đúng như hai máy bán hàng ở cửa hàng. Sổ cái không xóa được, nên mỗi test tạo một mặt hàng
riêng (mã DONGTHOI-...); cuối test hủy các đơn còn giữ chỗ và cho mặt hàng ngừng bán, để không ảnh hưởng test khác.
"""
import threading
import time
import uuid

import pytest

from app import db
from app.errors import LoiNghiepVu
from app.security import NguoiDung
from app.services import catalog, inventory, orders

CHO_TOI_DA = 15  # giây: quá thời gian này coi như treo, test báo lỗi thay vì chờ mãi


def _nguoi(conn, ten_dang_nhap: str) -> NguoiDung:
    r = conn.execute("SELECT id, vai_tro, ho_ten FROM tai_khoan WHERE ten_dang_nhap = %s",
                     (ten_dang_nhap,)).fetchone()
    return NguoiDung(id=r["id"], vai_tro=r["vai_tro"], ho_ten=r["ho_ten"])


def _ton(bien_the_id: int) -> tuple[int, int, int]:
    with db.connect() as c:
        t = inventory.ton(c, [bien_the_id])[bien_the_id]
    return t["ton_hien_co"], t["dang_giu_cho"], t["ton_kha_dung"]


def _don_mot_cai(bien_the_id: int) -> dict:
    return {"dong": [{"bien_the_id": bien_the_id, "so_luong": 1}]}


@pytest.fixture
def hang_rieng(csdl):
    """Trả về hàm tạo một mặt hàng riêng có sẵn `ton_ban_dau` cái trong kho (đã COMMIT)."""
    da_tao = []

    def tao(ton_ban_dau: int) -> dict:
        with db.connect() as c:
            chu = _nguoi(c, "covan")
            mau_hang_id = c.execute("SELECT id FROM mau_hang ORDER BY id LIMIT 1").fetchone()["id"]
            bt = catalog.tao_bien_the(c, chu, {
                "ma_noi_bo": f"DONGTHOI-{uuid.uuid4().hex[:8].upper()}", "ten_hien_thi": "Hàng thử bán đồng thời",
                "mau_hang_id": mau_hang_id, "gia_niem_yet": 1_000_000, "gia_san": 900_000, "gia_von": 600_000,
                "ton_ban_dau": ton_ban_dau, "ly_do": "Tồn ban đầu cho test đồng thời"})
            c.commit()
        da_tao.append(bt["id"])
        return bt

    yield tao

    with db.connect() as c:
        chu = _nguoi(c, "covan")
        con_giu = c.execute(
            """SELECT DISTINCT d.id FROM don_hang d JOIN so_cai_ton s ON s.don_hang_id = d.id
               WHERE s.bien_the_id = ANY(%s) AND d.trang_thai IN ('CHO_THANH_TOAN', 'CHO_DUYET_GIA')""",
            (da_tao,)).fetchall()
        for r in con_giu:
            orders.huy_don(c, chu, r["id"], "Dọn dữ liệu test đồng thời")
        c.execute("UPDATE bien_the SET dang_ban = FALSE WHERE id = ANY(%s)", (da_tao,))
        c.commit()


def _chay_nen(ham) -> tuple[threading.Thread, dict]:
    """Chạy ham() trong một luồng riêng. Kết quả nằm ở kq['gia_tri'], ngoại lệ ở kq['loi']."""
    kq = {}

    def chay():
        try:
            kq["gia_tri"] = ham()
        except BaseException as e:  # noqa: BLE001 - chuyển mọi lỗi về luồng chính để test báo ra
            kq["loi"] = e

    luong = threading.Thread(target=chay, daemon=True)
    luong.start()
    return luong, kq


def _cho_den_khi_bi_khoa(pid: int) -> str:
    """Đợi tới khi phiên PostgreSQL `pid` đứng chờ khóa; trả về câu lệnh nó đang chờ."""
    with db.connect(autocommit=True) as giam_sat:
        het_han = time.monotonic() + CHO_TOI_DA
        while time.monotonic() < het_han:
            r = giam_sat.execute("SELECT wait_event_type, query FROM pg_stat_activity WHERE pid = %s",
                                 (pid,)).fetchone()
            if r and r["wait_event_type"] == "Lock":
                return r["query"]
            time.sleep(0.02)
    pytest.fail(f"Phiên {pid} không đứng chờ khóa sau {CHO_TOI_DA} giây")


def _ghi_hoac_huy(conn, ham):
    """Như một request API: thành công thì COMMIT, lỗi thì ROLLBACK rồi ném lỗi ra."""
    try:
        kq = ham()
    except BaseException:
        conn.rollback()
        raise
    conn.commit()
    return kq


def test_hai_nguoi_cung_ban_mon_cuoi_cung(hang_rieng):
    """Còn 1 cái. Thợ lập đơn trước (chưa commit); Chủ lập đơn ngay lúc đó phải ĐỨNG CHỜ, rồi bị từ chối.

    T2 đứng chờ ở bộ đếm mã đơn trong ngày (upsert `bo_dem_ma`, chạy trước bước giữ chỗ), chưa tới
    inventory.khoa_bien_the. Hai đơn vì thế đã nối đuôi nhau ở bộ đếm, và test này vẫn đạt khi tắt khoa_bien_the
    (đã thử). Khóa hàng chỉ được chứng minh ở test kiểm kê cuối file, nơi không có bộ đếm nào nối đuôi hộ.
    """
    bt = hang_rieng(ton_ban_dau=1)
    c1, c2 = db.connect(), db.connect()
    try:
        tho, chu = _nguoi(c1, "anhnam"), _nguoi(c2, "covan")
        don_1 = orders.tao_don(c1, tho, _don_mot_cai(bt["id"]))          # T1 giữ món cuối, CHƯA commit
        pid_2 = c2.info.backend_pid
        luong, kq = _chay_nen(lambda: _ghi_hoac_huy(c2, lambda: orders.tao_don(c2, chu, _don_mot_cai(bt["id"]))))

        cau_lenh = _cho_den_khi_bi_khoa(pid_2)                              # T2 thật sự bị T1 chặn lại
        print(f"\nT2 đứng chờ khóa tại: {' '.join(cau_lenh.split())[:90]}")
        c1.commit()                                                          # T1 commit, nhả khóa
        luong.join(CHO_TOI_DA)
        assert not luong.is_alive(), "T2 vẫn treo sau khi T1 đã commit"

        loi = kq.get("loi")
        assert isinstance(loi, LoiNghiepVu) and loi.ma == "KHONG_DU_TON", kq
        assert loi.chi_tiet[0]["kha_dung"] == 0 and loi.http_status == 409
        assert don_1["trang_thai"] == "CHO_THANH_TOAN"
    finally:
        c1.close()
        c2.close()
    assert _ton(bt["id"]) == (1, 1, 0)  # (hiện có, đang giữ, khả dụng): không bao giờ âm


def test_tam_nguoi_tranh_ba_mon_chi_ba_nguoi_mua_duoc(hang_rieng):
    """Còn 3 cái, 8 kết nối cùng bấm lập đơn một lúc: đúng 3 đơn thành công, 5 đơn nhận 409, tồn khả dụng = 0."""
    bt = hang_rieng(ton_ban_dau=3)
    so_nguoi = 8
    xuat_phat = threading.Barrier(so_nguoi, timeout=CHO_TOI_DA)
    ket_qua, khoa_ket_qua = [], threading.Lock()

    def mua():
        with db.connect() as c:
            nguoi = _nguoi(c, "anhnam")
            c.commit()
            xuat_phat.wait()                     # mọi luồng cùng xuất phát
            try:
                _ghi_hoac_huy(c, lambda: orders.tao_don(c, nguoi, _don_mot_cai(bt["id"])))
                kq = "THANH_CONG"
            except LoiNghiepVu as e:
                kq = e.ma
            except Exception as e:  # noqa: BLE001 - lỗi lạ (deadlock, mất kết nối) phải hiện ra trong kết quả
                kq = f"LOI_KHAC {e!r}"
        with khoa_ket_qua:
            ket_qua.append(kq)

    cac_luong = [threading.Thread(target=mua, daemon=True) for _ in range(so_nguoi)]
    for luong in cac_luong:
        luong.start()
    for luong in cac_luong:
        luong.join(CHO_TOI_DA * 2)
    assert not any(luong.is_alive() for luong in cac_luong), "Có luồng treo"

    assert sorted(ket_qua) == ["KHONG_DU_TON"] * 5 + ["THANH_CONG"] * 3, ket_qua
    assert _ton(bt["id"]) == (3, 3, 0)


def test_kiem_ke_giam_ton_khi_mon_cuoi_dang_duoc_giu(hang_rieng):
    """Còn 1 cái, Thợ đang giữ chỗ (chưa commit) thì Chủ ghi kiểm kê thiếu 1 cái.

    Có khóa: Chủ đứng chờ ở câu SELECT ... FOR UPDATE, rồi thấy món đang được giữ và bị từ chối.
    Đã thử tắt khoa_bien_the: Chủ kiểm tra tồn khi chưa thấy giữ chỗ của Thợ (qua), chỉ đứng chờ ở khóa ghi nhật ký
    (sau bước kiểm tra), rồi ghi -1. Kết quả (hiện có, đang giữ, khả dụng) = (0, 1, -1): đã bán món không còn.
    """
    bt = hang_rieng(ton_ban_dau=1)
    c1, c2 = db.connect(), db.connect()
    try:
        tho, chu = _nguoi(c1, "anhnam"), _nguoi(c2, "covan")
        orders.tao_don(c1, tho, _don_mot_cai(bt["id"]))                     # T1 giữ món cuối, CHƯA commit
        pid_2 = c2.info.backend_pid
        luong, kq = _chay_nen(lambda: _ghi_hoac_huy(
            c2, lambda: inventory.dieu_chinh(c2, chu, bt["id"], -1, "Kiểm kê thấy thiếu 1 cái")))

        cau_lenh = _cho_den_khi_bi_khoa(pid_2)
        assert "FOR UPDATE" in cau_lenh and "bien_the" in cau_lenh, cau_lenh  # chờ đúng ở inventory.khoa_bien_the
        c1.commit()
        luong.join(CHO_TOI_DA)
        assert not luong.is_alive(), "T2 vẫn treo sau khi T1 đã commit"

        loi = kq.get("loi")
        assert isinstance(loi, LoiNghiepVu) and loi.ma == "DIEU_CHINH_AM", kq
    finally:
        c1.close()
        c2.close()
    assert _ton(bt["id"]) == (1, 1, 0)


def test_doi_chung_tat_khoa_thi_kiem_ke_ban_vuot_ton(hang_rieng, monkeypatch):
    """Đối chứng cho test trên: cùng kịch bản nhưng thay inventory.khoa_bien_the bằng hàm rỗng.

    Chủ kiểm tra tồn khi giữ chỗ của Thợ chưa commit nên chưa thấy (qua), rồi mới đứng chờ ở khóa ghi nhật ký. Khi
    Thợ commit, Chủ ghi -1 dựa trên số đã cũ và khả dụng thành -1. Test này cho thấy test trên đạt là nhờ khóa hàng;
    nếu ai đó bỏ khoa_bien_the, test trên sẽ hỏng. Sau test, fixture hủy đơn của Thợ nên tồn trở lại (0, 0, 0).
    """
    monkeypatch.setattr(inventory, "khoa_bien_the", lambda conn, ids: None)
    bt = hang_rieng(ton_ban_dau=1)
    c1, c2 = db.connect(), db.connect()
    try:
        tho, chu = _nguoi(c1, "anhnam"), _nguoi(c2, "covan")
        orders.tao_don(c1, tho, _don_mot_cai(bt["id"]))                     # T1 giữ món cuối, CHƯA commit
        pid_2 = c2.info.backend_pid
        luong, kq = _chay_nen(lambda: _ghi_hoac_huy(
            c2, lambda: inventory.dieu_chinh(c2, chu, bt["id"], -1, "Kiểm kê thấy thiếu 1 cái")))

        cau_lenh = _cho_den_khi_bi_khoa(pid_2)
        assert "nhat_ky" in cau_lenh and "FOR UPDATE" not in cau_lenh, cau_lenh  # chờ SAU bước kiểm tra tồn
        c1.commit()
        luong.join(CHO_TOI_DA)
        assert not luong.is_alive(), "T2 vẫn treo sau khi T1 đã commit"
        assert "loi" not in kq, kq                                           # không bị chặn: đã ghi -1
    finally:
        c1.close()
        c2.close()
    assert _ton(bt["id"]) == (0, 1, -1)  # đã giữ chỗ cho khách 1 món mà kho không còn món nào
