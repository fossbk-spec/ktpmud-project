# Kế hoạch truy vấn (EXPLAIN ANALYZE) của các câu SQL chính

Sinh bởi `src/backend/scripts/ke_hoach_truy_van.py` lúc 20/12/2026 02:48.

- PostgreSQL 17.12; CSDL `khanhvan_bang_chung`; từ khóa tra giá: `giuong 1m8 soi`; mặt hàng tính tồn: `TUTHO-MIT-1270`.
- Dữ liệu giả để đo (20.000 mặt hàng, 200.000 dòng sổ cái) đã ROLLBACK sau khi đo; hai bảng được VACUUM (ANALYZE) và cả CSDL được ANALYZE trước khi đo và sau mỗi lần ROLLBACK; pending list của index GIN được dọn sau khi chèn.
- Mỗi câu chạy nóng một lần trước khi EXPLAIN (ANALYZE, BUFFERS); thời gian là `Execution Time` của PostgreSQL, chưa gồm mạng và Python.

| # | Truy vấn | Quy mô | Cách đọc bảng | Song song | Thời gian thực thi |
|---|---|---|---|---|---:|
| 1 | Tra giá `GET /api/hang-hoa/tim-kiem` | 41 mặt hàng (dữ liệu mẫu) | Seq Scan `so_cai_ton`; Seq Scan `bien_the`; Seq Scan `gia_hieu_luc`; Seq Scan `bo_san_pham` | không | 0.37 ms |
| 2 | Tính tồn một mặt hàng (`inventory.ton`) | 44 dòng sổ cái (dữ liệu mẫu) | Seq Scan `so_cai_ton`; Seq Scan `bien_the` | không | 0.08 ms |
| 3 | Tra giá `GET /api/hang-hoa/tim-kiem` | 20041 mặt hàng | Seq Scan `bien_the`; Seq Scan `so_cai_ton`; Bitmap Heap Scan `bien_the`; Seq Scan `gia_hieu_luc`; Seq Scan `bo_san_pham`; Bitmap Index Scan qua `bien_the_tim_kiem_trgm` | có (2 worker) | 65.61 ms |
| 4 | Khóa mặt hàng trước khi ghi kho (`inventory.khoa_bien_the`) | 20041 mặt hàng | Index Scan `bien_the` qua `bien_the_pkey` | không | 0.04 ms |
| 5 | Tra giá, tắt truy vấn song song (`max_parallel_workers_per_gather = 0`) | 20041 mặt hàng | Seq Scan `bien_the`; Seq Scan `so_cai_ton`; Bitmap Heap Scan `bien_the`; Seq Scan `gia_hieu_luc`; Seq Scan `bo_san_pham`; Bitmap Index Scan qua `bien_the_tim_kiem_trgm` | không | 20.96 ms |
| 6 | Tính tồn một mặt hàng (`inventory.ton`) | 200044 dòng sổ cái | Index Only Scan `bien_the` qua `bien_the_pkey`; Bitmap Heap Scan `so_cai_ton`; Bitmap Index Scan qua `so_cai_ton_bien_the_idx` | không | 3.71 ms |
| 7 | Tra giá `GET /api/hang-hoa/tim-kiem` | 41 mặt hàng, 200044 dòng sổ cái | Seq Scan `gia_hieu_luc`; Seq Scan `bo_san_pham`; Seq Scan `so_cai_ton`; Seq Scan `bien_the` | có (2 worker) | 154.31 ms |

### 1. Tra giá `GET /api/hang-hoa/tim-kiem`, 41 mặt hàng (dữ liệu mẫu)

<details><summary>Câu SQL ứng dụng chạy (bắt từ mã nguồn) và tham số</summary>

```sql
SELECT kq.* FROM (
    SELECT 'BIEN_THE' AS kieu, bt.id, bt.ma_noi_bo AS ma, bt.ten_hien_thi AS ten, m.ten AS mau_hang,
           l.ten AS loai_hang, COALESCE(bt.don_vi_tinh, l.don_vi_tinh) AS don_vi_tinh, bt.loai_go,
           bt.dai_mm, bt.rong_mm, bt.cao_mm, bt.mau_sac,
           bt.dat_theo_kich_thuoc, bt.ton_toi_thieu, COALESCE(bt.anh_url, m.anh_url) AS anh_url,
           bt.mau_hang_id, m.loai_hang_id, bt.hoan_thien, bt.kieu_dang, bt.vat_lieu_phu, bt.xuat_xu,
           bt.khoi_luong_kg, bt.bao_hanh_thang, bt.mo_ta, bt.thuoc_tinh,
           g.gia_niem_yet, g.gia_san, g.gia_von,
           t.ton_hien_co, t.dang_giu_cho, t.ton_kha_dung,
           ct.kieu AS kieu_cong_thuc, bt.tim_kiem, bt.dang_ban
    FROM bien_the bt
    JOIN mau_hang m ON m.id = bt.mau_hang_id
    JOIN loai_hang l ON l.id = m.loai_hang_id
    LEFT JOIN v_gia_hien_hanh g ON g.bien_the_id = bt.id
    LEFT JOIN v_ton_kho t ON t.bien_the_id = bt.id
    LEFT JOIN cong_thuc_gia ct ON ct.bien_the_id = bt.id
 UNION ALL
    SELECT 'BO' AS kieu, b.id, b.ma, b.ten, b.ten AS mau_hang, 'Bộ sản phẩm' AS loai_hang, 'bộ' AS don_vi_tinh,
           NULL::text AS loai_go, NULL::int AS dai_mm, NULL::int AS rong_mm, NULL::int AS cao_mm,
           NULL::text AS mau_sac, FALSE AS dat_theo_kich_thuoc, 0 AS ton_toi_thieu, b.anh_url,
           NULL::int AS mau_hang_id, NULL::int AS loai_hang_id, NULL::text AS hoan_thien, NULL::text AS kieu_dang,
           NULL::text AS vat_lieu_phu, NULL::text AS xuat_xu, NULL::int AS khoi_luong_kg,
           NULL::int AS bao_hanh_thang, b.mo_ta, '{}'::jsonb AS thuoc_tinh,
           b.gia_niem_yet, b.gia_san, gv.gia_von,
           t.ton_hien_co, 0 AS dang_giu_cho, t.ton_kha_dung,
           NULL::text AS kieu_cong_thuc, b.tim_kiem, b.dang_ban
    FROM bo_san_pham b
    LEFT JOIN v_ton_bo t ON t.bo_san_pham_id = b.id
    LEFT JOIN v_gia_von_bo gv ON gv.bo_san_pham_id = b.id
) kq
            WHERE kq.dang_ban AND kq.tim_kiem LIKE %s AND kq.tim_kiem LIKE %s AND kq.tim_kiem LIKE %s
            ORDER BY similarity(kq.tim_kiem, %s) DESC, kq.ten
            LIMIT %s
```

