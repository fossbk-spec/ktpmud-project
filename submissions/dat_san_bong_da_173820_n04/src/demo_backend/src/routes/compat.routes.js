import express from "express";
import { withTransaction } from "../config/db.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";

function parsePositiveInt(val, message = "ID không hợp lệ") {
  const n = Number(val);
  if (!Number.isInteger(n) || n <= 0) {
    throw new AppError(400, "INVALID_ID", message);
  }
  return n;
}

function getVietnamNow() {
  const now = new Date();
  const vn = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  return {
    dateStr: vn.toISOString().slice(0, 10),
    timeHHMM: vn.toISOString().slice(11, 16),
  };
}

function isPastSlotVN(bookingDate, startTimeHHMM) {
  const { dateStr, timeHHMM } = getVietnamNow();
  if (bookingDate < dateStr) return true;
  if (bookingDate === dateStr && String(startTimeHHMM).slice(0, 5) <= timeHHMM) return true;
  return false;
}

function mapPitchTypeForFrontend(dbType) {
  if (!dbType) return "SAN_7";
  const t = String(dbType).toUpperCase();
  if (t.includes("5")) return "SAN_5";
  if (t.includes("11")) return "SAN_11";
  return "SAN_7";
}

function mapPitchTypeToDb(feType) {
  if (!feType) return "7v7";
  const t = String(feType).toUpperCase();
  if (t.includes("5")) return "5v5";
  if (t.includes("11")) return "11v11";
  return "7v7";
}

function buildWeeklySlotPriceArrays(tsRows, slotPrices = []) {
  const slotIds = [];
  const dows = [];
  const prices = [];
  for (let idx = 0; idx < tsRows.length; idx++) {
    const tid = Number(tsRows[idx].time_slot_id);
    const sp =
      slotPrices.find(
        (item) =>
          (item?.timeSlotId !== undefined && Number(item.timeSlotId) === tid) ||
          (item?.slotNumber !== undefined && Number(item.slotNumber) === idx + 1)
      ) ||
      slotPrices[idx] ||
      {};
    const weekdayPrice = Number(sp.weekdayPrice ?? 400000);
    const weekendPrice = Number(sp.weekendPrice ?? sp.weekdayPrice ?? 500000);
    for (let dow = 1; dow <= 7; dow++) {
      slotIds.push(tid);
      dows.push(dow);
      prices.push(dow >= 6 ? weekendPrice : weekdayPrice);
    }
  }
  return { dows, slotIds, prices };
}

function mapAddOnRow(a) {
  const price = Number(a.price ?? a.unit_price ?? 0);
  const quantity = Number(a.quantity ?? 0);
  const totalPrice = Number(a.totalPrice ?? a.total_price ?? price * quantity);
  const serviceName = a.serviceName ?? a.name ?? a.service_name ?? "";
  return {
    id: Number(a.id ?? a.booking_service_id),
    serviceId: Number(a.serviceId ?? a.service_id),
    serviceName,
    name: serviceName,
    unit: a.unit || "lượt",
    price,
    quantity,
    totalPrice,
  };
}

function formatMonthLabel(monthKey) {
  const [year, month] = String(monthKey || "").split("-");
  if (!year || !month) return String(monthKey || "");
  return `T${Number(month)}/${year}`;
}

async function insertBookingServices(client, bookingId, complexId, servicesInput) {
  if (!Array.isArray(servicesInput) || servicesInput.length === 0) {
    return { total: 0, items: [] };
  }
  let total = 0;
  const items = [];
  for (const item of servicesInput) {
    const serviceId = Number(item?.serviceId);
    const qty = Number(item?.quantity || 0);
    if (!serviceId || qty <= 0) continue;

    const { rows: svcRows } = await client.query(
      `SELECT service_id, name, unit, price FROM venue_services
       WHERE service_id = $1 AND complex_id = $2 AND status = 'ACTIVE'`,
      [serviceId, Number(complexId)]
    );
    if (svcRows.length === 0) {
      throw new AppError(400, "INVALID_SERVICE", `Dịch vụ #${serviceId} không hợp lệ cho cụm sân này`);
    }
    const svc = svcRows[0];
    const unitPrice = Number(svc.price);
    const lineTotal = unitPrice * qty;
    total += lineTotal;

    const { rows: insRows } = await client.query(
      `INSERT INTO booking_services (booking_id, service_id, service_name, unit, unit_price, quantity, total_price)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING booking_service_id`,
      [bookingId, serviceId, svc.name, svc.unit, unitPrice, qty, lineTotal]
    );
    items.push(
      mapAddOnRow({
        id: insRows[0]?.booking_service_id || serviceId,
        serviceId,
        serviceName: svc.name,
        unit: svc.unit,
        price: unitPrice,
        quantity: qty,
        totalPrice: lineTotal,
      })
    );
  }
  return { total, items };
}

const complexMediaInitMap = new WeakMap();

/**
 * Ensure pitch_complexes has description and image_url once per serverless cold start.
 */
async function ensureComplexMediaColumns(pool) {
  let promise = complexMediaInitMap.get(pool);
  if (!promise) {
    promise = pool
      .query(
        `ALTER TABLE pitch_complexes ADD COLUMN IF NOT EXISTS description TEXT;
         ALTER TABLE pitch_complexes ADD COLUMN IF NOT EXISTS image_url TEXT;`
      )
      .catch((err) => {
        complexMediaInitMap.delete(pool);
        throw err;
      });
    complexMediaInitMap.set(pool, promise);
  }
  return promise;
}