Tham số: `('%giuong%', '%1800%', '%soi%', 'giuong 1800 soi', 20)`

</details>

```
Limit  (cost=39.36..39.36 rows=2 width=775) (actual time=0.196..0.199 rows=1 loops=1)
  Buffers: shared hit=16
  ->  Sort  (cost=39.36..39.36 rows=2 width=775) (actual time=0.196..0.198 rows=1 loops=1)
        Sort Key: (similarity(bt.tim_kiem, 'giuong 1800 soi'::text)) DESC, bt.ten_hien_thi
        Sort Method: quicksort  Memory: 26kB
        Buffers: shared hit=16
        ->  Result  (cost=19.12..39.35 rows=2 width=775) (actual time=0.184..0.194 rows=1 loops=1)
              Buffers: shared hit=16
              ->  Append  (cost=19.12..39.32 rows=2 width=772) (actual time=0.160..0.170 rows=1 loops=1)
                    Buffers: shared hit=16
                    ->  Nested Loop Left Join  (cost=19.12..22.23 rows=1 width=786) (actual time=0.160..0.165 rows=1 loops=1)
                          Join Filter: (ct.bien_the_id = bt.id)
                          Rows Removed by Join Filter: 6
                          Buffers: shared hit=15
                          ->  Nested Loop  (cost=19.12..21.09 rows=1 width=751) (actual time=0.155..0.160 rows=1 loops=1)
                                Buffers: shared hit=14
                                ->  Hash Join  (cost=18.99..20.45 rows=1 width=733) (actual time=0.150..0.154 rows=1 loops=1)
                                      Hash Cond: (m.id = bt.mau_hang_id)
                                      Buffers: shared hit=12
                                      ->  Seq Scan on mau_hang m  (cost=0.00..1.33 rows=33 width=66) (actual time=0.007..0.009 rows=33 loops=1)
                                            Buffers: shared hit=1
                                      ->  Hash  (cost=18.98..18.98 rows=1 width=671) (actual time=0.137..0.138 rows=1 loops=1)
                                            Buckets: 1024  Batches: 1  Memory Usage: 9kB
                                            Buffers: shared hit=11
                                            ->  Hash Right Join  (cost=17.58..18.98 rows=1 width=671) (actual time=0.123..0.133 rows=1 loops=1)
                                                  Hash Cond: (bt_1.id = bt.id)
                                                  Buffers: shared hit=11
                                                  ->  HashAggregate  (cost=7.15..7.97 rows=41 width=16) (actual time=0.040..0.045 rows=41 loops=1)
                                                        Group Key: bt_1.id
                                                        Batches: 1  Memory Usage: 24kB
                                                        Buffers: shared hit=5
                                                        ->  Hash Right Join  (cost=4.92..6.49 rows=44 width=13) (actual time=0.016..0.028 rows=50 loops=1)
                                                              Hash Cond: (s.bien_the_id = bt_1.id)
                                                              Buffers: shared hit=5
                                                              ->  Seq Scan on so_cai_ton s  (cost=0.00..1.44 rows=44 width=13) (actual time=0.003..0.004 rows=44 loops=1)
                                                                    Buffers: shared hit=1
                                                              ->  Hash  (cost=4.41..4.41 rows=41 width=4) (actual time=0.009..0.009 rows=41 loops=1)
                                                                    Buckets: 1024  Batches: 1  Memory Usage: 10kB
                                                                    Buffers: shared hit=4
                                                                    ->  Seq Scan on bien_the bt_1  (cost=0.00..4.41 rows=41 width=4) (actual time=0.002..0.006 rows=41 loops=1)
                                                                          Buffers: shared hit=4
                                                  ->  Hash  (cost=10.42..10.42 rows=1 width=659) (actual time=0.080..0.080 rows=1 loops=1)
                                                        Buckets: 1024  Batches: 1  Memory Usage: 9kB
                                                        Buffers: shared hit=6
                                                        ->  Hash Right Join  (cost=9.62..10.42 rows=1 width=659) (actual time=0.070..0.078 rows=1 loops=1)
                                                              Hash Cond: (gia_hieu_luc.bien_the_id = bt.id)
                                                              Buffers: shared hit=6
                                                              ->  HashAggregate  (cost=4.89..5.24 rows=35 width=28) (actual time=0.034..0.039 rows=35 loops=1)
                                                                    Group Key: gia_hieu_luc.bien_the_id
                                                                    Batches: 1  Memory Usage: 24kB
                                                                    Buffers: shared hit=2
                                                                    ->  Seq Scan on gia_hieu_luc  (cost=0.00..3.05 rows=105 width=21) (actual time=0.005..0.014 rows=105 loops=1)
                                                                          Filter: (den_ngay IS NULL)
                                                                          Buffers: shared hit=2
                                                              ->  Hash  (cost=4.72..4.72 rows=1 width=635) (actual time=0.030..0.031 rows=1 loops=1)
                                                                    Buckets: 1024  Batches: 1  Memory Usage: 9kB
                                                                    Buffers: shared hit=4
                                                                    ->  Seq Scan on bien_the bt  (cost=0.00..4.72 rows=1 width=635) (actual time=0.006..0.028 rows=1 loops=1)
                                                                          Filter: (dang_ban AND (tim_kiem ~~ '%giuong%'::text) AND (tim_kiem ~~ '%1800%'::text) AND (tim_kiem ~~ '%soi%'::text))
                                                                          Rows Removed by Filter: 40
                                                                          Buffers: shared hit=4
                                ->  Index Scan using loai_hang_pkey on loai_hang l  (cost=0.13..0.51 rows=1 width=22) (actual time=0.004..0.004 rows=1 loops=1)
                                      Index Cond: (id = m.loai_hang_id)
                                      Buffers: shared hit=2
                          ->  Seq Scan on cong_thuc_gia ct  (cost=0.00..1.06 rows=6 width=17) (actual time=0.003..0.004 rows=6 loops=1)
                                Buffers: shared hit=1
                    ->  Nested Loop Left Join  (cost=15.61..17.08 rows=1 width=759) (actual time=0.005..0.005 rows=0 loops=1)
                          Join Filter: (tp_1.bo_san_pham_id = b.id)
                          Buffers: shared hit=1
                          ->  Nested Loop Left Join  (cost=9.70..11.06 rows=1 width=315) (actual time=0.004..0.005 rows=0 loops=1)
                                Join Filter: (tp.bo_san_pham_id = b.id)
                                Buffers: shared hit=1
                                ->  Seq Scan on bo_san_pham b  (cost=0.00..1.05 rows=1 width=307) (actual time=0.004..0.004 rows=0 loops=1)
                                      Filter: (dang_ban AND (tim_kiem ~~ '%giuong%'::text) AND (tim_kiem ~~ '%1800%'::text) AND (tim_kiem ~~ '%soi%'::text))
                                      Rows Removed by Filter: 3
                                      Buffers: shared hit=1
                                ->  GroupAggregate  (cost=9.70..9.94 rows=3 width=12) (never executed)
                                      Group Key: tp.bo_san_pham_id
                                      ->  Sort  (cost=9.70..9.72 rows=6 width=16) (never executed)
                                            Sort Key: tp.bo_san_pham_id
                                            ->  Hash Join  (cost=8.28..9.63 rows=6 width=16) (never executed)
                                                  Hash Cond: (bt_2.id = tp.bien_the_id)
                                                  ->  HashAggregate  (cost=7.15..7.87 rows=41 width=16) (never executed)
                                                        Group Key: bt_2.id
                                                        ->  Hash Right Join  (cost=4.92..6.49 rows=44 width=13) (never executed)
                                                              Hash Cond: (s_1.bien_the_id = bt_2.id)
                                                              ->  Seq Scan on so_cai_ton s_1  (cost=0.00..1.44 rows=44 width=13) (never executed)
                                                              ->  Hash  (cost=4.41..4.41 rows=41 width=4) (never executed)
                                                                    ->  Seq Scan on bien_the bt_2  (cost=0.00..4.41 rows=41 width=4) (never executed)
                                                  ->  Hash  (cost=1.06..1.06 rows=6 width=12) (never executed)
                                                        ->  Seq Scan on thanh_phan_bo tp  (cost=0.00..1.06 rows=6 width=12) (never executed)
                          ->  HashAggregate  (cost=5.91..5.95 rows=3 width=12) (never executed)
                                Group Key: tp_1.bo_san_pham_id
                                ->  Hash Right Join  (cost=4.97..5.86 rows=6 width=16) (never executed)
                                      Hash Cond: (gia_hieu_luc_1.bien_the_id = tp_1.bien_the_id)
                                      ->  HashAggregate  (cost=3.84..4.19 rows=35 width=28) (never executed)
                                            Group Key: gia_hieu_luc_1.bien_the_id
                                            ->  Seq Scan on gia_hieu_luc gia_hieu_luc_1  (cost=0.00..3.05 rows=105 width=21) (never executed)
                                                  Filter: (den_ngay IS NULL)
                                      ->  Hash  (cost=1.06..1.06 rows=6 width=12) (never executed)
                                            ->  Seq Scan on thanh_phan_bo tp_1  (cost=0.00..1.06 rows=6 width=12) (never executed)
Planning:
  Buffers: shared hit=55
Planning Time: 1.242 ms
Execution Time: 0.370 ms
```

### 2. Tính tồn một mặt hàng (`inventory.ton`), 44 dòng sổ cái (dữ liệu mẫu)

<details><summary>Câu SQL ứng dụng chạy (bắt từ mã nguồn) và tham số</summary>

```sql
SELECT * FROM v_ton_kho WHERE bien_the_id = ANY(%s)
```

Tham số: `([1],)`

</details>

```
GroupAggregate  (cost=6.05..6.09 rows=1 width=16) (actual time=0.053..0.054 rows=1 loops=1)
  Group Key: bt.id
  Buffers: shared hit=5
  ->  Sort  (cost=6.05..6.06 rows=1 width=13) (actual time=0.050..0.051 rows=1 loops=1)
        Sort Key: bt.id
        Sort Method: quicksort  Memory: 25kB
        Buffers: shared hit=5
        ->  Hash Right Join  (cost=4.47..6.04 rows=1 width=13) (actual time=0.041..0.043 rows=1 loops=1)
              Hash Cond: (s.bien_the_id = bt.id)
              Buffers: shared hit=5
              ->  Seq Scan on so_cai_ton s  (cost=0.00..1.44 rows=44 width=13) (actual time=0.006..0.009 rows=44 loops=1)
                    Buffers: shared hit=1
              ->  Hash  (cost=4.46..4.46 rows=1 width=4) (actual time=0.019..0.020 rows=1 loops=1)
                    Buckets: 1024  Batches: 1  Memory Usage: 9kB
                    Buffers: shared hit=4
                    ->  Seq Scan on bien_the bt  (cost=0.00..4.46 rows=1 width=4) (actual time=0.012..0.018 rows=1 loops=1)
                          Filter: (id = ANY ('{1}'::smallint[]))
                          Rows Removed by Filter: 40
                          Buffers: shared hit=4
Planning:
  Buffers: shared hit=14
Planning Time: 0.216 ms
Execution Time: 0.080 ms
```

### 3. Tra giá `GET /api/hang-hoa/tim-kiem`, 20041 mặt hàng