export function createCompatRouter(pool) {
  const router = express.Router();

  // =========================================================================
  // 1. PLAYER VENUES / AVAILABILITY / SERVICES
  // =========================================================================

  // GET /api/v1/player/venues -> pitch_complexes + minPrice + ratings (no row multiplication)
  router.get("/player/venues", async (_req, res, next) => {
    try {
      await ensureComplexMediaColumns(pool);
      const { rows } = await pool.query(
        `WITH min_prices AS (
           SELECT p.complex_id, COALESCE(MIN(pws.price), 300000) AS min_price
           FROM pitches p
           LEFT JOIN pitch_weekly_slots pws ON pws.pitch_id = p.pitch_id AND pws.is_active = TRUE
           WHERE p.status = 'ACTIVE'
           GROUP BY p.complex_id
         ),
         complex_ratings AS (
           SELECT p.complex_id,
                  COALESCE(ROUND(AVG(rv.rating)::numeric, 1), 5.0) AS average_rating,
                  COUNT(rv.review_id)::int AS review_count
           FROM pitches p
           LEFT JOIN reviews rv ON rv.pitch_id = p.pitch_id
           WHERE p.status = 'ACTIVE'
           GROUP BY p.complex_id
         )
         SELECT pc.complex_id AS id,
                pc.complex_name AS name,
                CONCAT_WS(', ', pc.address_line, pc.ward, pc.district, pc.province) AS address,
                pc.district,
                pc.province,
                pc.latitude,
                pc.longitude,
                pc.description,
                COALESCE(NULLIF(pc.image_url, ''), '/Old_Trafford.jpg') AS "imageUrl",
                COALESCE(mp.min_price, 300000) AS "minPrice",
                COALESCE(cr.average_rating, 5.0) AS "averageRating",
                COALESCE(cr.review_count, 0) AS "reviewCount"
         FROM pitch_complexes pc
         LEFT JOIN min_prices mp ON mp.complex_id = pc.complex_id
         LEFT JOIN complex_ratings cr ON cr.complex_id = pc.complex_id
         WHERE pc.status = 'ACTIVE'
         ORDER BY pc.complex_id ASC`
      );
      const content = rows.map((r) => ({
        ...r,
        id: Number(r.id),
        latitude: r.latitude !== null ? Number(r.latitude) : 21.0052,
        longitude: r.longitude !== null ? Number(r.longitude) : 105.8431,
        description: r.description ?? null,
        imageUrl: r.imageUrl || "/Old_Trafford.jpg",
        minPrice: Number(r.minPrice),
        averageRating: Number(r.averageRating),
        reviewCount: Number(r.reviewCount),
      }));
      res.set("Cache-Control", "public, max-age=15, stale-while-revalidate=60");
      return res.json({ content, totalPages: 1, totalElements: content.length });
    } catch (err) {
      return next(err);
    }
  });

  // GET /api/v1/player/venues/:venueId/availability?date=YYYY-MM-DD (2 parallel queries, no image row multiplication)
  router.get("/player/venues/:venueId/availability", async (req, res, next) => {
    try {
      await ensureComplexMediaColumns(pool);
      const venueId = parsePositiveInt(req.params.venueId, "ID cụm sân không hợp lệ");
      const dateStr = String(req.query.date || getVietnamNow().dateStr);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        throw new AppError(400, "INVALID_DATE", "Ngày không hợp lệ");
      }
      const dt = new Date(`${dateStr}T00:00:00Z`);
      if (Number.isNaN(dt.getTime()) || dt.toISOString().slice(0, 10) !== dateStr) {
        throw new AppError(400, "INVALID_DATE", "Ngày không hợp lệ");
      }
      const jsDay = dt.getUTCDay();
      const isoDow = jsDay === 0 ? 7 : jsDay;

      const [{ rows: venueRows }, { rows: slotRows }] = await Promise.all([
        pool.query(
          `SELECT complex_id, complex_name, address_line AS address, district,
                  description, image_url AS "imageUrl"
           FROM pitch_complexes
           WHERE complex_id = $1`,
          [venueId]
        ),
        pool.query(
          `SELECT p.pitch_id, p.pitch_name, p.pitch_type, p.deposit_amount,
                  ts.time_slot_id, ts.slot_name, ts.start_time, ts.end_time,
                  COALESCE(pws.price, 400000) AS price,
                  psb.slot_block_id,
                  b.booking_id, b.status AS booking_status
           FROM pitches p
           CROSS JOIN time_slots ts
           LEFT JOIN pitch_weekly_slots pws
             ON pws.pitch_id = p.pitch_id AND pws.time_slot_id = ts.time_slot_id AND pws.day_of_week = $2
           LEFT JOIN pitch_slot_blocks psb
             ON psb.pitch_id = p.pitch_id AND psb.block_date = $3::date AND psb.time_slot_id = ts.time_slot_id
           LEFT JOIN bookings b
             ON b.pitch_id = p.pitch_id AND b.booking_date = $3::date AND b.time_slot_id = ts.time_slot_id
            AND b.status IN ('PENDING', 'WAITING_FOR_DEPOSIT', 'CONFIRMED', 'COMPLETED', 'NO_SHOW')
           WHERE p.complex_id = $1 AND p.status = 'ACTIVE'
           ORDER BY p.pitch_id ASC, ts.start_time ASC`,
          [venueId, isoDow, dateStr]
        ),
      ]);
      if (venueRows.length === 0) throw new AppError(404, "VENUE_NOT_FOUND", "Không tìm thấy cụm sân");
      const venue = venueRows[0];

      const slotOrderMap = new Map();
      let counter = 1;
      const pitchMap = new Map();

      for (const r of slotRows) {
        if (!r.pitch_id) continue;
        const pid = Number(r.pitch_id);
        if (!pitchMap.has(pid)) {
          pitchMap.set(pid, {
            pitchId: pid,
            pitchName: r.pitch_name,
            pitchType: mapPitchTypeForFrontend(r.pitch_type),
            depositAmount: Number(r.deposit_amount),
            slots: [],
          });
        }
        if (r.time_slot_id) {
          const tid = Number(r.time_slot_id);
          if (!slotOrderMap.has(tid)) slotOrderMap.set(tid, counter++);
          const startTime = String(r.start_time).slice(0, 5);
          let status = "AVAILABLE";
          if (r.slot_block_id) status = "BOOKED";
          else if (r.booking_id) {
            status = r.booking_status === "WAITING_FOR_DEPOSIT" || r.booking_status === "PENDING" ? "PENDING" : "BOOKED";
          } else if (isPastSlotVN(dateStr, startTime)) {
            status = "PAST";
          }
          pitchMap.get(pid).slots.push({
            timeSlotId: tid,
            slotNumber: slotOrderMap.get(tid) || tid,
            slotName: r.slot_name,
            startTime,
            endTime: String(r.end_time).slice(0, 5),
            price: Number(r.price),
            status,
          });
        }
      }

      return res.json({
        venueId: Number(venue.complex_id),
        venueName: venue.complex_name,
        address: venue.address ?? null,
        district: venue.district ?? null,
        description: venue.description ?? null,
        imageUrl: venue.imageUrl ?? null,
        date: dateStr,
        pitches: Array.from(pitchMap.values()),
      });
    } catch (err) {
      return next(err);
    }
  });

  // GET /api/v1/player/venues/:venueId/services -> real DB venue_services
  router.get("/player/venues/:venueId/services", async (req, res, next) => {
    try {
      const venueId = parsePositiveInt(req.params.venueId, "ID cụm sân không hợp lệ");
      const { rows } = await pool.query(
        `SELECT service_id AS id, complex_id AS "venueId", name, description, price, unit, status
         FROM venue_services
         WHERE complex_id = $1 AND status = 'ACTIVE'
         ORDER BY service_id ASC`,
        [venueId]
      );
      return res.json(rows.map((r) => ({ ...r, id: Number(r.id), venueId: Number(r.venueId), price: Number(r.price) })));
    } catch (err) {
      return next(err);
    }
  });

  router.get("/admin/venues/:venueId/services", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const venueId = parsePositiveInt(req.params.venueId, "ID cụm sân không hợp lệ");
      const { rows } = await pool.query(
        `SELECT vs.service_id AS id, vs.complex_id AS "venueId", vs.name, vs.description, vs.price, vs.unit, vs.status
         FROM venue_services vs
         JOIN pitch_complexes pc ON pc.complex_id = vs.complex_id
         WHERE vs.complex_id = $1 AND pc.owner_user_id = $2 AND vs.status = 'ACTIVE'
         ORDER BY vs.service_id ASC`,
        [venueId, req.user.userId]
      );
      return res.json(rows.map((r) => ({ ...r, id: Number(r.id), venueId: Number(r.venueId), price: Number(r.price) })));
    } catch (err) {
      return next(err);
    }
  });

  router.post("/admin/venues/:venueId/services", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const venueId = parsePositiveInt(req.params.venueId, "ID cụm sân không hợp lệ");
      const { rows: owned } = await pool.query(
        `SELECT complex_id FROM pitch_complexes WHERE complex_id = $1 AND owner_user_id = $2`,
        [venueId, req.user.userId]
      );
      if (owned.length === 0) throw new AppError(403, "FORBIDDEN", "Không có quyền trên cụm sân này");
      const { name, description, price, unit } = req.body || {};
      const { rows } = await pool.query(
        `INSERT INTO venue_services (complex_id, name, description, price, unit, status)
         VALUES ($1, $2, $3, $4, $5, 'ACTIVE')
         RETURNING service_id AS id, complex_id AS "venueId", name, description, price, unit, status`,
        [venueId, String(name || "Dịch vụ"), description || null, Number(price || 0), String(unit || "lượt")]
      );
      const r = rows[0];
      return res.status(201).json({ ...r, id: Number(r.id), venueId: Number(r.venueId), price: Number(r.price) });
    } catch (err) {
      return next(err);
    }
  });

  router.put("/admin/services/:serviceId", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const serviceId = parsePositiveInt(req.params.serviceId, "ID dịch vụ không hợp lệ");
      const { name, description, price, unit } = req.body || {};
      const { rows } = await pool.query(
        `UPDATE venue_services vs
         SET name = COALESCE($1, vs.name),
             description = COALESCE($2, vs.description),
             price = COALESCE($3, vs.price),
             unit = COALESCE($4, vs.unit)
         FROM pitch_complexes pc
         WHERE vs.service_id = $5 AND pc.complex_id = vs.complex_id AND pc.owner_user_id = $6
         RETURNING vs.service_id AS id, vs.complex_id AS "venueId", vs.name, vs.description, vs.price, vs.unit, vs.status`,
        [name || null, description ?? null, price !== undefined ? Number(price) : null, unit || null, serviceId, req.user.userId]
      );
      if (rows.length === 0) throw new AppError(404, "SERVICE_NOT_FOUND", "Không tìm thấy dịch vụ");
      const r = rows[0];
      return res.json({ ...r, id: Number(r.id), venueId: Number(r.venueId), price: Number(r.price) });
    } catch (err) {
      return next(err);
    }
  });

  router.delete("/admin/services/:serviceId", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const serviceId = parsePositiveInt(req.params.serviceId, "ID dịch vụ không hợp lệ");
      const { rowCount } = await pool.query(
        `UPDATE venue_services vs SET status = 'INACTIVE'
         FROM pitch_complexes pc
         WHERE vs.service_id = $1 AND pc.complex_id = vs.complex_id AND pc.owner_user_id = $2`,
        [serviceId, req.user.userId]
      );
      if (rowCount === 0) throw new AppError(404, "SERVICE_NOT_FOUND", "Không tìm thấy dịch vụ");
      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  });

  // =========================================================================
  // 2. PLAYER BOOKINGS & REVIEWS
  // =========================================================================

  // POST /api/v1/player/bookings -> creates real WAITING_FOR_DEPOSIT 4h hold booking (fast RTT)
  router.post("/player/bookings", requireAuth, async (req, res, next) => {
    try {
      const pitchId = parsePositiveInt(req.body?.pitchId, "Mã sân không hợp lệ");
      const bookingDate = String(req.body?.bookingDate || "");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(bookingDate)) {
        throw new AppError(400, "INVALID_DATE", "Ngày đặt sân không hợp lệ");
      }
      const timeSlotId = parsePositiveInt(req.body?.timeSlotId, "Mã khung giờ không hợp lệ");
      const clientNote = req.body.clientNote || null;
      const servicesInput = Array.isArray(req.body?.services) ? req.body.services : [];

      const dt = new Date(`${bookingDate}T00:00:00Z`);
      if (Number.isNaN(dt.getTime()) || dt.toISOString().slice(0, 10) !== bookingDate) {
        throw new AppError(400, "INVALID_DATE", "Ngày đặt sân không hợp lệ");
      }
      const isoDow = dt.getUTCDay() === 0 ? 7 : dt.getUTCDay();

      const { rows: ctxRows } = await pool.query(
        `SELECT p.pitch_id, p.pitch_name, p.status, p.deposit_amount,
                pc.complex_id, pc.owner_user_id, pc.complex_name,
                pws.price AS weekly_price, ts.start_time, ts.end_time,
                psb.slot_block_id,
                oba.bank_account_id, oba.bank_name, oba.account_number,
                oba.account_holder, oba.transfer_instruction
         FROM pitches p
         JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
         LEFT JOIN pitch_weekly_slots pws
           ON pws.pitch_id = p.pitch_id AND pws.day_of_week = $2 AND pws.time_slot_id = $3 AND pws.is_active = TRUE
         LEFT JOIN time_slots ts ON ts.time_slot_id = pws.time_slot_id
         LEFT JOIN pitch_slot_blocks psb
           ON psb.pitch_id = p.pitch_id AND psb.block_date = $4::date AND psb.time_slot_id = $3
         LEFT JOIN LATERAL (
           SELECT bank_account_id, bank_name, account_number, account_holder, transfer_instruction
           FROM owner_bank_accounts
           WHERE owner_user_id = pc.owner_user_id AND is_active = TRUE
           ORDER BY is_default DESC, bank_account_id DESC
           LIMIT 1
         ) oba ON TRUE
         WHERE p.pitch_id = $1`,
        [pitchId, isoDow, timeSlotId, bookingDate]
      );
      if (ctxRows.length === 0) throw new AppError(404, "PITCH_NOT_FOUND", "Không tìm thấy sân");
      const ctx = ctxRows[0];
      if (ctx.status !== "ACTIVE") throw new AppError(400, "PITCH_INACTIVE", "Sân đang tạm ngưng hoạt động");
      if (!ctx.weekly_price) throw new AppError(400, "SLOT_UNAVAILABLE", "Khung giờ không khả dụng");
      if (ctx.slot_block_id) throw new AppError(409, "SLOT_BLOCKED", "Khung giờ đã bị chủ sân khóa");
      if (isPastSlotVN(bookingDate, String(ctx.start_time).slice(0, 5))) {
        throw new AppError(400, "PAST_SLOT", "Không thể đặt khung giờ đã qua");
      }

      const pitchPrice = Number(ctx.weekly_price);
      const depositAmount = Math.min(Number(ctx.deposit_amount || Math.round(pitchPrice * 0.3)), pitchPrice);
      const bookingCode = `SB-${bookingDate.replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

      const { b, servicesTotal, addOns } = await withTransaction(pool, async (client) => {
        const { rows: bRows } = await client.query(
          `WITH inserted AS (
             INSERT INTO bookings (
               booking_code, client_user_id, pitch_id, booking_date, time_slot_id,
               status, pitch_price, deposit_amount, bank_account_id,
               bank_name_snapshot, account_number_snapshot, account_holder_snapshot,
               transfer_instruction_snapshot, client_note, expires_at
             )
             VALUES (
               $1, $2, $3, $4::date, $5,
               'WAITING_FOR_DEPOSIT', $6, $7, $8,
               $9, $10, $11, $12, $13, CURRENT_TIMESTAMP + INTERVAL '4 hours'
             )
             RETURNING *
           ),
           hist AS (
             INSERT INTO booking_status_history (booking_id, old_status, new_status, changed_by, reason)
             SELECT booking_id, NULL, 'WAITING_FOR_DEPOSIT', $2, 'Đặt sân giữ chỗ 4 giờ' FROM inserted
           ),
           aud AS (
             INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, reason)
             SELECT $2, 'CREATE_BOOKING', 'BOOKING', booking_id, $14 FROM inserted
           )
           SELECT * FROM inserted`,
          [
            bookingCode,
            req.user.userId,
            pitchId,
            bookingDate,
            timeSlotId,
            pitchPrice,
            depositAmount,
            ctx.bank_account_id || null,
            ctx.bank_name || "MB Bank",
            ctx.account_number || "0389999888",
            ctx.account_holder || "CHU SAN DEMO SOCCER BOOKER",
            ctx.transfer_instruction || `Chuyển khoản cọc kèm nội dung: ${bookingCode}`,
            clientNote,
            `Tạo đơn ${bookingCode}`,
          ]
        );
        const insertedBooking = bRows[0];
        const svcResult = await insertBookingServices(
          client,
          Number(insertedBooking.booking_id),
          ctx.complex_id,
          servicesInput
        );
        return { b: insertedBooking, servicesTotal: svcResult.total, addOns: svcResult.items };
      });

      return res.status(201).json({
        id: Number(b.booking_id),
        bookingId: Number(b.booking_id),
        bookingCode: b.booking_code,
        pitchId: Number(b.pitch_id),
        pitchName: ctx.pitch_name,
        venueName: ctx.complex_name,
        bookingDate,
        startTime: String(ctx.start_time).slice(0, 5),
        endTime: String(ctx.end_time).slice(0, 5),
        pitchPrice,
        serviceTotal: servicesTotal,
        totalPrice: pitchPrice + servicesTotal,
        depositAmount,
        addOns,
        status: b.status,
        expiresAt: b.expires_at,
        bankName: b.bank_name_snapshot,
        accountNumber: b.account_number_snapshot,
        accountHolder: b.account_holder_snapshot,
        transferInstruction: b.transfer_instruction_snapshot,
      });
    } catch (err) {
      return next(err);
    }
  });

  // GET /api/v1/player/bookings -> real booking history
  router.get("/player/bookings", requireAuth, async (req, res, next) => {
    try {
      const { rows } = await pool.query(
        `SELECT b.booking_id AS id,
                b.booking_code AS "bookingCode",
                b.pitch_id AS "pitchId",
                p.pitch_name AS "pitchName",
                pc.complex_name AS "venueName",
                b.booking_date::text AS "bookingDate",
                ts.start_time::text AS "startTime",
                ts.end_time::text AS "endTime",
                (b.pitch_price + COALESCE((SELECT SUM(bs.total_price) FROM booking_services bs WHERE bs.booking_id = b.booking_id), 0))::float AS "totalPrice",
                b.deposit_amount::float AS "depositAmount",
                b.status,
                b.expires_at AS "expiresAt",
                b.bank_name_snapshot AS "bankName",
                b.account_number_snapshot AS "accountNumber",
                b.account_holder_snapshot AS "accountHolder",
                b.transfer_instruction_snapshot AS "transferInstruction",
                EXISTS (SELECT 1 FROM reviews rv WHERE rv.booking_id = b.booking_id) AS reviewed,
                EXISTS (SELECT 1 FROM booking_deposit_reports dr WHERE dr.booking_id = b.booking_id) AS "depositReported"
         FROM bookings b
         JOIN pitches p ON p.pitch_id = b.pitch_id
         JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
         JOIN time_slots ts ON ts.time_slot_id = b.time_slot_id
         WHERE b.client_user_id = $1
         ORDER BY b.created_at DESC`,
        [req.user.userId]
      );
      const content = rows.map((r) => ({ ...r, id: Number(r.id), pitchId: Number(r.pitchId) }));
      return res.json({ content, totalPages: 1, totalElements: content.length });
    } catch (err) {
      return next(err);
    }
  });

  // Cancel helpers
  async function handleCancel(req, res, next) {
    try {
      const bookingId = parsePositiveInt(req.params.bookingId, "ID đơn đặt sân không hợp lệ");
      const { rows: bRows } = await pool.query(
        "SELECT booking_id, client_user_id, status FROM bookings WHERE booking_id = $1",
        [bookingId]
      );
      if (bRows.length === 0) throw new AppError(404, "NOT_FOUND", "Không tìm thấy đơn đặt sân");
      if (Number(bRows[0].client_user_id) !== req.user.userId) {
        throw new AppError(403, "FORBIDDEN", "Không có quyền hủy đơn của người khác");
      }
      await pool.query(
        "UPDATE bookings SET status = 'CANCELLED', cancelled_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE booking_id = $1",
        [bookingId]
      );
      await pool.query(
        "INSERT INTO booking_status_history (booking_id, old_status, new_status, changed_by, reason) VALUES ($1, $2, 'CANCELLED', $3, 'Khách hủy đơn')",
        [bookingId, bRows[0].status, req.user.userId]
      );
      return res.json({ success: true });
    } catch (err) {
      return next(err);
    }
  }
  router.patch("/player/bookings/:bookingId/cancel", requireAuth, handleCancel);
  router.post("/player/bookings/:bookingId/cancel-unpaid", requireAuth, handleCancel);

  // POST /api/v1/player/reviews
  router.post("/player/reviews", requireAuth, async (req, res, next) => {
    try {
      const bookingId = parsePositiveInt(req.body?.bookingId, "ID đơn đặt sân không hợp lệ");
      const rating = Number(req.body.rating);
      const content = req.body.content || "";
      const { rows: bRows } = await pool.query(
        "SELECT booking_id, client_user_id, pitch_id, status FROM bookings WHERE booking_id = $1",
        [bookingId]
      );
      if (bRows.length === 0) throw new AppError(404, "NOT_FOUND", "Không tìm thấy đơn");
      if (Number(bRows[0].client_user_id) !== req.user.userId) throw new AppError(403, "FORBIDDEN", "Không có quyền");
      if (bRows[0].status !== "COMPLETED") throw new AppError(400, "INVALID_STATUS", "Chỉ đánh giá sau khi hoàn thành");

      const { rows } = await pool.query(
        "INSERT INTO reviews (booking_id, pitch_id, client_user_id, rating, content) VALUES ($1, $2, $3, $4, $5) RETURNING *",
        [bookingId, bRows[0].pitch_id, req.user.userId, rating, content]
      );
      return res.status(201).json({ ...rows[0], rewardPoints: 0, memberPoints: 0 });
    } catch (err) {
      return next(err);
    }
  });

  // =========================================================================
  // 3. OWNER / ADMIN VENUES, PITCHES, SLOTS & SCHEDULE
  // =========================================================================

  router.get("/admin/venues", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      await ensureComplexMediaColumns(pool);
      const { rows } = await pool.query(
        `SELECT pc.complex_id AS id, pc.complex_name AS name,
                pc.address_line AS address,
                pc.district,
                pc.province,
                pc.description,
                pc.image_url AS "imageUrl",
                pop.contact_phone AS phone, pop.contact_email AS email
         FROM pitch_complexes pc
         LEFT JOIN pitch_owner_profiles pop ON pop.user_id = pc.owner_user_id
         WHERE pc.owner_user_id = $1 AND pc.status = 'ACTIVE'
         ORDER BY pc.complex_id ASC`,
        [req.user.userId]
      );
      const content = rows.map((r) => ({
        ...r,
        id: String(r.id),
        description: r.description ?? null,
        imageUrl: r.imageUrl ?? null,
      }));
      return res.json({ content, totalPages: 1, totalElements: content.length });
    } catch (err) {
      return next(err);
    }
  });

  router.post("/admin/venues", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      await ensureComplexMediaColumns(pool);
      const v = (typeof req.body?.venue === "string" ? JSON.parse(req.body.venue) : req.body) || {};
      const { rows } = await pool.query(
        `INSERT INTO pitch_complexes (owner_user_id, complex_name, address_line, district, province, description, image_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING complex_id AS id, complex_name AS name, address_line AS address, district, description, image_url AS "imageUrl"`,
        [
          req.user.userId,
          v.name || "Cụm sân mới",
          v.address || "Hà Nội",
          v.district || "Hai Bà Trưng",
          v.province || "Hà Nội",
          v.description ?? null,
          v.imageUrl ?? null,
        ]
      );
      return res.status(201).json({
        ...rows[0],
        id: Number(rows[0].id),
        description: rows[0].description ?? null,
        imageUrl: rows[0].imageUrl ?? null,
      });
    } catch (err) {
      return next(err);
    }
  });

  router.get("/admin/venues/:venueId/pitches", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const venueId = parsePositiveInt(req.params.venueId, "ID cụm sân không hợp lệ");
      const { rows: pitches } = await pool.query(
        `SELECT p.*, pc.complex_name
         FROM pitches p
         JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
         WHERE p.complex_id = $1 AND pc.owner_user_id = $2
         ORDER BY p.pitch_id ASC`,
        [venueId, req.user.userId]
      );
      const { rows: slots } = await pool.query("SELECT * FROM time_slots ORDER BY start_time ASC");
      const { rows: ws } = await pool.query(
        `SELECT pws.* FROM pitch_weekly_slots pws
         JOIN pitches p ON p.pitch_id = pws.pitch_id
         WHERE p.complex_id = $1`,
        [venueId]
      );

      const content = pitches.map((p) => {
        const myWs = ws.filter((w) => Number(w.pitch_id) === Number(p.pitch_id));
        const slotPrices = slots.map((s, idx) => {
          const wd = myWs.find((w) => Number(w.time_slot_id) === Number(s.time_slot_id) && w.day_of_week === 1);
          const we = myWs.find((w) => Number(w.time_slot_id) === Number(s.time_slot_id) && w.day_of_week === 7);
          return {
            slotNumber: idx + 1,
            timeSlotId: Number(s.time_slot_id),
            weekdayPrice: wd ? Number(wd.price) : 400000,
            weekendPrice: we ? Number(we.price) : 500000,
          };
        });
        return {
          id: Number(p.pitch_id),
          name: p.pitch_name,
          pitchType: mapPitchTypeForFrontend(p.pitch_type),
          isActive: p.status === "ACTIVE",
          venueId: Number(p.complex_id),
          venueName: p.complex_name,
          basePrice: slotPrices[0]?.weekdayPrice || 400000,
          depositAmount: Number(p.deposit_amount),
          slotPrices,
        };
      });
      return res.json({ content, totalPages: 1, totalElements: content.length });
    } catch (err) {
      return next(err);
    }
  });

  router.post("/admin/venues/:venueId/pitches", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const venueId = parsePositiveInt(req.params.venueId, "ID cụm sân không hợp lệ");
      const { name, pitchType, isActive = true, slotPrices = [] } = req.body;
      const created = await withTransaction(pool, async (client) => {
        const { rows: own } = await client.query(
          `SELECT complex_id FROM pitch_complexes WHERE complex_id = $1 AND owner_user_id = $2`,
          [venueId, req.user.userId]
        );
        if (own.length === 0) throw new AppError(403, "FORBIDDEN", "Không có quyền trên cụm sân này");

        const { rows: pRows } = await client.query(
          `INSERT INTO pitches (complex_id, pitch_name, pitch_type, surface_type, deposit_amount, status)
           VALUES ($1, $2, $3, 'Cỏ nhân tạo', 200000, $4)
           RETURNING *`,
          [venueId, name, mapPitchTypeToDb(pitchType), isActive ? "ACTIVE" : "INACTIVE"]
        );
        const pitch = pRows[0];
        const { rows: tsRows } = await client.query("SELECT time_slot_id FROM time_slots ORDER BY start_time ASC");
        const { dows, slotIds, prices } = buildWeeklySlotPriceArrays(tsRows, slotPrices);
        if (slotIds.length > 0) {
          await client.query(
            `INSERT INTO pitch_weekly_slots (pitch_id, day_of_week, time_slot_id, price, is_active)
             SELECT $1, u.dow, u.slot_id, u.price, TRUE
             FROM UNNEST($2::smallint[], $3::bigint[], $4::numeric[]) AS u(dow, slot_id, price)
             ON CONFLICT (pitch_id, day_of_week, time_slot_id) DO UPDATE SET price = EXCLUDED.price`,
            [pitch.pitch_id, dows, slotIds, prices]
          );
        }
        return {
          id: Number(pitch.pitch_id),
          name: pitch.pitch_name,
          pitchType: mapPitchTypeForFrontend(pitch.pitch_type),
          isActive: pitch.status === "ACTIVE",
          venueId,
        };
      });
      return res.status(201).json(created);
    } catch (err) {
      return next(err);
    }
  });

  router.put("/admin/pitches/:pitchId", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const pitchId = parsePositiveInt(req.params.pitchId, "Mã sân không hợp lệ");
      const { name, pitchType, isActive, slotPrices = [] } = req.body;
      const updated = await withTransaction(pool, async (client) => {
        const { rows } = await client.query(
          `UPDATE pitches p
           SET pitch_name = COALESCE($1, p.pitch_name),
               pitch_type = COALESCE($2, p.pitch_type),
               status = COALESCE($3, p.status),
               updated_at = CURRENT_TIMESTAMP
           FROM pitch_complexes pc
           WHERE p.pitch_id = $4 AND pc.complex_id = p.complex_id AND pc.owner_user_id = $5
           RETURNING p.*`,
          [
            name || null,
            pitchType ? mapPitchTypeToDb(pitchType) : null,
            isActive === undefined ? null : isActive ? "ACTIVE" : "INACTIVE",
            pitchId,
            req.user.userId,
          ]
        );
        if (rows.length === 0) throw new AppError(404, "NOT_FOUND", "Không tìm thấy sân hoặc không có quyền");
        if (Array.isArray(slotPrices) && slotPrices.length > 0) {
          const { rows: tsRows } = await client.query("SELECT time_slot_id FROM time_slots ORDER BY start_time ASC");
          const { dows, slotIds, prices } = buildWeeklySlotPriceArrays(tsRows, slotPrices);
          if (slotIds.length > 0) {
            await client.query(
              `INSERT INTO pitch_weekly_slots (pitch_id, day_of_week, time_slot_id, price, is_active)
               SELECT $1, u.dow, u.slot_id, u.price, TRUE
               FROM UNNEST($2::smallint[], $3::bigint[], $4::numeric[]) AS u(dow, slot_id, price)
               ON CONFLICT (pitch_id, day_of_week, time_slot_id) DO UPDATE SET price = EXCLUDED.price`,
              [pitchId, dows, slotIds, prices]
            );
          }
        }
        return {
          id: Number(rows[0].pitch_id),
          name: rows[0].pitch_name,
          pitchType: mapPitchTypeForFrontend(rows[0].pitch_type),
          isActive: rows[0].status === "ACTIVE",
          venueId: Number(rows[0].complex_id),
        };
      });
      return res.json(updated);
    } catch (err) {
      return next(err);
    }
  });

  router.delete("/admin/pitches/:pitchId", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const pitchId = parsePositiveInt(req.params.pitchId, "Mã sân không hợp lệ");
      await pool.query("UPDATE pitches SET status = 'INACTIVE', updated_at = CURRENT_TIMESTAMP WHERE pitch_id = $1", [
        pitchId,
      ]);
      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  });

  // GET /api/v1/owner/pitches/:pitchId/weekly-slots & slot-blocks (read helpers)
  router.get("/owner/pitches/:pitchId/weekly-slots", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const pitchId = parsePositiveInt(req.params.pitchId, "Mã sân không hợp lệ");
      const { rows } = await pool.query(
        `SELECT pws.*, ts.slot_name, ts.start_time, ts.end_time
         FROM pitch_weekly_slots pws
         JOIN time_slots ts ON ts.time_slot_id = pws.time_slot_id
         WHERE pws.pitch_id = $1 ORDER BY pws.day_of_week, ts.start_time`,
        [pitchId]
      );
      return res.json({ success: true, data: rows });
    } catch (err) {
      return next(err);
    }
  });

  // POST /api/v1/admin/pitches/:pitchId/block-slot -> lock slot for maintenance
  router.post("/admin/pitches/:pitchId/block-slot", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const pitchId = parsePositiveInt(req.params.pitchId, "Mã sân không hợp lệ");
      const blockDate = String(req.body?.blockDate || "");
      const timeSlotId = Number(req.body?.timeSlotId);
      const reason = String(req.body?.reason || "Bảo trì sân").trim() || "Bảo trì sân";
      if (!/^\d{4}-\d{2}-\d{2}$/.test(blockDate) || !Number.isInteger(timeSlotId) || timeSlotId <= 0) {
        throw new AppError(400, "INVALID_INPUT", "Thiếu ngày hoặc khung giờ hợp lệ");
      }

      const block = await withTransaction(pool, async (client) => {
        const { rows: own } = await client.query(
          `SELECT p.pitch_id, pc.owner_user_id
           FROM pitches p
           JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
           WHERE p.pitch_id = $1`,
          [pitchId]
        );
        if (own.length === 0) throw new AppError(404, "PITCH_NOT_FOUND", "Không tìm thấy sân bóng");
        if (Number(own[0].owner_user_id) !== req.user.userId) {
          throw new AppError(403, "FORBIDDEN", "Không có quyền khóa ca trên sân của chủ sân khác");
        }

        const { rows: activeBookings } = await client.query(
          `SELECT booking_id FROM bookings
           WHERE pitch_id = $1 AND booking_date = $2::date AND time_slot_id = $3
             AND status IN ('PENDING', 'WAITING_FOR_DEPOSIT', 'CONFIRMED', 'COMPLETED', 'NO_SHOW')`,
          [pitchId, blockDate, timeSlotId]
        );
        if (activeBookings.length > 0) {
          throw new AppError(409, "SLOT_ALREADY_BOOKED", "Không thể khóa vì khung giờ đã có đơn đặt sân");
        }

        const { rows: bRows } = await client.query(
          `INSERT INTO pitch_slot_blocks (pitch_id, block_date, time_slot_id, reason, created_by)
           VALUES ($1, $2::date, $3, $4, $5)
           ON CONFLICT (pitch_id, block_date, time_slot_id)
           DO UPDATE SET reason = EXCLUDED.reason, created_by = EXCLUDED.created_by
           RETURNING *`,
          [pitchId, blockDate, timeSlotId, reason, req.user.userId]
        );
        await client.query(
          `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, reason)
           VALUES ($1, 'BLOCK_SLOT', 'PITCH_SLOT_BLOCK', $2, $3)`,
          [req.user.userId, bRows[0].slot_block_id, `Khóa ca ${blockDate} (slot #${timeSlotId}): ${reason}`]
        );
        return bRows[0];
      });

      return res.status(201).json({ success: true, data: block });
    } catch (err) {
      return next(err);
    }
  });

  // DELETE /api/v1/admin/pitches/:pitchId/block-slot -> unlock maintenance slot
  router.delete("/admin/pitches/:pitchId/block-slot", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const pitchId = parsePositiveInt(req.params.pitchId, "Mã sân không hợp lệ");
      const blockDate = String(req.query?.blockDate || req.body?.blockDate || "");
      const timeSlotId = Number(req.query?.timeSlotId || req.body?.timeSlotId);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(blockDate) || !Number.isInteger(timeSlotId) || timeSlotId <= 0) {
        throw new AppError(400, "INVALID_INPUT", "Thiếu ngày hoặc khung giờ hợp lệ");
      }

      await withTransaction(pool, async (client) => {
        const { rows: own } = await client.query(
          `SELECT p.pitch_id, pc.owner_user_id
           FROM pitches p
           JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
           WHERE p.pitch_id = $1`,
          [pitchId]
        );
        if (own.length === 0) throw new AppError(404, "PITCH_NOT_FOUND", "Không tìm thấy sân bóng");
        if (Number(own[0].owner_user_id) !== req.user.userId) {
          throw new AppError(403, "FORBIDDEN", "Không có quyền mở khóa ca trên sân của chủ sân khác");
        }

        const { rows: delRows } = await client.query(
          `DELETE FROM pitch_slot_blocks
           WHERE pitch_id = $1 AND block_date = $2::date AND time_slot_id = $3
           RETURNING slot_block_id`,
          [pitchId, blockDate, timeSlotId]
        );
        if (delRows.length === 0) {
          throw new AppError(404, "BLOCK_NOT_FOUND", "Không tìm thấy ca đang khóa bảo trì");
        }
        await client.query(
          `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, reason)
           VALUES ($1, 'UNBLOCK_SLOT', 'PITCH_SLOT_BLOCK', $2, $3)`,
          [req.user.userId, delRows[0].slot_block_id, `Mở khóa ca ${blockDate} (slot #${timeSlotId})`]
        );
      });

      return res.json({ success: true });
    } catch (err) {
      return next(err);
    }
  });

  router.get("/owner/pitches/:pitchId/slot-blocks", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const pitchId = parsePositiveInt(req.params.pitchId, "Mã sân không hợp lệ");
      const { rows } = await pool.query(
        `SELECT psb.*, ts.slot_name, ts.start_time, ts.end_time
         FROM pitch_slot_blocks psb
         JOIN time_slots ts ON ts.time_slot_id = psb.time_slot_id
         WHERE psb.pitch_id = $1 ORDER BY psb.block_date DESC`,
        [pitchId]
      );
      return res.json({ success: true, data: rows });
    } catch (err) {
      return next(err);
    }
  });

  // POST /api/v1/admin/pitches/:pitchId/block-slot -> lock slot for maintenance
  router.post("/admin/pitches/:pitchId/block-slot", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const pitchId = parsePositiveInt(req.params.pitchId, "Mã sân không hợp lệ");
      const blockDate = String(req.body?.blockDate || "");
      const timeSlotId = Number(req.body?.timeSlotId);
      const reason = String(req.body?.reason || "Bảo trì sân").trim() || "Bảo trì sân";
      if (!/^\d{4}-\d{2}-\d{2}$/.test(blockDate) || !Number.isInteger(timeSlotId) || timeSlotId <= 0) {
        throw new AppError(400, "INVALID_INPUT", "Thiếu ngày hoặc khung giờ hợp lệ");
      }

      const block = await withTransaction(pool, async (client) => {
        const { rows: own } = await client.query(
          `SELECT p.pitch_id, pc.owner_user_id
           FROM pitches p
           JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
           WHERE p.pitch_id = $1`,
          [pitchId]
        );
        if (own.length === 0) throw new AppError(404, "PITCH_NOT_FOUND", "Không tìm thấy sân bóng");
        if (Number(own[0].owner_user_id) !== req.user.userId) {
          throw new AppError(403, "FORBIDDEN", "Không có quyền khóa ca trên sân của chủ sân khác");
        }

        const { rows: activeBookings } = await client.query(
          `SELECT booking_id FROM bookings
           WHERE pitch_id = $1 AND booking_date = $2::date AND time_slot_id = $3
             AND status IN ('PENDING', 'WAITING_FOR_DEPOSIT', 'CONFIRMED', 'COMPLETED', 'NO_SHOW')`,
          [pitchId, blockDate, timeSlotId]
        );
        if (activeBookings.length > 0) {
          throw new AppError(409, "SLOT_ALREADY_BOOKED", "Không thể khóa vì khung giờ đã có đơn đặt sân");
        }

        const { rows: bRows } = await client.query(
          `INSERT INTO pitch_slot_blocks (pitch_id, block_date, time_slot_id, reason, created_by)
           VALUES ($1, $2::date, $3, $4, $5)
           ON CONFLICT (pitch_id, block_date, time_slot_id)
           DO UPDATE SET reason = EXCLUDED.reason, created_by = EXCLUDED.created_by
           RETURNING *`,
          [pitchId, blockDate, timeSlotId, reason, req.user.userId]
        );
        await client.query(
          `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, reason)
           VALUES ($1, 'BLOCK_SLOT', 'PITCH_SLOT_BLOCK', $2, $3)`,
          [req.user.userId, bRows[0].slot_block_id, `Khóa ca ${blockDate} (slot #${timeSlotId}): ${reason}`]
        );
        return bRows[0];
      });

      return res.status(201).json({ success: true, data: block });
    } catch (err) {
      return next(err);
    }
  });

  // DELETE /api/v1/admin/pitches/:pitchId/block-slot -> unlock maintenance slot
  router.delete("/admin/pitches/:pitchId/block-slot", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const pitchId = parsePositiveInt(req.params.pitchId, "Mã sân không hợp lệ");
      const blockDate = String(req.query?.blockDate || req.body?.blockDate || "");
      const timeSlotId = Number(req.query?.timeSlotId || req.body?.timeSlotId);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(blockDate) || !Number.isInteger(timeSlotId) || timeSlotId <= 0) {
        throw new AppError(400, "INVALID_INPUT", "Thiếu ngày hoặc khung giờ hợp lệ");
      }

      await withTransaction(pool, async (client) => {
        const { rows: own } = await client.query(
          `SELECT p.pitch_id, pc.owner_user_id
           FROM pitches p
           JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
           WHERE p.pitch_id = $1`,
          [pitchId]
        );
        if (own.length === 0) throw new AppError(404, "PITCH_NOT_FOUND", "Không tìm thấy sân bóng");
        if (Number(own[0].owner_user_id) !== req.user.userId) {
          throw new AppError(403, "FORBIDDEN", "Không có quyền mở khóa ca trên sân của chủ sân khác");
        }

        const { rows: delRows } = await client.query(
          `DELETE FROM pitch_slot_blocks
           WHERE pitch_id = $1 AND block_date = $2::date AND time_slot_id = $3
           RETURNING slot_block_id`,
          [pitchId, blockDate, timeSlotId]
        );
        if (delRows.length === 0) {
          throw new AppError(404, "BLOCK_NOT_FOUND", "Không tìm thấy ca đang khóa bảo trì");
        }
        await client.query(
          `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, reason)
           VALUES ($1, 'UNBLOCK_SLOT', 'PITCH_SLOT_BLOCK', $2, $3)`,
          [req.user.userId, delRows[0].slot_block_id, `Mở khóa ca ${blockDate} (slot #${timeSlotId})`]
        );
      });

      return res.json({ success: true });
    } catch (err) {
      return next(err);
    }
  });

  // =========================================================================
  // 4. OWNER BOOKINGS, SCHEDULES & DASHBOARD STATS
  // =========================================================================

  router.get("/admin/bookings", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const venueId = req.query.venueId ? Number(req.query.venueId) : null;
      const { rows } = await pool.query(
        `SELECT b.booking_id AS id,
                b.booking_code AS "bookingCode",
                u.full_name AS "customerName",
                u.phone AS "customerPhone",
                pc.complex_name AS "venueName",
                p.pitch_name AS "pitchName",
                b.booking_date::text AS "bookingDate",
                ts.start_time::text AS "startTime",
                ts.end_time::text AS "endTime",
                b.pitch_price::float AS "pitchPrice",
                COALESCE((SELECT SUM(bs.total_price) FROM booking_services bs WHERE bs.booking_id = b.booking_id), 0)::float AS "serviceTotal",
                (b.pitch_price + COALESCE((SELECT SUM(bs.total_price) FROM booking_services bs WHERE bs.booking_id = b.booking_id), 0))::float AS "totalPrice",
                b.deposit_amount::float AS "depositAmount",
                b.status,
                b.expires_at AS "expiresAt",
                bdr.reported_amount::float AS "reportedAmount",
                bdr.status AS "depositReportStatus",
                bdr.client_message AS "depositNote",
                COALESCE(NULLIF(BTRIM(b.client_note), ''), bdr.client_message) AS "clientNote",
                COALESCE((
                  SELECT json_agg(
                    json_build_object(
                      'id', bs.booking_service_id,
                      'serviceId', bs.service_id,
                      'serviceName', bs.service_name,
                      'name', bs.service_name,
                      'unit', bs.unit,
                      'price', bs.unit_price::float,
                      'quantity', bs.quantity,
                      'totalPrice', bs.total_price::float
                    ) ORDER BY bs.booking_service_id ASC
                  )
                  FROM booking_services bs
                  WHERE bs.booking_id = b.booking_id
                ), '[]'::json) AS "addOns"
         FROM bookings b
         JOIN pitches p ON p.pitch_id = b.pitch_id
         JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
         JOIN time_slots ts ON ts.time_slot_id = b.time_slot_id
         JOIN users u ON u.user_id = b.client_user_id
         LEFT JOIN LATERAL (
           SELECT reported_amount, status, client_message
           FROM booking_deposit_reports
           WHERE booking_id = b.booking_id
           ORDER BY created_at DESC
           LIMIT 1
         ) bdr ON TRUE
         WHERE pc.owner_user_id = $1
           AND ($2::bigint IS NULL OR pc.complex_id = $2::bigint)
         ORDER BY b.created_at DESC
         LIMIT 200`,
        [req.user.userId, venueId]
      );
      const content = rows.map((r) => ({
        ...r,
        id: Number(r.id),
        pitchPrice: Number(r.pitchPrice),
        serviceTotal: Number(r.serviceTotal || 0),
        totalPrice: Number(r.totalPrice),
        depositAmount: Number(r.depositAmount),
        depositNote: r.depositNote || null,
        clientNote: r.clientNote || null,
        addOns: Array.isArray(r.addOns) ? r.addOns.map(mapAddOnRow) : [],
      }));
      return res.json({ content, totalPages: 1, totalElements: content.length });
    } catch (err) {
      return next(err);
    }
  });

  router.get("/admin/bookings/schedules", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const dateStr = String(req.query.date || new Date().toISOString().slice(0, 10));
      const venueId = req.query.venueId && req.query.venueId !== "ALL" ? Number(req.query.venueId) : null;
      const dt = new Date(`${dateStr}T00:00:00Z`);
      const isoDow = dt.getUTCDay() === 0 ? 7 : dt.getUTCDay();

      const { rows: matrix } = await pool.query(
        `SELECT p.pitch_id, p.pitch_name, pc.complex_name,
                ts.time_slot_id, ts.start_time, ts.end_time,
                COALESCE(pws.price, 400000) AS price,
                psb.slot_block_id, psb.reason AS block_reason,
                b.booking_id, b.status AS booking_status, b.deposit_amount,
                u.full_name AS customer_name, u.phone AS customer_phone
         FROM pitches p
         JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
         CROSS JOIN time_slots ts
         LEFT JOIN pitch_weekly_slots pws ON pws.pitch_id = p.pitch_id AND pws.time_slot_id = ts.time_slot_id AND pws.day_of_week = $2
         LEFT JOIN pitch_slot_blocks psb ON psb.pitch_id = p.pitch_id AND psb.block_date = $3::date AND psb.time_slot_id = ts.time_slot_id
         LEFT JOIN bookings b ON b.pitch_id = p.pitch_id AND b.booking_date = $3::date AND b.time_slot_id = ts.time_slot_id
           AND b.status IN ('PENDING', 'WAITING_FOR_DEPOSIT', 'CONFIRMED', 'COMPLETED', 'NO_SHOW')
         LEFT JOIN users u ON u.user_id = b.client_user_id
         WHERE pc.owner_user_id = $1 AND p.status = 'ACTIVE'
           AND ($4::bigint IS NULL OR pc.complex_id = $4::bigint)
         ORDER BY pc.complex_id, p.pitch_id, ts.start_time`,
        [req.user.userId, isoDow, dateStr, venueId]
      );

      const pitchMap = new Map();
      for (const m of matrix) {
        const pid = Number(m.pitch_id);
        if (!pitchMap.has(pid)) {
          pitchMap.set(pid, {
            pitchId: pid,
            pitchName: m.pitch_name,
            venueName: m.complex_name,
            slots: [],
          });
        }
        const entry = pitchMap.get(pid);
        let status = "AVAILABLE";
        if (m.slot_block_id) status = "MAINTENANCE";
        else if (m.booking_id) status = "BOOKED";
        entry.slots.push({
          timeSlotId: Number(m.time_slot_id),
          slotNumber: entry.slots.length + 1,
          startTime: String(m.start_time).slice(0, 5),
          endTime: String(m.end_time).slice(0, 5),
          status,
          customerName: m.customer_name || (m.slot_block_id ? m.block_reason || "Bảo trì" : null),
          customerPhone: m.customer_phone || null,
          depositAmount: m.deposit_amount ? Number(m.deposit_amount) : 0,
          price: Number(m.price),
        });
      }
      return res.json(Array.from(pitchMap.values()));
    } catch (err) {
      return next(err);
    }
  });

  router.get("/admin/bookings/:bookingId", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const bookingId = parsePositiveInt(req.params.bookingId, "ID đơn đặt sân không hợp lệ");
      const { rows } = await pool.query(
        `SELECT b.*, p.pitch_name, pc.complex_id, pc.complex_name, ts.start_time, ts.end_time,
                u.full_name AS customer_name, u.phone AS customer_phone, u.email AS customer_email,
                bdr.reported_amount, bdr.status AS deposit_report_status, bdr.client_message AS deposit_note
         FROM bookings b
         JOIN pitches p ON p.pitch_id = b.pitch_id
         JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
         JOIN time_slots ts ON ts.time_slot_id = b.time_slot_id
         JOIN users u ON u.user_id = b.client_user_id
         LEFT JOIN LATERAL (
           SELECT reported_amount, status, client_message
           FROM booking_deposit_reports
           WHERE booking_id = b.booking_id
           ORDER BY created_at DESC
           LIMIT 1
         ) bdr ON TRUE
         WHERE b.booking_id = $1 AND pc.owner_user_id = $2`,
        [bookingId, req.user.userId]
      );
      if (rows.length === 0) throw new AppError(404, "NOT_FOUND", "Không tìm thấy đơn đặt sân");
      const b = rows[0];
      const { rows: addonRows } = await pool.query(
        `SELECT booking_service_id AS id, service_id AS "serviceId", service_name AS "serviceName",
                unit, unit_price AS price, quantity, total_price AS "totalPrice"
         FROM booking_services
         WHERE booking_id = $1
         ORDER BY booking_service_id ASC`,
        [Number(b.booking_id)]
      );
      const addOns = addonRows.map(mapAddOnRow);
      const serviceTotal = addOns.reduce((sum, a) => sum + a.totalPrice, 0);
      const pitchPrice = Number(b.pitch_price);
      const depositNote = b.deposit_note || null;
      const clientNote = (b.client_note && String(b.client_note).trim()) || depositNote || null;
      return res.json({
        id: Number(b.booking_id),
        bookingCode: b.booking_code,
        venueId: Number(b.complex_id),
        venueName: b.complex_name,
        pitchName: b.pitch_name,
        bookingDate: b.booking_date,
        startTime: String(b.start_time).slice(0, 5),
        endTime: String(b.end_time).slice(0, 5),
        status: b.status,
        customerName: b.customer_name,
        customerPhone: b.customer_phone,
        customerEmail: b.customer_email,
        pitchPrice,
        serviceTotal,
        totalPrice: pitchPrice + serviceTotal,
        depositAmount: Number(b.deposit_amount),
        paymentStatus: b.status === "CONFIRMED" || b.status === "COMPLETED" ? "PAID" : "PENDING",
        reportedAmount: b.reported_amount !== null && b.reported_amount !== undefined ? Number(b.reported_amount) : null,
        depositReportStatus: b.deposit_report_status || null,
        depositNote,
        clientNote,
        adminNote: b.owner_note,
        createdAt: b.created_at,
        updatedAt: b.updated_at,
        addOns,
      });
    } catch (err) {
      return next(err);
    }
  });

  // PATCH /api/v1/admin/bookings/:orderId/status
  router.patch("/admin/bookings/:orderId/status", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const bookingId = parsePositiveInt(req.params.orderId, "ID đơn đặt sân không hợp lệ");
      const nextStatusRaw = String(req.body.status || "").toUpperCase();
      const adminNote = req.body.adminNote || "";

      await withTransaction(pool, async (client) => {
        const { rows } = await client.query(
          `SELECT b.*, pc.owner_user_id FROM bookings b
           JOIN pitches p ON p.pitch_id = b.pitch_id
           JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
           WHERE b.booking_id = $1`,
          [bookingId]
        );
        if (rows.length === 0) throw new AppError(404, "NOT_FOUND", "Không tìm thấy đơn");
        const b = rows[0];
        if (Number(b.owner_user_id) !== req.user.userId) throw new AppError(403, "FORBIDDEN", "Không có quyền");

        const targetStatus =
          nextStatusRaw === "BOOKED" || nextStatusRaw === "CONFIRMED"
            ? "CONFIRMED"
            : nextStatusRaw === "COMPLETED"
            ? "COMPLETED"
            : nextStatusRaw === "NO_SHOW"
            ? "NO_SHOW"
            : "CANCELLED";

        await client.query(
          `UPDATE bookings SET status = $1::booking_status, owner_note = COALESCE($2, owner_note),
             confirmed_at = CASE WHEN $1::text = 'CONFIRMED' THEN CURRENT_TIMESTAMP ELSE confirmed_at END,
             completed_at = CASE WHEN $1::text = 'COMPLETED' THEN CURRENT_TIMESTAMP ELSE completed_at END,
             cancelled_at = CASE WHEN $1::text = 'CANCELLED' THEN CURRENT_TIMESTAMP ELSE cancelled_at END,
             updated_at = CURRENT_TIMESTAMP
           WHERE booking_id = $3`,
          [targetStatus, adminNote, bookingId]
        );

        if (targetStatus === "CONFIRMED" && b.status !== "CONFIRMED") {
          const amt = Number(b.deposit_amount) > 0 ? Number(b.deposit_amount) : Number(b.pitch_price);
          await client.query(
            `INSERT INTO financial_entries (owner_user_id, booking_id, entry_type, amount, description, recorded_by)
             VALUES ($1, $2, 'RECEIVED', $3, $4, $1)`,
            [req.user.userId, bookingId, amt, `Xác nhận cọc đơn ${b.booking_code}`]
          );
          await client.query(
            `UPDATE booking_deposit_reports SET status = 'CONFIRMED', reviewed_by = $1, reviewed_at = CURRENT_TIMESTAMP
             WHERE booking_id = $2 AND status = 'REPORTED'`,
            [req.user.userId, bookingId]
          );
        }

        await client.query(
          `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, reason)
           VALUES ($1, $2, 'BOOKING', $3, $4)`,
          [req.user.userId, `STATUS_${targetStatus}`, bookingId, adminNote || `Chuyển sang ${targetStatus}`]
        );
      });

      return res.json({ success: true });
    } catch (err) {
      return next(err);
    }
  });

  // GET /api/v1/admin/bookings/:bookingId/available-services
  router.get("/admin/bookings/:bookingId/available-services", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const bookingId = parsePositiveInt(req.params.bookingId, "ID đơn đặt sân không hợp lệ");
      const { rows: bRows } = await pool.query(
        `SELECT pc.complex_id, pc.owner_user_id
         FROM bookings b
         JOIN pitches p ON p.pitch_id = b.pitch_id
         JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
         WHERE b.booking_id = $1`,
        [bookingId]
      );
      if (bRows.length === 0) throw new AppError(404, "NOT_FOUND", "Không tìm thấy đơn đặt sân");
      if (Number(bRows[0].owner_user_id) !== req.user.userId) {
        throw new AppError(403, "FORBIDDEN", "Không có quyền truy cập đơn đặt sân này");
      }
      const { rows } = await pool.query(
        `SELECT service_id AS id, complex_id AS "venueId", name, description, price, unit, status
         FROM venue_services
         WHERE complex_id = $1 AND status = 'ACTIVE'
         ORDER BY service_id ASC`,
        [Number(bRows[0].complex_id)]
      );
      return res.json(rows.map((r) => ({ ...r, id: Number(r.id), venueId: Number(r.venueId), price: Number(r.price) })));
    } catch (err) {
      return next(err);
    }
  });

  // POST /api/v1/admin/bookings/:bookingId/settle (Cộng bill dịch vụ & chốt hóa đơn)
  router.post("/admin/bookings/:bookingId/settle", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const bookingId = parsePositiveInt(req.params.bookingId, "ID đơn đặt sân không hợp lệ");
      const servicesInput = Array.isArray(req.body?.services) ? req.body.services : [];
      const paymentMethod = String(req.body?.paymentMethod || "CASH");
      const adminNote = req.body?.adminNote ? String(req.body.adminNote) : null;

      const settledDetail = await withTransaction(pool, async (client) => {
        const { rows } = await client.query(
          `SELECT b.*, p.pitch_name, pc.complex_id, pc.complex_name, pc.owner_user_id,
                  ts.start_time, ts.end_time,
                  u.full_name AS customer_name, u.phone AS customer_phone, u.email AS customer_email,
                  bdr.client_message AS deposit_note
           FROM bookings b
           JOIN pitches p ON p.pitch_id = b.pitch_id
           JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
           JOIN time_slots ts ON ts.time_slot_id = b.time_slot_id
           JOIN users u ON u.user_id = b.client_user_id
           LEFT JOIN LATERAL (
             SELECT client_message
             FROM booking_deposit_reports
             WHERE booking_id = b.booking_id
             ORDER BY created_at DESC
             LIMIT 1
           ) bdr ON TRUE
           WHERE b.booking_id = $1`,
          [bookingId]
        );
        if (rows.length === 0) throw new AppError(404, "NOT_FOUND", "Không tìm thấy đơn đặt sân");
        const b = rows[0];
        if (Number(b.owner_user_id) !== req.user.userId) {
          throw new AppError(403, "FORBIDDEN", "Không có quyền chốt hóa đơn sân của chủ sân khác");
        }
        if (b.status === "CANCELLED" || b.status === "EXPIRED" || b.status === "REJECTED") {
          throw new AppError(409, "INVALID_STATUS", "Không thể chốt hóa đơn cho đơn đã hủy hoặc hết hạn");
        }

        const { rows: existingSvcRows } = await client.query(
          `SELECT COALESCE(SUM(total_price), 0)::float AS total
           FROM booking_services
           WHERE booking_id = $1`,
          [bookingId]
        );
        const existingServicesTotal = Number(existingSvcRows[0]?.total || 0);
        const { total: newServicesTotal } = await insertBookingServices(client, bookingId, b.complex_id, servicesInput);

        const depositPaid = b.status === "CONFIRMED" || b.status === "COMPLETED" ? Number(b.deposit_amount || 0) : 0;
        const unpaidExistingServices = b.status === "COMPLETED" ? 0 : existingServicesTotal;
        const settleAmount =
          Math.max(0, Number(b.pitch_price) + unpaidExistingServices - depositPaid) + newServicesTotal;

        if (settleAmount > 0) {
          const totalSettledServices = unpaidExistingServices + newServicesTotal;
          await client.query(
            `INSERT INTO financial_entries (owner_user_id, booking_id, entry_type, amount, description, recorded_by)
             VALUES ($1, $2, 'RECEIVED', $3, $4, $1)`,
            [
              req.user.userId,
              bookingId,
              settleAmount,
              `Chốt hóa đơn ${b.booking_code} (${paymentMethod}${totalSettledServices > 0 ? `, dịch vụ ${totalSettledServices.toLocaleString("vi-VN")}đ` : ""})`,
            ]
          );
        }

        await client.query(
          `UPDATE bookings
           SET status = 'COMPLETED'::booking_status,
               completed_at = COALESCE(completed_at, CURRENT_TIMESTAMP),
               owner_note = COALESCE($1, owner_note),
               updated_at = CURRENT_TIMESTAMP
           WHERE booking_id = $2`,
          [adminNote, bookingId]
        );

        await client.query(
          `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, reason)
           VALUES ($1, 'SETTLE_BOOKING', 'BOOKING', $2, $3)`,
          [req.user.userId, bookingId, adminNote || `Chốt hóa đơn (${paymentMethod})`]
        );

        const { rows: addonRows } = await client.query(
          `SELECT booking_service_id AS id, service_id AS "serviceId", service_name AS "serviceName",
                  unit, unit_price AS price, quantity, total_price AS "totalPrice"
           FROM booking_services
           WHERE booking_id = $1
           ORDER BY booking_service_id ASC`,
          [bookingId]
        );

        const addOns = addonRows.map(mapAddOnRow);
        const totalAddOns = addOns.reduce((sum, a) => sum + a.totalPrice, 0);
        const pitchPrice = Number(b.pitch_price);
        const depositNote = b.deposit_note || null;
        const clientNote = (b.client_note && String(b.client_note).trim()) || depositNote || null;

        return {
          id: Number(b.booking_id),
          bookingCode: b.booking_code,
          venueId: Number(b.complex_id),
          venueName: b.complex_name,
          pitchName: b.pitch_name,
          bookingDate: b.booking_date,
          startTime: String(b.start_time).slice(0, 5),
          endTime: String(b.end_time).slice(0, 5),
          status: "COMPLETED",
          customerName: b.customer_name,
          customerPhone: b.customer_phone,
          customerEmail: b.customer_email,
          pitchPrice,
          serviceTotal: totalAddOns,
          totalPrice: pitchPrice + totalAddOns,
          depositAmount: Number(b.deposit_amount),
          paymentStatus: "PAID",
          depositNote,
          clientNote,
          adminNote: adminNote ?? b.owner_note,
          createdAt: b.created_at,
          updatedAt: new Date().toISOString(),
          addOns,
        };
      });

      return res.json(settledDetail);
    } catch (err) {
      return next(err);
    }
  });

  router.get("/admin/dashboard/stats", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const facilityId =
        req.query.facilityId && req.query.facilityId !== "ALL" && req.query.facilityId !== "all"
          ? Number(req.query.facilityId)
          : null;
      const [{ rows: summary }, { rows: perf }, { rows: svcRows }, { rows: monthlyRows }] = await Promise.all([
        pool.query(
          `WITH svc_per_booking AS (
             SELECT bs.booking_id, COALESCE(SUM(bs.total_price), 0) AS service_total
             FROM booking_services bs
             GROUP BY bs.booking_id
           )
           SELECT
             COALESCE(SUM(CASE WHEN b.status IN ('CONFIRMED','COMPLETED') THEN b.pitch_price ELSE 0 END), 0)::float AS pitch_revenue,
             COALESCE(SUM(CASE WHEN b.status IN ('CONFIRMED','COMPLETED') THEN COALESCE(spb.service_total, 0) ELSE 0 END), 0)::float AS service_revenue,
             COALESCE(SUM(CASE WHEN b.status IN ('CONFIRMED','COMPLETED') THEN b.pitch_price + COALESCE(spb.service_total, 0) ELSE 0 END), 0)::float AS total_revenue,
             COUNT(b.booking_id)::int AS total_bookings,
             COUNT(b.booking_id) FILTER (WHERE b.status IN ('CANCELLED','REJECTED','EXPIRED'))::int AS canceled_bookings,
             COUNT(DISTINCT b.client_user_id)::int AS unique_customers,
             COALESCE(SUM(CASE WHEN b.status IN ('CONFIRMED','COMPLETED') THEN EXTRACT(EPOCH FROM (ts.end_time - ts.start_time)) / 3600.0 ELSE 0 END), 0)::float AS actual_used_hours
           FROM bookings b
           JOIN pitches p ON p.pitch_id = b.pitch_id
           JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
           JOIN time_slots ts ON ts.time_slot_id = b.time_slot_id
           LEFT JOIN svc_per_booking spb ON spb.booking_id = b.booking_id
           WHERE pc.owner_user_id = $1
             AND ($2::bigint IS NULL OR pc.complex_id = $2::bigint)`,
          [req.user.userId, facilityId]
        ),
        pool.query(
          `WITH svc_per_booking AS (
             SELECT bs.booking_id, COALESCE(SUM(bs.total_price), 0) AS service_total
             FROM booking_services bs
             GROUP BY bs.booking_id
           )
           SELECT p.pitch_id AS "pitchId",
                  p.pitch_name AS "pitchName",
                  COUNT(b.booking_id) FILTER (WHERE b.status IN ('CONFIRMED','COMPLETED','WAITING_FOR_DEPOSIT'))::int AS "bookingCount",
                  COALESCE(SUM(CASE WHEN b.status IN ('CONFIRMED','COMPLETED') THEN b.pitch_price ELSE 0 END), 0)::float AS "pitchRevenue",
                  COALESCE(SUM(CASE WHEN b.status IN ('CONFIRMED','COMPLETED') THEN COALESCE(spb.service_total, 0) ELSE 0 END), 0)::float AS "serviceRevenue",
                  COALESCE(SUM(CASE WHEN b.status IN ('CONFIRMED','COMPLETED') THEN b.pitch_price + COALESCE(spb.service_total, 0) ELSE 0 END), 0)::float AS revenue
           FROM pitches p
           JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
           LEFT JOIN bookings b ON b.pitch_id = p.pitch_id
           LEFT JOIN svc_per_booking spb ON spb.booking_id = b.booking_id
           WHERE pc.owner_user_id = $1 AND ($2::bigint IS NULL OR pc.complex_id = $2::bigint)
           GROUP BY p.pitch_id, p.pitch_name
           ORDER BY "bookingCount" DESC, p.pitch_id ASC`,
          [req.user.userId, facilityId]
        ),
        pool.query(
          `SELECT bs.service_id AS "serviceId",
                  bs.service_name AS "serviceName",
                  bs.unit,
                  COALESCE(SUM(bs.quantity), 0)::int AS "quantitySold",
                  COALESCE(SUM(bs.total_price), 0)::float AS revenue
           FROM booking_services bs
           JOIN bookings b ON b.booking_id = bs.booking_id
           JOIN pitches p ON p.pitch_id = b.pitch_id
           JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
           WHERE pc.owner_user_id = $1
             AND ($2::bigint IS NULL OR pc.complex_id = $2::bigint)
             AND b.status IN ('CONFIRMED', 'COMPLETED')
           GROUP BY bs.service_id, bs.service_name, bs.unit
           ORDER BY revenue DESC, "quantitySold" DESC, bs.service_id ASC`,
          [req.user.userId, facilityId]
        ),
        pool.query(
          `WITH svc_per_booking AS (
             SELECT bs.booking_id, COALESCE(SUM(bs.total_price), 0) AS service_total
             FROM booking_services bs
             GROUP BY bs.booking_id
           )
           SELECT TO_CHAR(b.booking_date, 'YYYY-MM') AS month,
                  COALESCE(SUM(CASE WHEN b.status IN ('CONFIRMED','COMPLETED') THEN b.pitch_price ELSE 0 END), 0)::float AS "pitchRevenue",
                  COALESCE(SUM(CASE WHEN b.status IN ('CONFIRMED','COMPLETED') THEN COALESCE(spb.service_total, 0) ELSE 0 END), 0)::float AS "serviceRevenue",
                  COALESCE(SUM(CASE WHEN b.status IN ('CONFIRMED','COMPLETED') THEN b.pitch_price + COALESCE(spb.service_total, 0) ELSE 0 END), 0)::float AS "totalRevenue",
                  COUNT(b.booking_id) FILTER (WHERE b.status IN ('CONFIRMED','COMPLETED'))::int AS "bookingCount"
           FROM bookings b
           JOIN pitches p ON p.pitch_id = b.pitch_id
           JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
           LEFT JOIN svc_per_booking spb ON spb.booking_id = b.booking_id
           WHERE pc.owner_user_id = $1
             AND ($2::bigint IS NULL OR pc.complex_id = $2::bigint)
           GROUP BY TO_CHAR(b.booking_date, 'YYYY-MM')
           HAVING COUNT(b.booking_id) FILTER (WHERE b.status IN ('CONFIRMED','COMPLETED')) > 0
              OR COALESCE(SUM(CASE WHEN b.status IN ('CONFIRMED','COMPLETED') THEN b.pitch_price + COALESCE(spb.service_total, 0) ELSE 0 END), 0) > 0
           ORDER BY month ASC`,
          [req.user.userId, facilityId]
        ),
      ]);

      const st = summary[0];
      const totalSlots = Math.max(perf.length * 6, 1);
      const occupancyRate = Math.min(100, Math.round((st.total_bookings / totalSlots) * 100));
      const pitchPerformances = perf.map((item) => ({
        pitchId: Number(item.pitchId),
        pitchName: item.pitchName,
        bookingCount: Number(item.bookingCount),
        pitchRevenue: Number(item.pitchRevenue || 0),
        serviceRevenue: Number(item.serviceRevenue || 0),
        revenue: Number(item.revenue || 0),
      }));
      const serviceBreakdown = svcRows.map((item) => ({
        serviceId: Number(item.serviceId),
        serviceName: item.serviceName,
        unit: item.unit || "lượt",
        quantitySold: Number(item.quantitySold || 0),
        revenue: Number(item.revenue || 0),
      }));
      const monthlyRevenue = monthlyRows.map((item) => ({
        month: item.month,
        label: formatMonthLabel(item.month),
        pitchRevenue: Number(item.pitchRevenue || 0),
        serviceRevenue: Number(item.serviceRevenue || 0),
        totalRevenue: Number(item.totalRevenue || 0),
        bookingCount: Number(item.bookingCount || 0),
      }));

      return res.json({
        totalRevenue: Number(st.total_revenue || 0),
        pitchRevenue: Number(st.pitch_revenue || 0),
        serviceRevenue: Number(st.service_revenue || 0),
        totalBookings: Number(st.total_bookings || 0),
        canceledBookings: Number(st.canceled_bookings || 0),
        uniqueCustomers: Number(st.unique_customers || 0),
        occupancyRate,
        actualUsedHours: Number((st.actual_used_hours || 0).toFixed(1)),
        pitchPerformances,
        serviceBreakdown,
        monthlyRevenue,
      });
    } catch (err) {
      return next(err);
    }
  });

  router.get("/admin/dashboard/recent-orders", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const { rows } = await pool.query(
        `SELECT b.booking_id AS id, u.full_name AS "customerName", p.pitch_name AS "fieldName",
                CONCAT(ts.start_time::text, ' - ', b.booking_date::text) AS "bookingTime",
                (b.pitch_price + COALESCE((SELECT SUM(bs.total_price) FROM booking_services bs WHERE bs.booking_id = b.booking_id), 0))::float AS price, b.status
         FROM bookings b
         JOIN pitches p ON p.pitch_id = b.pitch_id
         JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
         JOIN time_slots ts ON ts.time_slot_id = b.time_slot_id
         JOIN users u ON u.user_id = b.client_user_id
         WHERE pc.owner_user_id = $1
         ORDER BY b.created_at DESC LIMIT 8`,
        [req.user.userId]
      );
      return res.json(rows.map((r) => ({ ...r, id: Number(r.id) })));
    } catch (err) {
      return next(err);
    }
  });

  router.get("/admin/activity-logs", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const { rows } = await pool.query(
        `SELECT al.audit_log_id AS id,
                COALESCE(u.full_name, 'Hệ thống') AS "userName",
                COALESCE(u.full_name, 'Hệ thống') AS "actorName",
                al.action AS "actionType",
                al.entity_type AS "targetType",
                al.entity_type AS "entityType",
                al.entity_id AS "targetId",
                al.reason AS description,
                al.created_at AS "createdAt"
         FROM audit_logs al
         LEFT JOIN users u ON u.user_id = al.actor_user_id
         WHERE al.actor_user_id = $1
         ORDER BY al.created_at DESC LIMIT 20`,
        [req.user.userId]
      );
      return res.json({
        content: rows.map((r) => ({
          ...r,
          id: Number(r.id),
          targetId: r.targetId !== null && r.targetId !== undefined ? Number(r.targetId) : null,
        })),
        totalPages: 1,
        totalElements: rows.length,
      });
    } catch (err) {
      return next(err);
    }
  });

  // Notifications stub backed by real recent bookings (prevents 404 polling noise)
  router.get("/notifications", requireAuth, async (req, res, next) => {
    try {
      const { rows } = await pool.query(
        `SELECT b.booking_id AS id,
                CONCAT('Đơn đặt sân ', b.booking_code) AS title,
                CONCAT(p.pitch_name, ' - Trạng thái: ', b.status) AS message,
                b.created_at AS "createdAt",
                TRUE AS "isRead"
         FROM bookings b
         JOIN pitches p ON p.pitch_id = b.pitch_id
         JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
         WHERE b.client_user_id = $1 OR pc.owner_user_id = $1
         ORDER BY b.created_at DESC LIMIT 6`,
        [req.user.userId]
      );
      return res.json(rows.map((r) => ({ ...r, id: Number(r.id) })));
    } catch (err) {
      return next(err);
    }
  });

  router.get("/notifications/unread-count", requireAuth, (_req, res) => {
    return res.json({ count: 0 });
  });

  router.patch("/notifications/read-all", requireAuth, (_req, res) => {
    return res.json({ success: true });
  });

  router.patch("/notifications/:notificationId/read", requireAuth, (_req, res) => {
    return res.json({ success: true });
  });

  router.put("/admin/venues/:venueId", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      await ensureComplexMediaColumns(pool);
      const venueId = parsePositiveInt(req.params.venueId, "ID cụm sân không hợp lệ");
      const v = (typeof req.body?.venue === "string" ? JSON.parse(req.body.venue) : req.body) || {};
      const { name, address, district, province, description, imageUrl, latitude, longitude } = v;
      const hasDescription = description !== undefined;
      const hasImageUrl = imageUrl !== undefined;
      const { rows } = await pool.query(
        `UPDATE pitch_complexes
         SET complex_name = COALESCE($1, complex_name),
             address_line = COALESCE($2, address_line),
             district = COALESCE($3, district),
             province = COALESCE($4, province),
             description = CASE WHEN $5::boolean THEN $6 ELSE description END,
             image_url = CASE WHEN $7::boolean THEN $8 ELSE image_url END,
             latitude = COALESCE($9, latitude),
             longitude = COALESCE($10, longitude),
             updated_at = NOW()
         WHERE complex_id = $11 AND owner_user_id = $12
         RETURNING complex_id AS id, complex_name AS name, address_line AS address, district, province, description, image_url AS "imageUrl", latitude, longitude`,
        [
          name || null,
          address || null,
          district || null,
          province || null,
          hasDescription,
          description ?? null,
          hasImageUrl,
          imageUrl || null,
          latitude ?? null,
          longitude ?? null,
          venueId,
          req.user.userId,
        ]
      );
      if (rows.length === 0) {
        throw new AppError(404, "VENUE_NOT_FOUND", "Không tìm thấy cụm sân thuộc quyền quản lý của bạn");
      }
      return res.json({
        ...rows[0],
        id: Number(rows[0].id),
        description: rows[0].description ?? null,
        imageUrl: rows[0].imageUrl ?? null,
      });
    } catch (err) {
      return next(err);
    }
  });

  // GET /api/v1/admin/feedback?venueId=ALL|<id> -> owner reviews & comments
  router.get("/admin/feedback", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const rawVenueId = req.query.venueId;
      const venueId =
        rawVenueId && String(rawVenueId).toUpperCase() !== "ALL" && Number.isFinite(Number(rawVenueId))
          ? Number(rawVenueId)
          : null;

      const [{ rows: reviewRows }, { rows: commentRows }] = await Promise.all([
        pool.query(
          `SELECT rv.review_id AS id,
                  rv.pitch_id AS "pitchId",
                  p.pitch_name AS "pitchName",
                  pc.complex_id AS "venueId",
                  pc.complex_name AS "venueName",
                  b.booking_code AS "bookingCode",
                  rv.rating,
                  rv.content AS comment,
                  u.full_name AS "reviewerName",
                  rv.created_at AS "createdAt"
           FROM reviews rv
           JOIN pitches p ON p.pitch_id = rv.pitch_id
           JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
           JOIN users u ON u.user_id = rv.client_user_id
           LEFT JOIN bookings b ON b.booking_id = rv.booking_id
           WHERE pc.owner_user_id = $1
             AND ($2::bigint IS NULL OR pc.complex_id = $2::bigint)
           ORDER BY rv.created_at DESC`,
          [req.user.userId, venueId]
        ),
        pool.query(
          `SELECT c.comment_id AS id,
                  p.pitch_id AS "pitchId",
                  p.pitch_name AS "pitchName",
                  pc.complex_id AS "venueId",
                  pc.complex_name AS "venueName",
                  u.full_name AS "authorName",
                  CASE
                    WHEN c.author_user_id = pc.owner_user_id THEN 'PITCH_OWNER'
                    WHEN EXISTS (
                      SELECT 1 FROM user_roles ur
                      JOIN roles r ON r.role_id = ur.role_id
                      WHERE ur.user_id = u.user_id AND r.code = 'PITCH_OWNER'
                    ) THEN 'PITCH_OWNER'
                    ELSE 'CLIENT'
                  END AS "authorRole",
                  c.content,
                  c.created_at AS "createdAt"
           FROM comments c
           JOIN pitches p ON p.pitch_id = c.target_id
           JOIN pitch_complexes pc ON pc.complex_id = p.complex_id
           JOIN users u ON u.user_id = c.author_user_id
           WHERE c.target_type = 'PITCH'
             AND c.is_hidden = FALSE
             AND pc.owner_user_id = $1
             AND ($2::bigint IS NULL OR pc.complex_id = $2::bigint)
           ORDER BY c.created_at DESC`,
          [req.user.userId, venueId]
        ),
      ]);

      const reviews = reviewRows.map((r) => ({
        ...r,
        id: Number(r.id),
        pitchId: Number(r.pitchId),
        venueId: Number(r.venueId),
        rating: Number(r.rating),
      }));
      const comments = commentRows.map((c) => ({
        ...c,
        id: Number(c.id),
        pitchId: Number(c.pitchId),
        venueId: Number(c.venueId),
      }));
      const totalReviews = reviews.length;
      const totalComments = comments.length;
      const averageRating =
        totalReviews > 0
          ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1))
          : 0;

      return res.json({
        summary: { averageRating, totalReviews, totalComments },
        reviews,
        comments,
      });
    } catch (err) {
      return next(err);
    }
  });

  // POST /api/v1/pitches/:pitchId/comments -> allow both CLIENT and PITCH_OWNER to post comments/replies
  router.post("/pitches/:pitchId/comments", requireAuth, async (req, res, next) => {
    try {
      const pitchId = parsePositiveInt(req.params.pitchId, "Mã sân không hợp lệ");
      const content = String(req.body?.content || "").trim();
      if (!content || content.length > 1000) {
        throw new AppError(400, "VALIDATION_ERROR", "Nội dung bình luận phải từ 1 đến 1000 ký tự");
      }
      const { rows } = await pool.query(
        `INSERT INTO comments (author_user_id, target_type, target_id, content)
         VALUES ($1, 'PITCH', $2, $3)
         RETURNING *`,
        [req.user.userId, pitchId, content]
      );
      return res.status(201).json({ success: true, data: rows[0] });
    } catch (err) {
      return next(err);
    }
  });

  router.delete("/admin/venues/:venueId", requireAuth, requireRole("PITCH_OWNER"), async (req, res, next) => {
    try {
      const venueId = parsePositiveInt(req.params.venueId, "ID cụm sân không hợp lệ");
      const { rowCount } = await pool.query(
        `UPDATE pitch_complexes SET status = 'INACTIVE', updated_at = NOW()
         WHERE complex_id = $1 AND owner_user_id = $2`,
        [venueId, req.user.userId]
      );
      if (rowCount === 0) {
        throw new AppError(404, "VENUE_NOT_FOUND", "Không tìm thấy cụm sân thuộc quyền quản lý của bạn");
      }
      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