```
Limit  (cost=3121.42..3123.75 rows=20 width=550) (actual time=59.104..64.424 rows=3 loops=1)
  Buffers: shared hit=579
  ->  Gather Merge  (cost=3121.42..3128.19 rows=58 width=550) (actual time=59.103..64.422 rows=3 loops=1)
        Workers Planned: 2
        Workers Launched: 2
        Buffers: shared hit=579
        ->  Sort  (cost=2121.40..2121.47 rows=29 width=550) (actual time=10.295..10.303 rows=1 loops=3)
              Sort Key: (similarity(bt.tim_kiem, 'giuong 1800 soi'::text)) DESC, bt.ten_hien_thi
              Sort Method: quicksort  Memory: 26kB
              Buffers: shared hit=579
              Worker 0:  Sort Method: quicksort  Memory: 25kB
              Worker 1:  Sort Method: quicksort  Memory: 25kB
              ->  Result  (cost=1465.42..2120.69 rows=29 width=550) (actual time=6.793..10.251 rows=1 loops=3)
                    Buffers: shared hit=547
                    ->  Parallel Append  (cost=1465.42..2120.33 rows=29 width=548) (actual time=6.781..10.209 rows=1 loops=3)
                          Buffers: shared hit=547
                          ->  Hash Left Join  (cost=1465.42..2120.18 rows=70 width=545) (actual time=20.319..30.590 rows=3 loops=1)
                                Hash Cond: (bt.id = ct.bien_the_id)
                                Buffers: shared hit=546
                                ->  Hash Left Join  (cost=1464.29..2118.87 rows=70 width=510) (actual time=20.242..30.509 rows=3 loops=1)
                                      Hash Cond: (bt.id = g.bien_the_id)
                                      Buffers: shared hit=545
                                      ->  Hash Join  (cost=1458.26..2112.66 rows=70 width=486) (actual time=20.068..30.329 rows=3 loops=1)
                                            Hash Cond: (m.loai_hang_id = l.id)
                                            Buffers: shared hit=543
                                            ->  Hash Join  (cost=1457.15..2111.21 rows=70 width=468) (actual time=20.050..30.307 rows=3 loops=1)
                                                  Hash Cond: (bt.mau_hang_id = m.id)
                                                  Buffers: shared hit=542
                                                  ->  Hash Right Join  (cost=1455.41..2109.26 rows=70 width=406) (actual time=20.029..30.281 rows=3 loops=1)
                                                        Hash Cond: (bt_1.id = bt.id)
                                                        Buffers: shared hit=541
                                                        ->  HashAggregate  (cost=1194.81..1595.63 rows=20041 width=16) (actual time=18.448..27.184 rows=20041 loops=1)
                                                              Group Key: bt_1.id
                                                              Batches: 1  Memory Usage: 2577kB
                                                              Buffers: shared hit=517
                                                              ->  Hash Left Join  (cost=1.99..894.20 rows=20041 width=13) (actual time=0.074..8.840 rows=20050 loops=1)
                                                                    Hash Cond: (bt_1.id = s.bien_the_id)
                                                                    Buffers: shared hit=517
                                                                    ->  Seq Scan on bien_the bt_1  (cost=0.00..716.41 rows=20041 width=4) (actual time=0.007..4.190 rows=20041 loops=1)
                                                                          Buffers: shared hit=516
                                                                    ->  Hash  (cost=1.44..1.44 rows=44 width=13) (actual time=0.019..0.020 rows=44 loops=1)
                                                                          Buckets: 1024  Batches: 1  Memory Usage: 11kB
                                                                          Buffers: shared hit=1
                                                                          ->  Seq Scan on so_cai_ton s  (cost=0.00..1.44 rows=44 width=13) (actual time=0.005..0.010 rows=44 loops=1)
                                                                                Buffers: shared hit=1
                                                        ->  Hash  (cost=259.72..259.72 rows=70 width=394) (actual time=0.445..0.447 rows=3 loops=1)
                                                              Buckets: 1024  Batches: 1  Memory Usage: 10kB
                                                              Buffers: shared hit=24
                                                              ->  Bitmap Heap Scan on bien_the bt  (cost=65.31..259.72 rows=70 width=394) (actual time=0.433..0.439 rows=3 loops=1)
                                                                    Recheck Cond: ((tim_kiem ~~ '%giuong%'::text) AND (tim_kiem ~~ '%1800%'::text) AND (tim_kiem ~~ '%soi%'::text))
                                                                    Filter: dang_ban
                                                                    Heap Blocks: exact=3
                                                                    Buffers: shared hit=24
                                                                    ->  Bitmap Index Scan on bien_the_tim_kiem_trgm  (cost=0.00..65.29 rows=70 width=0) (actual time=0.422..0.422 rows=3 loops=1)
                                                                          Index Cond: ((tim_kiem ~~ '%giuong%'::text) AND (tim_kiem ~~ '%1800%'::text) AND (tim_kiem ~~ '%soi%'::text))
                                                                          Buffers: shared hit=21
                                                  ->  Hash  (cost=1.33..1.33 rows=33 width=66) (actual time=0.015..0.016 rows=33 loops=1)
                                                        Buckets: 1024  Batches: 1  Memory Usage: 11kB
                                                        Buffers: shared hit=1
                                                        ->  Seq Scan on mau_hang m  (cost=0.00..1.33 rows=33 width=66) (actual time=0.006..0.010 rows=33 loops=1)
                                                              Buffers: shared hit=1
                                            ->  Hash  (cost=1.05..1.05 rows=5 width=22) (actual time=0.011..0.012 rows=5 loops=1)
                                                  Buckets: 1024  Batches: 1  Memory Usage: 9kB
                                                  Buffers: shared hit=1
                                                  ->  Seq Scan on loai_hang l  (cost=0.00..1.05 rows=5 width=22) (actual time=0.008..0.009 rows=5 loops=1)
                                                        Buffers: shared hit=1
                                      ->  Hash  (cost=5.59..5.59 rows=35 width=28) (actual time=0.155..0.157 rows=35 loops=1)
                                            Buckets: 1024  Batches: 1  Memory Usage: 11kB
                                            Buffers: shared hit=2
                                            ->  Subquery Scan on g  (cost=4.89..5.59 rows=35 width=28) (actual time=0.118..0.137 rows=35 loops=1)
                                                  Buffers: shared hit=2
                                                  ->  HashAggregate  (cost=4.89..5.24 rows=35 width=28) (actual time=0.116..0.129 rows=35 loops=1)
                                                        Group Key: gia_hieu_luc.bien_the_id
                                                        Batches: 1  Memory Usage: 24kB
                                                        Buffers: shared hit=2
                                                        ->  Seq Scan on gia_hieu_luc  (cost=0.00..3.05 rows=105 width=21) (actual time=0.026..0.051 rows=105 loops=1)
                                                              Filter: (den_ngay IS NULL)
                                                              Buffers: shared hit=2
                                ->  Hash  (cost=1.06..1.06 rows=6 width=17) (actual time=0.022..0.022 rows=6 loops=1)
                                      Buckets: 1024  Batches: 1  Memory Usage: 9kB
                                      Buffers: shared hit=1
                                      ->  Seq Scan on cong_thuc_gia ct  (cost=0.00..1.06 rows=6 width=17) (actual time=0.012..0.014 rows=6 loops=1)
                                            Buffers: shared hit=1
                          ->  Hash Right Join  (cost=1851.85..1851.97 rows=1 width=759) (actual time=0.017..0.021 rows=0 loops=1)
                                Hash Cond: (tp.bo_san_pham_id = b.id)
                                Buffers: shared hit=1
                                ->  HashAggregate  (cost=1844.77..1844.83 rows=3 width=12) (never executed)
                                      Group Key: tp.bo_san_pham_id
                                      ->  Hash Join  (cost=1195.95..1828.24 rows=601 width=16) (never executed)
                                            Hash Cond: (bt_2.id = tp.bien_the_id)
                                            ->  HashAggregate  (cost=1194.81..1545.53 rows=20041 width=16) (never executed)
                                                  Group Key: bt_2.id
                                                  ->  Hash Left Join  (cost=1.99..894.20 rows=20041 width=13) (never executed)
                                                        Hash Cond: (bt_2.id = s_1.bien_the_id)
                                                        ->  Seq Scan on bien_the bt_2  (cost=0.00..716.41 rows=20041 width=4) (never executed)
                                                        ->  Hash  (cost=1.44..1.44 rows=44 width=13) (never executed)
                                                              ->  Seq Scan on so_cai_ton s_1  (cost=0.00..1.44 rows=44 width=13) (never executed)
                                            ->  Hash  (cost=1.06..1.06 rows=6 width=12) (never executed)
                                                  ->  Seq Scan on thanh_phan_bo tp  (cost=0.00..1.06 rows=6 width=12) (never executed)
                                ->  Hash  (cost=7.07..7.07 rows=1 width=315) (actual time=0.013..0.014 rows=0 loops=1)
                                      Buckets: 1024  Batches: 1  Memory Usage: 8kB
                                      Buffers: shared hit=1
                                      ->  Nested Loop Left Join  (cost=5.91..7.07 rows=1 width=315) (actual time=0.012..0.013 rows=0 loops=1)
                                            Join Filter: (tp_1.bo_san_pham_id = b.id)
                                            Buffers: shared hit=1
                                            ->  Seq Scan on bo_san_pham b  (cost=0.00..1.05 rows=1 width=307) (actual time=0.012..0.012 rows=0 loops=1)
                                                  Filter: (dang_ban AND (tim_kiem ~~ '%giuong%'::text) AND (tim_kiem ~~ '%1800%'::text) AND (tim_kiem ~~ '%soi%'::text))
                                                  Rows Removed by Filter: 3
                                                  Buffers: shared hit=1
                                            ->  HashAggregate  (cost=5.91..5.95 rows=3 width=12) (never executed)
                                                  Group Key: tp_1.bo_san_pham_id
                                                  ->  Hash Right Join  (cost=4.97..5.86 rows=6 width=16) (never executed)
                                                        Hash Cond: (gia_hieu_luc_1.bien_the_id = tp_1.bien_the_id)
                                                        ->  HashAggregate  (cost=3.84..4.19 rows=35 width=28) (never executed)
                                                              Group Key: gia_hieu_luc_1.bien_the_id
                                                              ->  Seq Scan on gia_hieu_luc gia_hieu_luc_1  (cost=0.00..3.05 rows=105 width=21) (never executed)
                                                                    Filter: (den_ngay IS NULL)
                                                        ->  Hash  (cost=1.06..1.06 rows=6 width=12) (never executed)
                                                              ->  Seq Scan on thanh_phan_bo tp_1  (cost=0.00..1.06 rows=6 width=12) (never executed)
Planning:
  Buffers: shared hit=60
Planning Time: 1.398 ms
Execution Time: 65.605 ms
```

### 4. Khóa mặt hàng trước khi ghi kho (`inventory.khoa_bien_the`), 20041 mặt hàng

<details><summary>Câu SQL ứng dụng chạy (bắt từ mã nguồn) và tham số</summary>

```sql
SELECT id FROM bien_the WHERE id = ANY(%s) ORDER BY id FOR UPDATE
```

Tham số: `([120040, 120041],)`

</details>

```
LockRows  (cost=0.29..12.63 rows=2 width=10) (actual time=0.021..0.023 rows=2 loops=1)
  Buffers: shared hit=5
  ->  Index Scan using bien_the_pkey on bien_the  (cost=0.29..12.61 rows=2 width=10) (actual time=0.019..0.020 rows=2 loops=1)
        Index Cond: (id = ANY ('{120040,120041}'::integer[]))
        Buffers: shared hit=3
Planning Time: 0.062 ms
Execution Time: 0.036 ms
```

### 5. Tra giá, tắt truy vấn song song (`max_parallel_workers_per_gather = 0`), 20041 mặt hàng

```
Limit  (cost=3975.28..3975.33 rows=20 width=550) (actual time=19.884..19.897 rows=3 loops=1)
  Buffers: shared hit=547
  ->  Sort  (cost=3975.28..3975.46 rows=71 width=550) (actual time=19.883..19.895 rows=3 loops=1)
        Sort Key: (similarity(bt.tim_kiem, 'giuong 1800 soi'::text)) DESC, bt.ten_hien_thi
        Sort Method: quicksort  Memory: 26kB
        Buffers: shared hit=547
        ->  Result  (cost=1465.42..3973.39 rows=71 width=550) (actual time=13.233..19.865 rows=3 loops=1)
              Buffers: shared hit=547
              ->  Append  (cost=1465.42..3972.50 rows=71 width=548) (actual time=13.207..19.780 rows=3 loops=1)
                    Buffers: shared hit=547
                    ->  Hash Left Join  (cost=1465.42..2120.18 rows=70 width=545) (actual time=13.206..19.719 rows=3 loops=1)
                          Hash Cond: (bt.id = ct.bien_the_id)
                          Buffers: shared hit=546
                          ->  Hash Left Join  (cost=1464.29..2118.87 rows=70 width=510) (actual time=13.131..19.641 rows=3 loops=1)
                                Hash Cond: (bt.id = g.bien_the_id)
                                Buffers: shared hit=545
                                ->  Hash Join  (cost=1458.26..2112.66 rows=70 width=486) (actual time=13.013..19.520 rows=3 loops=1)
                                      Hash Cond: (m.loai_hang_id = l.id)
                                      Buffers: shared hit=543
                                      ->  Hash Join  (cost=1457.15..2111.21 rows=70 width=468) (actual time=12.987..19.491 rows=3 loops=1)
                                            Hash Cond: (bt.mau_hang_id = m.id)
                                            Buffers: shared hit=542
                                            ->  Hash Right Join  (cost=1455.41..2109.26 rows=70 width=406) (actual time=12.964..19.465 rows=3 loops=1)
                                                  Hash Cond: (bt_1.id = bt.id)
                                                  Buffers: shared hit=541
                                                  ->  HashAggregate  (cost=1194.81..1595.63 rows=20041 width=16) (actual time=11.677..17.395 rows=20041 loops=1)
                                                        Group Key: bt_1.id
                                                        Batches: 1  Memory Usage: 2577kB
                                                        Buffers: shared hit=517
                                                        ->  Hash Left Join  (cost=1.99..894.20 rows=20041 width=13) (actual time=0.036..5.780 rows=20050 loops=1)
                                                              Hash Cond: (bt_1.id = s.bien_the_id)
                                                              Buffers: shared hit=517
                                                              ->  Seq Scan on bien_the bt_1  (cost=0.00..716.41 rows=20041 width=4) (actual time=0.009..2.714 rows=20041 loops=1)
                                                                    Buffers: shared hit=516
                                                              ->  Hash  (cost=1.44..1.44 rows=44 width=13) (actual time=0.022..0.022 rows=44 loops=1)
                                                                    Buckets: 1024  Batches: 1  Memory Usage: 11kB
                                                                    Buffers: shared hit=1
                                                                    ->  Seq Scan on so_cai_ton s  (cost=0.00..1.44 rows=44 width=13) (actual time=0.008..0.013 rows=44 loops=1)
                                                                          Buffers: shared hit=1
                                                  ->  Hash  (cost=259.72..259.72 rows=70 width=394) (actual time=0.534..0.534 rows=3 loops=1)
                                                        Buckets: 1024  Batches: 1  Memory Usage: 10kB
                                                        Buffers: shared hit=24
                                                        ->  Bitmap Heap Scan on bien_the bt  (cost=65.31..259.72 rows=70 width=394) (actual time=0.517..0.525 rows=3 loops=1)
                                                              Recheck Cond: ((tim_kiem ~~ '%giuong%'::text) AND (tim_kiem ~~ '%1800%'::text) AND (tim_kiem ~~ '%soi%'::text))
                                                              Filter: dang_ban
                                                              Heap Blocks: exact=3
                                                              Buffers: shared hit=24
                                                              ->  Bitmap Index Scan on bien_the_tim_kiem_trgm  (cost=0.00..65.29 rows=70 width=0) (actual time=0.506..0.506 rows=3 loops=1)
                                                                    Index Cond: ((tim_kiem ~~ '%giuong%'::text) AND (tim_kiem ~~ '%1800%'::text) AND (tim_kiem ~~ '%soi%'::text))
                                                                    Buffers: shared hit=21
                                            ->  Hash  (cost=1.33..1.33 rows=33 width=66) (actual time=0.017..0.018 rows=33 loops=1)
                                                  Buckets: 1024  Batches: 1  Memory Usage: 11kB
                                                  Buffers: shared hit=1
                                                  ->  Seq Scan on mau_hang m  (cost=0.00..1.33 rows=33 width=66) (actual time=0.006..0.010 rows=33 loops=1)
                                                        Buffers: shared hit=1
                                      ->  Hash  (cost=1.05..1.05 rows=5 width=22) (actual time=0.020..0.021 rows=5 loops=1)
                                            Buckets: 1024  Batches: 1  Memory Usage: 9kB
                                            Buffers: shared hit=1
                                            ->  Seq Scan on loai_hang l  (cost=0.00..1.05 rows=5 width=22) (actual time=0.016..0.018 rows=5 loops=1)
                                                  Buffers: shared hit=1
                                ->  Hash  (cost=5.59..5.59 rows=35 width=28) (actual time=0.104..0.105 rows=35 loops=1)
                                      Buckets: 1024  Batches: 1  Memory Usage: 11kB
                                      Buffers: shared hit=2
                                      ->  Subquery Scan on g  (cost=4.89..5.59 rows=35 width=28) (actual time=0.084..0.095 rows=35 loops=1)
                                            Buffers: shared hit=2
                                            ->  HashAggregate  (cost=4.89..5.24 rows=35 width=28) (actual time=0.083..0.089 rows=35 loops=1)
                                                  Group Key: gia_hieu_luc.bien_the_id
                                                  Batches: 1  Memory Usage: 24kB
                                                  Buffers: shared hit=2
                                                  ->  Seq Scan on gia_hieu_luc  (cost=0.00..3.05 rows=105 width=21) (actual time=0.026..0.041 rows=105 loops=1)
                                                        Filter: (den_ngay IS NULL)
                                                        Buffers: shared hit=2
                          ->  Hash  (cost=1.06..1.06 rows=6 width=17) (actual time=0.016..0.016 rows=6 loops=1)
                                Buckets: 1024  Batches: 1  Memory Usage: 9kB
                                Buffers: shared hit=1
                                ->  Seq Scan on cong_thuc_gia ct  (cost=0.00..1.06 rows=6 width=17) (actual time=0.008..0.009 rows=6 loops=1)
                                      Buffers: shared hit=1
                    ->  Hash Right Join  (cost=1851.85..1851.97 rows=1 width=759) (actual time=0.055..0.058 rows=0 loops=1)
                          Hash Cond: (tp.bo_san_pham_id = b.id)
                          Buffers: shared hit=1
                          ->  HashAggregate  (cost=1844.77..1844.83 rows=3 width=12) (never executed)
                                Group Key: tp.bo_san_pham_id
                                ->  Hash Join  (cost=1195.95..1828.24 rows=601 width=16) (never executed)
                                      Hash Cond: (bt_2.id = tp.bien_the_id)
                                      ->  HashAggregate  (cost=1194.81..1545.53 rows=20041 width=16) (never executed)
                                            Group Key: bt_2.id
                                            ->  Hash Left Join  (cost=1.99..894.20 rows=20041 width=13) (never executed)
                                                  Hash Cond: (bt_2.id = s_1.bien_the_id)
                                                  ->  Seq Scan on bien_the bt_2  (cost=0.00..716.41 rows=20041 width=4) (never executed)
                                                  ->  Hash  (cost=1.44..1.44 rows=44 width=13) (never executed)
                                                        ->  Seq Scan on so_cai_ton s_1  (cost=0.00..1.44 rows=44 width=13) (never executed)
                                      ->  Hash  (cost=1.06..1.06 rows=6 width=12) (never executed)
                                            ->  Seq Scan on thanh_phan_bo tp  (cost=0.00..1.06 rows=6 width=12) (never executed)
                          ->  Hash  (cost=7.07..7.07 rows=1 width=315) (actual time=0.016..0.017 rows=0 loops=1)
                                Buckets: 1024  Batches: 1  Memory Usage: 8kB
                                Buffers: shared hit=1
                                ->  Nested Loop Left Join  (cost=5.91..7.07 rows=1 width=315) (actual time=0.016..0.017 rows=0 loops=1)
                                      Join Filter: (tp_1.bo_san_pham_id = b.id)
                                      Buffers: shared hit=1
                                      ->  Seq Scan on bo_san_pham b  (cost=0.00..1.05 rows=1 width=307) (actual time=0.015..0.015 rows=0 loops=1)
                                            Filter: (dang_ban AND (tim_kiem ~~ '%giuong%'::text) AND (tim_kiem ~~ '%1800%'::text) AND (tim_kiem ~~ '%soi%'::text))
                                            Rows Removed by Filter: 3
                                            Buffers: shared hit=1
                                      ->  HashAggregate  (cost=5.91..5.95 rows=3 width=12) (never executed)
                                            Group Key: tp_1.bo_san_pham_id
                                            ->  Hash Right Join  (cost=4.97..5.86 rows=6 width=16) (never executed)
                                                  Hash Cond: (gia_hieu_luc_1.bien_the_id = tp_1.bien_the_id)
                                                  ->  HashAggregate  (cost=3.84..4.19 rows=35 width=28) (never executed)
                                                        Group Key: gia_hieu_luc_1.bien_the_id
                                                        ->  Seq Scan on gia_hieu_luc gia_hieu_luc_1  (cost=0.00..3.05 rows=105 width=21) (never executed)
                                                              Filter: (den_ngay IS NULL)
                                                  ->  Hash  (cost=1.06..1.06 rows=6 width=12) (never executed)
                                                        ->  Seq Scan on thanh_phan_bo tp_1  (cost=0.00..1.06 rows=6 width=12) (never executed)
Planning:
  Buffers: shared hit=60
Planning Time: 1.993 ms
Execution Time: 20.959 ms
```

### 6. Tính tồn một mặt hàng (`inventory.ton`), 200044 dòng sổ cái

```
GroupAggregate  (cost=58.37..3199.68 rows=1 width=16) (actual time=3.678..3.679 rows=1 loops=1)
  Group Key: bt.id
  Buffers: shared hit=2865
  ->  Nested Loop Left Join  (cost=58.37..3126.47 rows=4879 width=13) (actual time=0.709..2.739 rows=4878 loops=1)
        Buffers: shared hit=2865
        ->  Index Only Scan using bien_the_pkey on bien_the bt  (cost=0.27..8.28 rows=1 width=4) (actual time=0.005..0.006 rows=1 loops=1)
              Index Cond: (id = ANY ('{1}'::smallint[]))
              Heap Fetches: 0
              Buffers: shared hit=3
        ->  Bitmap Heap Scan on so_cai_ton s  (cost=58.11..3069.40 rows=4879 width=13) (actual time=0.702..2.159 rows=4878 loops=1)
              Recheck Cond: (bien_the_id = bt.id)
              Heap Blocks: exact=2857
              Buffers: shared hit=2862
              ->  Bitmap Index Scan on so_cai_ton_bien_the_idx  (cost=0.00..56.89 rows=4879 width=0) (actual time=0.318..0.318 rows=4878 loops=1)
                    Index Cond: (bien_the_id = bt.id)
                    Buffers: shared hit=5
Planning:
  Buffers: shared hit=7
Planning Time: 0.203 ms
Execution Time: 3.707 ms
```

### 7. Tra giá `GET /api/hang-hoa/tim-kiem`, 41 mặt hàng, 200044 dòng sổ cái

```
Limit  (cost=9467.97..9468.21 rows=2 width=775) (actual time=153.784..153.904 rows=1 loops=1)
  Buffers: shared hit=2929
  ->  Gather Merge  (cost=9467.97..9468.21 rows=2 width=775) (actual time=153.784..153.902 rows=1 loops=1)
        Workers Planned: 2
        Workers Launched: 2
        Buffers: shared hit=2929
        ->  Sort  (cost=8467.95..8467.95 rows=1 width=775) (actual time=51.068..51.074 rows=0 loops=3)
              Sort Key: (similarity(b.tim_kiem, 'giuong 1800 soi'::text)) DESC, b.ten
              Sort Method: quicksort  Memory: 26kB
              Buffers: shared hit=2929
              Worker 0:  Sort Method: quicksort  Memory: 25kB
              Worker 1:  Sort Method: quicksort  Memory: 25kB
              ->  Result  (cost=8456.59..8467.94 rows=1 width=775) (actual time=51.015..51.027 rows=0 loops=3)
                    Buffers: shared hit=2897
                    ->  Parallel Append  (cost=8456.59..8467.92 rows=1 width=772) (actual time=50.999..51.011 rows=0 loops=3)
                          Buffers: shared hit=2897
                          ->  Hash Right Join  (cost=8467.82..8467.92 rows=1 width=759) (actual time=1.150..1.152 rows=0 loops=1)
                                Hash Cond: (tp.bo_san_pham_id = b.id)
                                Buffers: shared hit=25
                                ->  HashAggregate  (cost=5.91..5.95 rows=3 width=12) (never executed)
                                      Group Key: tp.bo_san_pham_id
                                      ->  Hash Right Join  (cost=4.97..5.86 rows=6 width=16) (never executed)
                                            Hash Cond: (gia_hieu_luc.bien_the_id = tp.bien_the_id)
                                            ->  HashAggregate  (cost=3.84..4.19 rows=35 width=28) (never executed)
                                                  Group Key: gia_hieu_luc.bien_the_id
                                                  ->  Seq Scan on gia_hieu_luc  (cost=0.00..3.05 rows=105 width=21) (never executed)
                                                        Filter: (den_ngay IS NULL)
                                            ->  Hash  (cost=1.06..1.06 rows=6 width=12) (never executed)
                                                  ->  Seq Scan on thanh_phan_bo tp  (cost=0.00..1.06 rows=6 width=12) (never executed)
                                ->  Hash  (cost=8461.90..8461.90 rows=1 width=315) (actual time=1.140..1.141 rows=0 loops=1)
                                      Buckets: 1024  Batches: 1  Memory Usage: 8kB
                                      Buffers: shared hit=25
                                      ->  Merge Left Join  (cost=8444.61..8461.90 rows=1 width=315) (actual time=1.139..1.140 rows=0 loops=1)
                                            Merge Cond: (b.id = tp_1.bo_san_pham_id)
                                            Buffers: shared hit=25
                                            ->  Sort  (cost=1.06..1.07 rows=1 width=307) (actual time=1.139..1.139 rows=0 loops=1)
                                                  Sort Key: b.id
                                                  Buffers: shared hit=25
                                                  Worker 1:  Sort Method: quicksort  Memory: 25kB
                                                  ->  Seq Scan on bo_san_pham b  (cost=0.00..1.05 rows=1 width=307) (actual time=1.121..1.121 rows=0 loops=1)
                                                        Filter: (dang_ban AND (tim_kiem ~~ '%giuong%'::text) AND (tim_kiem ~~ '%1800%'::text) AND (tim_kiem ~~ '%soi%'::text))
                                                        Rows Removed by Filter: 3
                                                        Buffers: shared hit=21
                                            ->  GroupAggregate  (cost=8443.55..8460.78 rows=3 width=12) (never executed)
                                                  Group Key: tp_1.bo_san_pham_id
                                                  ->  Nested Loop  (cost=8443.55..8460.56 rows=6 width=16) (never executed)
                                                        Join Filter: (tp_1.bien_the_id = t.bien_the_id)
                                                        ->  Index Scan using thanh_phan_bo_pkey on thanh_phan_bo tp_1  (cost=0.13..12.22 rows=6 width=12) (never executed)
                                                        ->  Materialize  (cost=8443.42..8444.75 rows=41 width=12) (never executed)
                                                              ->  Subquery Scan on t  (cost=8443.42..8444.54 rows=41 width=12) (never executed)
                                                                    ->  HashAggregate  (cost=8443.42..8444.13 rows=41 width=16) (never executed)
                                                                          Group Key: bt.id
                                                                          ->  Hash Right Join  (cost=4.92..5442.76 rows=200044 width=13) (never executed)
                                                                                Hash Cond: (s.bien_the_id = bt.id)
                                                                                ->  Seq Scan on so_cai_ton s  (cost=0.00..4858.44 rows=200044 width=13) (never executed)
                                                                                ->  Hash  (cost=4.41..4.41 rows=41 width=4) (never executed)
                                                                                      ->  Seq Scan on bien_the bt  (cost=0.00..4.41 rows=41 width=4) (never executed)
                          ->  Nested Loop  (cost=8456.59..8458.50 rows=1 width=786) (actual time=151.841..151.866 rows=1 loops=1)
                                Buffers: shared hit=2872
                                ->  Hash Right Join  (cost=8456.46..8457.85 rows=1 width=746) (actual time=151.810..151.833 rows=1 loops=1)
                                      Hash Cond: (bt_2.id = bt_1.id)
                                      Buffers: shared hit=2870
                                      ->  HashAggregate  (cost=8443.42..8444.24 rows=41 width=16) (actual time=151.606..151.616 rows=41 loops=1)
                                            Group Key: bt_2.id
                                            Batches: 1  Memory Usage: 24kB
                                            Buffers: shared hit=2862
                                            ->  Hash Right Join  (cost=4.92..5442.76 rows=200044 width=13) (actual time=0.024..79.148 rows=200044 loops=1)
                                                  Hash Cond: (s_1.bien_the_id = bt_2.id)
                                                  Buffers: shared hit=2862
                                                  ->  Seq Scan on so_cai_ton s_1  (cost=0.00..4858.44 rows=200044 width=13) (actual time=0.006..20.489 rows=200044 loops=1)
                                                        Buffers: shared hit=2858
                                                  ->  Hash  (cost=4.41..4.41 rows=41 width=4) (actual time=0.015..0.016 rows=41 loops=1)
                                                        Buckets: 1024  Batches: 1  Memory Usage: 10kB
                                                        Buffers: shared hit=4
                                                        ->  Seq Scan on bien_the bt_2  (cost=0.00..4.41 rows=41 width=4) (actual time=0.004..0.009 rows=41 loops=1)
                                                              Buffers: shared hit=4
                                      ->  Hash  (cost=13.03..13.03 rows=1 width=734) (actual time=0.176..0.179 rows=1 loops=1)
                                            Buckets: 1024  Batches: 1  Memory Usage: 9kB
                                            Buffers: shared hit=8
                                            ->  Nested Loop Left Join  (cost=10.43..13.03 rows=1 width=734) (actual time=0.167..0.175 rows=1 loops=1)
                                                  Join Filter: (ct.bien_the_id = bt_1.id)
                                                  Rows Removed by Join Filter: 6
                                                  Buffers: shared hit=8
                                                  ->  Hash Join  (cost=10.43..11.90 rows=1 width=721) (actual time=0.154..0.162 rows=1 loops=1)
                                                        Hash Cond: (m.id = bt_1.mau_hang_id)
                                                        Buffers: shared hit=7
                                                        ->  Seq Scan on mau_hang m  (cost=0.00..1.33 rows=33 width=66) (actual time=0.014..0.016 rows=33 loops=1)
                                                              Buffers: shared hit=1
                                                        ->  Hash  (cost=10.42..10.42 rows=1 width=659) (actual time=0.136..0.138 rows=1 loops=1)
                                                              Buckets: 1024  Batches: 1  Memory Usage: 9kB
                                                              Buffers: shared hit=6
                                                              ->  Hash Right Join  (cost=9.62..10.42 rows=1 width=659) (actual time=0.118..0.133 rows=1 loops=1)
                                                                    Hash Cond: (gia_hieu_luc_1.bien_the_id = bt_1.id)
                                                                    Buffers: shared hit=6
                                                                    ->  HashAggregate  (cost=4.89..5.24 rows=35 width=28) (actual time=0.057..0.065 rows=35 loops=1)
                                                                          Group Key: gia_hieu_luc_1.bien_the_id
                                                                          Batches: 1  Memory Usage: 24kB
                                                                          Buffers: shared hit=2
                                                                          ->  Seq Scan on gia_hieu_luc gia_hieu_luc_1  (cost=0.00..3.05 rows=105 width=21) (actual time=0.006..0.020 rows=105 loops=1)
                                                                                Filter: (den_ngay IS NULL)
                                                                                Buffers: shared hit=2
                                                                    ->  Hash  (cost=4.72..4.72 rows=1 width=635) (actual time=0.057..0.058 rows=1 loops=1)
                                                                          Buckets: 1024  Batches: 1  Memory Usage: 9kB
                                                                          Buffers: shared hit=4
                                                                          ->  Seq Scan on bien_the bt_1  (cost=0.00..4.72 rows=1 width=635) (actual time=0.012..0.048 rows=1 loops=1)
                                                                                Filter: (dang_ban AND (tim_kiem ~~ '%giuong%'::text) AND (tim_kiem ~~ '%1800%'::text) AND (tim_kiem ~~ '%soi%'::text))
                                                                                Rows Removed by Filter: 40
                                                                                Buffers: shared hit=4
                                                  ->  Seq Scan on cong_thuc_gia ct  (cost=0.00..1.06 rows=6 width=17) (actual time=0.010..0.011 rows=6 loops=1)
                                                        Buffers: shared hit=1
                                ->  Index Scan using loai_hang_pkey on loai_hang l  (cost=0.13..0.51 rows=1 width=22) (actual time=0.025..0.025 rows=1 loops=1)
                                      Index Cond: (id = m.loai_hang_id)
                                      Buffers: shared hit=2
Planning:
  Buffers: shared hit=41
Planning Time: 2.109 ms
Execution Time: 154.305 ms
```

