import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";

function createCompatMockPool() {
  const state = {
    seq: {
      users: 1,
      complexes: 1,
      pitches: 1,
      services: 1,
      bookings: 1,
      bookingServices: 1,
      reports: 1,
      fin: 1,
      reviews: 1,
      comments: 1,
    },
    users: [],
    roles: [
      { role_id: 1, code: "CLIENT" },
      { role_id: 2, code: "PITCH_OWNER" },
    ],
    userRoles: [],
    ownerProfiles: [],
    complexes: [],
    pitches: [],
    timeSlots: [
      { time_slot_id: 1, slot_name: "Ca Vàng 1 (17:30 - 19:00)", start_time: "17:30:00", end_time: "19:00:00" },
    ],
    weeklySlots: [],
    slotBlocks: [],
    bankAccounts: [],
    venueServices: [],
    bookings: [],
    bookingServices: [],
    depositReports: [],
    financialEntries: [],
    reviews: [],
    comments: [],
    matchPosts: [],
    matchPostComments: [],
  };

  async function query(sql, params = []) {
    const s = sql.replace(/\s+/g, " ").trim();

    if (s === "SELECT 1") return { rows: [{ "?column?": 1 }], rowCount: 1 };
    if (s.startsWith("BEGIN") || s === "COMMIT" || s === "ROLLBACK") return { rows: [], rowCount: 0 };

    // Auth & Users
    if (s.includes("SELECT user_id FROM users WHERE LOWER(email)")) {
      const found = state.users.filter((u) => u.email.toLowerCase() === params[0] || u.phone === params[1]);
      return { rows: found, rowCount: found.length };
    }
    if (s.startsWith("INSERT INTO users")) {
      const u = {
        user_id: state.seq.users++,
        full_name: params[0],
        email: params[1],
        phone: params[2],
        password_hash: params[3],
        status: params[4],
        email_verified_at: params[5],
        created_at: new Date(),
      };
      state.users.push(u);
      return { rows: [u], rowCount: 1 };
    }
    if (s.startsWith("INSERT INTO user_roles")) {
      const [uid, codes] = params;
      for (const c of codes) {
        const role = state.roles.find((r) => r.code === c);
        if (role) state.userRoles.push({ user_id: uid, role_id: role.role_id });
      }
      return { rows: [], rowCount: codes.length };
    }
    if (s.startsWith("INSERT INTO pitch_owner_profiles")) {
      state.ownerProfiles.push({ user_id: params[0], display_name: params[1] });
      return { rows: [{ user_id: params[0], display_name: params[1] }], rowCount: 1 };
    }
    if (s.includes("FROM users u LEFT JOIN user_roles")) {
      const key = params[0];
      const u =
        typeof key === "number"
          ? state.users.find((x) => x.user_id === key)
          : state.users.find((x) => x.email.toLowerCase() === String(key).toLowerCase());
      if (!u) return { rows: [], rowCount: 0 };
      const roles = state.userRoles
        .filter((ur) => ur.user_id === u.user_id)
        .map((ur) => state.roles.find((r) => r.role_id === ur.role_id).code);
      return { rows: [{ ...u, roles }], rowCount: 1 };
    }

    // Complexes, pitches, services
    if (s.startsWith("INSERT INTO pitch_complexes")) {
      const hasMedia = s.includes("description, image_url");
      const c = {
        complex_id: state.seq.complexes++,
        owner_user_id: params[0],
        complex_name: params[1],
        address_line: params[2],
        district: params[3],
        province: params[4],
        latitude: hasMedia ? null : params[5],
        longitude: hasMedia ? null : params[6],
        description: hasMedia ? params[5] : null,
        image_url: hasMedia ? params[6] : null,
        status: "ACTIVE",
      };
      state.complexes.push(c);
      if (hasMedia) {
        return {
          rows: [
            {
              id: c.complex_id,
              name: c.complex_name,
              address: c.address_line,
              district: c.district,
              description: c.description,
              imageUrl: c.image_url,
            },
          ],
          rowCount: 1,
        };
      }
      return { rows: [c], rowCount: 1 };
    }
    if (s.startsWith("UPDATE pitch_complexes SET complex_name")) {
      const [
        name,
        address,
        district,
        province,
        hasDescription,
        description,
        hasImageUrl,
        imageUrl,
        latitude,
        longitude,
        venueId,
        ownerUserId,
      ] = params;
      const c = state.complexes.find((x) => x.complex_id === venueId && x.owner_user_id === ownerUserId);
      if (!c) return { rows: [], rowCount: 0 };
      if (name) c.complex_name = name;
      if (address) c.address_line = address;
      if (district) c.district = district;
      if (province) c.province = province;
      if (hasDescription) c.description = description;
      if (hasImageUrl) c.image_url = imageUrl;
      if (latitude !== null && latitude !== undefined) c.latitude = latitude;
      if (longitude !== null && longitude !== undefined) c.longitude = longitude;
      return {
        rows: [
          {
            id: c.complex_id,
            name: c.complex_name,
            address: c.address_line,
            district: c.district,
            province: c.province,
            description: c.description,
            imageUrl: c.image_url,
            latitude: c.latitude,
            longitude: c.longitude,
          },
        ],
        rowCount: 1,
      };
    }
    if (s.includes("FROM pitch_complexes pc LEFT JOIN pitch_owner_profiles")) {
      const ownerId = params[0];
      const rows = state.complexes
        .filter((c) => c.owner_user_id === ownerId && c.status === "ACTIVE")
        .map((c) => ({
          id: c.complex_id,
          name: c.complex_name,
          address: c.address_line,
          district: c.district,
          province: c.province,
          description: c.description,
          imageUrl: c.image_url,
          phone: null,
          email: null,
        }));
      return { rows, rowCount: rows.length };
    }
    if (s.includes("WITH min_prices AS") && s.includes("FROM pitch_complexes pc")) {
      const rows = state.complexes
        .filter((c) => c.status === "ACTIVE")
        .map((c) => ({
          id: c.complex_id,
          name: c.complex_name,
          address: [c.address_line, c.district, c.province].filter(Boolean).join(", "),
          district: c.district,
          province: c.province,
          latitude: c.latitude,
          longitude: c.longitude,
          description: c.description,
          imageUrl: c.image_url || "/Old_Trafford.jpg",
          minPrice: 300000,
          averageRating: 5.0,
          reviewCount: 0,
        }));
      return { rows, rowCount: rows.length };
    }
    if (s.includes("FROM pitch_complexes WHERE complex_id = $1 AND owner_user_id = $2")) {
      const found = state.complexes.filter((c) => c.complex_id === params[0] && c.owner_user_id === params[1]);
      return { rows: found, rowCount: found.length };
    }
    if (s.includes("FROM pitch_complexes WHERE complex_id = $1")) {
      const c = state.complexes.find((x) => x.complex_id === params[0]);
      if (!c) return { rows: [], rowCount: 0 };
      return {
        rows: [
          {
            complex_id: c.complex_id,
            complex_name: c.complex_name,
            address: c.address_line,
            district: c.district,
            description: c.description,
            imageUrl: c.image_url,
          },
        ],
        rowCount: 1,
      };
    }
    if (s.includes("FROM pitches p CROSS JOIN time_slots ts")) {
      const venueId = params[0];
      const activePitches = state.pitches.filter((p) => p.complex_id === venueId && p.status === "ACTIVE");
      const rows = [];
      for (const p of activePitches) {
        for (const ts of state.timeSlots) {
          rows.push({
            pitch_id: p.pitch_id,
            pitch_name: p.pitch_name,
            pitch_type: p.pitch_type,
            deposit_amount: p.deposit_amount,
            time_slot_id: ts.time_slot_id,
            slot_name: ts.slot_name,
            start_time: ts.start_time,
            end_time: ts.end_time,
            price: 400000,
            slot_block_id: null,
            booking_id: null,
            booking_status: null,
          });
        }
      }
      return { rows, rowCount: rows.length };
    }
    if (s.startsWith("INSERT INTO pitches")) {
      const p = {
        pitch_id: state.seq.pitches++,
        complex_id: params[0],
        pitch_name: params[1],
        pitch_type: params[2],
        surface_type: params[3],
        description: params[4],
        deposit_amount: params[5],
        status: "ACTIVE",
      };
      state.pitches.push(p);
      return { rows: [p], rowCount: 1 };
    }
    if (s.includes("SELECT p.pitch_id, pc.owner_user_id, p.status FROM pitches")) {
      const p = state.pitches.find((x) => x.pitch_id === params[0]);
      if (!p) return { rows: [], rowCount: 0 };
      const c = state.complexes.find((x) => x.complex_id === p.complex_id);
      return { rows: [{ pitch_id: p.pitch_id, owner_user_id: c.owner_user_id, status: p.status }], rowCount: 1 };
    }
    if (s.startsWith("INSERT INTO pitch_weekly_slots")) {
      const [pitchId, dow, slotId, price, isActive] = params;
      state.weeklySlots.push({ pitch_id: pitchId, day_of_week: dow, time_slot_id: slotId, price, is_active: isActive });
      return { rows: [], rowCount: 1 };
    }
    if (s.includes("SELECT complex_id FROM pitch_complexes WHERE complex_id = $1 AND owner_user_id = $2")) {
      const found = state.complexes.filter((c) => c.complex_id === params[0] && c.owner_user_id === params[1]);
      return { rows: found, rowCount: found.length };
    }
    if (s.startsWith("INSERT INTO venue_services")) {
      const svc = {
        service_id: state.seq.services++,
        complex_id: params[0],
        name: params[1],
        description: params[2],
        price: params[3],
        unit: params[4],
        status: "ACTIVE",
      };
      state.venueServices.push(svc);
      return {
        rows: [{ id: svc.service_id, venueId: svc.complex_id, name: svc.name, description: svc.description, price: svc.price, unit: svc.unit, status: svc.status }],
        rowCount: 1,
      };
    }

    // Player booking context
    if (s.includes("FROM pitches p JOIN pitch_complexes pc ON pc.complex_id = p.complex_id LEFT JOIN pitch_weekly_slots")) {
      const [pitchId, isoDow, timeSlotId] = params;
      const p = state.pitches.find((x) => x.pitch_id === pitchId);
      if (!p) return { rows: [], rowCount: 0 };
      const pc = state.complexes.find((x) => x.complex_id === p.complex_id);
      const ws = state.weeklySlots.find((w) => w.pitch_id === pitchId && w.day_of_week === isoDow && w.time_slot_id === timeSlotId);
      const ts = state.timeSlots.find((t) => t.time_slot_id === timeSlotId);
      return {
        rows: [
          {
            pitch_id: p.pitch_id,
            pitch_name: p.pitch_name,
            status: p.status,
            deposit_amount: p.deposit_amount,
            complex_id: pc.complex_id,
            owner_user_id: pc.owner_user_id,
            complex_name: pc.complex_name,
            weekly_price: ws ? ws.price : null,
            start_time: ts?.start_time || "17:30:00",
            end_time: ts?.end_time || "19:00:00",
            slot_block_id: null,
          },
        ],
        rowCount: 1,
      };
    }

    if (s.startsWith("WITH inserted AS ( INSERT INTO bookings")) {
      const b = {
        booking_id: state.seq.bookings++,
        booking_code: params[0],
        client_user_id: params[1],
        pitch_id: params[2],
        booking_date: params[3],
        time_slot_id: params[4],
        status: "WAITING_FOR_DEPOSIT",
        pitch_price: params[5],
        deposit_amount: params[6],
        bank_name_snapshot: params[8],
        account_number_snapshot: params[9],
        account_holder_snapshot: params[10],
        transfer_instruction_snapshot: params[11],
        client_note: params[12],
        owner_note: null,
        expires_at: new Date(Date.now() + 4 * 3600 * 1000).toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      state.bookings.push(b);
      return { rows: [b], rowCount: 1 };
    }

    if (s.includes("FROM venue_services WHERE service_id = $1 AND complex_id = $2")) {
      const svc = state.venueServices.find((x) => x.service_id === params[0] && x.complex_id === params[1] && x.status === "ACTIVE");
      return { rows: svc ? [svc] : [], rowCount: svc ? 1 : 0 };
    }
    if (s.startsWith("INSERT INTO booking_services")) {
      const bs = {
        booking_service_id: state.seq.bookingServices++,
        booking_id: params[0],
        service_id: params[1],
        service_name: params[2],
        unit: params[3],
        unit_price: params[4],
        quantity: params[5],
        total_price: params[6],
      };
      state.bookingServices.push(bs);
      return { rows: [{ booking_service_id: bs.booking_service_id }], rowCount: 1 };
    }

    // Deposit report & Reviews & Comments
    if (s.includes("SELECT booking_id, client_user_id, pitch_id, status FROM bookings")) {
      const b = state.bookings.find((x) => x.booking_id === params[0]);
      return { rows: b ? [b] : [], rowCount: b ? 1 : 0 };
    }
    if (s.startsWith("INSERT INTO reviews")) {
      const rv = {
        review_id: state.seq.reviews++,
        booking_id: params[0],
        pitch_id: params[1],
        client_user_id: params[2],
        rating: params[3],
        content: params[4],
        created_at: new Date().toISOString(),
      };
      state.reviews.push(rv);
      return { rows: [rv], rowCount: 1 };
    }
    if (s.startsWith("INSERT INTO comments")) {
      const hasLiteralPitch = s.includes("'PITCH'");
      const cm = {
        comment_id: state.seq.comments++,
        author_user_id: params[0],
        target_type: hasLiteralPitch ? "PITCH" : params[1],
        target_id: hasLiteralPitch ? params[1] : params[2],
        content: hasLiteralPitch ? params[2] : params[3],
        is_hidden: false,
        created_at: new Date().toISOString(),
      };
      state.comments.push(cm);
      return { rows: [cm], rowCount: 1 };
    }
    if (s.includes("FROM reviews rv JOIN pitches p ON p.pitch_id = rv.pitch_id")) {
      const [ownerId, venueId] = params;
      const rows = state.reviews
        .filter((rv) => {
          const p = state.pitches.find((x) => x.pitch_id === rv.pitch_id);
          const pc = state.complexes.find((x) => x.complex_id === p.complex_id);
          return pc.owner_user_id === ownerId && (!venueId || pc.complex_id === venueId);
        })
        .sort((a, b) => b.review_id - a.review_id)
        .map((rv) => {
          const p = state.pitches.find((x) => x.pitch_id === rv.pitch_id);
          const pc = state.complexes.find((x) => x.complex_id === p.complex_id);
          const u = state.users.find((x) => x.user_id === rv.client_user_id);
          const b = state.bookings.find((x) => x.booking_id === rv.booking_id);
          return {
            id: rv.review_id,
            pitchId: p.pitch_id,
            pitchName: p.pitch_name,
            venueId: pc.complex_id,
            venueName: pc.complex_name,
            bookingCode: b?.booking_code || null,
            rating: rv.rating,
            comment: rv.content,
            reviewerName: u?.full_name || "Khách",
            createdAt: rv.created_at,
          };
        });
      return { rows, rowCount: rows.length };
    }
    if (s.includes("FROM comments c JOIN pitches p ON p.pitch_id = c.target_id")) {
      const [ownerId, venueId] = params;
      const rows = state.comments
        .filter((c) => {
          if (c.target_type !== "PITCH" || c.is_hidden) return false;
          const p = state.pitches.find((x) => x.pitch_id === c.target_id);
          if (!p) return false;
          const pc = state.complexes.find((x) => x.complex_id === p.complex_id);
          return pc.owner_user_id === ownerId && (!venueId || pc.complex_id === venueId);
        })
        .sort((a, b) => b.comment_id - a.comment_id)
        .map((c) => {
          const p = state.pitches.find((x) => x.pitch_id === c.target_id);
          const pc = state.complexes.find((x) => x.complex_id === p.complex_id);
          const u = state.users.find((x) => x.user_id === c.author_user_id);
          const roles = state.userRoles
            .filter((ur) => ur.user_id === u?.user_id)
            .map((ur) => state.roles.find((r) => r.role_id === ur.role_id)?.code);
          const authorRole = c.author_user_id === pc.owner_user_id || roles.includes("PITCH_OWNER") ? "PITCH_OWNER" : "CLIENT";
          return {
            id: c.comment_id,
            pitchId: p.pitch_id,
            pitchName: p.pitch_name,
            venueId: pc.complex_id,
            venueName: pc.complex_name,
            authorName: u?.full_name || "Người dùng",
            authorRole,
            content: c.content,
            createdAt: c.created_at,
          };
        });
      return { rows, rowCount: rows.length };
    }
    if (s.includes("SELECT booking_id, client_user_id, status FROM bookings")) {
      const b = state.bookings.find((x) => x.booking_id === params[0]);
      return { rows: b ? [b] : [], rowCount: b ? 1 : 0 };
    }
    if (s.startsWith("INSERT INTO booking_deposit_reports")) {
      const rep = {
        deposit_report_id: state.seq.reports++,
        booking_id: params[0],
        reported_by: params[1],
        reported_amount: params[2],
        client_message: params[3],
        status: "REPORTED",
        created_at: new Date().toISOString(),
      };
      state.depositReports.push(rep);
      return { rows: [rep], rowCount: 1 };
    }
    if (s.startsWith("UPDATE bookings SET client_note")) {
      const b = state.bookings.find((x) => x.booking_id === params[1]);
      if (b && (!b.client_note || !String(b.client_note).trim())) {
        b.client_note = params[0];
      }
      return { rows: [], rowCount: b ? 1 : 0 };
    }

    // Admin bookings list
    if (s.includes("FROM bookings b JOIN pitches p ON p.pitch_id = b.pitch_id") && s.includes("AS \"depositNote\"")) {
      const [ownerId, venueId] = params;
      const rows = state.bookings
        .filter((b) => {
          const p = state.pitches.find((x) => x.pitch_id === b.pitch_id);
          const pc = state.complexes.find((x) => x.complex_id === p.complex_id);
          if (pc.owner_user_id !== ownerId) return false;
          if (venueId && pc.complex_id !== venueId) return false;
          return true;
        })
        .map((b) => {
          const p = state.pitches.find((x) => x.pitch_id === b.pitch_id);
          const pc = state.complexes.find((x) => x.complex_id === p.complex_id);
          const ts = state.timeSlots.find((x) => x.time_slot_id === b.time_slot_id);
          const u = state.users.find((x) => x.user_id === b.client_user_id);
          const rep = [...state.depositReports].reverse().find((r) => r.booking_id === b.booking_id);
          const svcs = state.bookingServices.filter((bs) => bs.booking_id === b.booking_id);
          const serviceTotal = svcs.reduce((sum, a) => sum + a.total_price, 0);
          return {
            id: b.booking_id,
            bookingCode: b.booking_code,
            customerName: u.full_name,
            customerPhone: u.phone,
            venueName: pc.complex_name,
            pitchName: p.pitch_name,
            bookingDate: b.booking_date,
            startTime: ts.start_time,
            endTime: ts.end_time,
            pitchPrice: b.pitch_price,
            serviceTotal,
            totalPrice: b.pitch_price + serviceTotal,
            depositAmount: b.deposit_amount,
            status: b.status,
            expiresAt: b.expires_at,
            reportedAmount: rep?.reported_amount ?? null,
            depositReportStatus: rep?.status ?? null,
            depositNote: rep?.client_message ?? null,
            clientNote: b.client_note || rep?.client_message || null,
            addOns: svcs.map((a) => ({
              id: a.booking_service_id,
              serviceId: a.service_id,
              serviceName: a.service_name,
              name: a.service_name,
              unit: a.unit,
              price: a.unit_price,
              quantity: a.quantity,
              totalPrice: a.total_price,
            })),
          };
        });
      return { rows, rowCount: rows.length };
    }

    // Admin booking detail (GET /admin/bookings/:id or settle SELECT)
    if (s.includes("FROM bookings b JOIN pitches p ON p.pitch_id = b.pitch_id") && s.includes("AS deposit_note")) {
      const bookingId = params[0];
      const ownerId = params[1];
      const b = state.bookings.find((x) => x.booking_id === bookingId);
      if (!b) return { rows: [], rowCount: 0 };
      const p = state.pitches.find((x) => x.pitch_id === b.pitch_id);
      const pc = state.complexes.find((x) => x.complex_id === p.complex_id);
      if (ownerId && pc.owner_user_id !== ownerId) return { rows: [], rowCount: 0 };
      const ts = state.timeSlots.find((x) => x.time_slot_id === b.time_slot_id);
      const u = state.users.find((x) => x.user_id === b.client_user_id);
      const rep = [...state.depositReports].reverse().find((r) => r.booking_id === b.booking_id);
      return {
        rows: [
          {
            ...b,
            pitch_name: p.pitch_name,
            complex_id: pc.complex_id,
            complex_name: pc.complex_name,
            owner_user_id: pc.owner_user_id,
            start_time: ts.start_time,
            end_time: ts.end_time,
            customer_name: u.full_name,
            customer_phone: u.phone,
            customer_email: u.email,
            reported_amount: rep?.reported_amount ?? null,
            deposit_report_status: rep?.status ?? null,
            deposit_note: rep?.client_message ?? null,
          },
        ],
        rowCount: 1,
      };
    }

    if (s.includes("SELECT COALESCE(SUM(total_price), 0)::float AS total FROM booking_services WHERE booking_id = $1")) {
      const total = state.bookingServices
        .filter((bs) => bs.booking_id === params[0])
        .reduce((sum, a) => sum + a.total_price, 0);
      return { rows: [{ total }], rowCount: 1 };
    }

    if (s.includes("FROM booking_services WHERE booking_id = $1 ORDER BY booking_service_id ASC")) {
      const rows = state.bookingServices
        .filter((bs) => bs.booking_id === params[0])
        .map((a) => ({
          id: a.booking_service_id,
          serviceId: a.service_id,
          serviceName: a.service_name,
          unit: a.unit,
          price: a.unit_price,
          quantity: a.quantity,
          totalPrice: a.total_price,
        }));
      return { rows, rowCount: rows.length };
    }

    if (s.includes("SELECT b.*, pc.owner_user_id FROM bookings b")) {
      const b = state.bookings.find((x) => x.booking_id === params[0]);
      if (!b) return { rows: [], rowCount: 0 };
      const p = state.pitches.find((x) => x.pitch_id === b.pitch_id);
      const pc = state.complexes.find((x) => x.complex_id === p.complex_id);
      return { rows: [{ ...b, owner_user_id: pc.owner_user_id }], rowCount: 1 };
    }

    if (s.startsWith("UPDATE bookings SET status = $1::booking_status")) {
      const b = state.bookings.find((x) => x.booking_id === params[2]);
      if (b) {
        b.status = params[0];
        b.owner_note = params[1] || b.owner_note;
      }
      return { rows: [], rowCount: b ? 1 : 0 };
    }

    if (s.startsWith("UPDATE bookings SET status = 'COMPLETED'::booking_status")) {
      const b = state.bookings.find((x) => x.booking_id === params[1]);
      if (b) {
        b.status = "COMPLETED";
        if (params[0]) b.owner_note = params[0];
      }
      return { rows: [], rowCount: b ? 1 : 0 };
    }

    if (s.startsWith("INSERT INTO financial_entries")) {
      const fe = {
        financial_entry_id: state.seq.fin++,
        owner_user_id: params[0],
        booking_id: params[1],
        entry_type: "RECEIVED",
        amount: params[2],
        description: params[3],
      };
      state.financialEntries.push(fe);
      return { rows: [fe], rowCount: 1 };
    }

    // Dashboard stats queries
    if (s.includes("AS pitch_revenue") && s.includes("AS service_revenue") && s.includes("AS actual_used_hours")) {
      const [ownerId, facilityId] = params;
      const relevant = state.bookings.filter((b) => {
        const p = state.pitches.find((x) => x.pitch_id === b.pitch_id);
        const pc = state.complexes.find((x) => x.complex_id === p.complex_id);
        return pc.owner_user_id === ownerId && (!facilityId || pc.complex_id === facilityId);
      });
      const paid = relevant.filter((b) => b.status === "CONFIRMED" || b.status === "COMPLETED");
      const pitch_revenue = paid.reduce((sum, b) => sum + b.pitch_price, 0);
      const service_revenue = paid.reduce(
        (sum, b) =>
          sum + state.bookingServices.filter((bs) => bs.booking_id === b.booking_id).reduce((x, a) => x + a.total_price, 0),
        0
      );
      return {
        rows: [
          {
            pitch_revenue,
            service_revenue,
            total_revenue: pitch_revenue + service_revenue,
            total_bookings: relevant.length,
            canceled_bookings: relevant.filter((b) => ["CANCELLED", "REJECTED", "EXPIRED"].includes(b.status)).length,
            unique_customers: new Set(relevant.map((b) => b.client_user_id)).size,
            actual_used_hours: paid.length * 1.5,
          },
        ],
        rowCount: 1,
      };
    }

    if (s.includes("SELECT p.pitch_id AS \"pitchId\"") && s.includes("AS \"pitchRevenue\"")) {
      const [ownerId, facilityId] = params;
      const rows = state.pitches
        .filter((p) => {
          const pc = state.complexes.find((x) => x.complex_id === p.complex_id);
          return pc.owner_user_id === ownerId && (!facilityId || pc.complex_id === facilityId);
        })
        .map((p) => {
          const list = state.bookings.filter((b) => b.pitch_id === p.pitch_id);
          const paid = list.filter((b) => b.status === "CONFIRMED" || b.status === "COMPLETED");
          const pitchRevenue = paid.reduce((sum, b) => sum + b.pitch_price, 0);
          const serviceRevenue = paid.reduce(
            (sum, b) =>
              sum + state.bookingServices.filter((bs) => bs.booking_id === b.booking_id).reduce((x, a) => x + a.total_price, 0),
            0
          );
          return {
            pitchId: p.pitch_id,
            pitchName: p.pitch_name,
            bookingCount: list.filter((b) => ["CONFIRMED", "COMPLETED", "WAITING_FOR_DEPOSIT"].includes(b.status)).length,
            pitchRevenue,
            serviceRevenue,
            revenue: pitchRevenue + serviceRevenue,
          };
        });
      return { rows, rowCount: rows.length };
    }

    if (s.includes("SELECT bs.service_id AS \"serviceId\"")) {
      const [ownerId, facilityId] = params;
      const map = new Map();
      for (const bs of state.bookingServices) {
        const b = state.bookings.find((x) => x.booking_id === bs.booking_id);
        if (!b || (b.status !== "CONFIRMED" && b.status !== "COMPLETED")) continue;
        const p = state.pitches.find((x) => x.pitch_id === b.pitch_id);
        const pc = state.complexes.find((x) => x.complex_id === p.complex_id);
        if (pc.owner_user_id !== ownerId || (facilityId && pc.complex_id !== facilityId)) continue;
        const prev = map.get(bs.service_id) || {
          serviceId: bs.service_id,
          serviceName: bs.service_name,
          unit: bs.unit,
          quantitySold: 0,
          revenue: 0,
        };
        prev.quantitySold += bs.quantity;
        prev.revenue += bs.total_price;
        map.set(bs.service_id, prev);
      }
      const rows = Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
      return { rows, rowCount: rows.length };
    }

    if (s.includes("TO_CHAR(b.booking_date, 'YYYY-MM') AS month")) {
      const [ownerId, facilityId] = params;
      const map = new Map();
      for (const b of state.bookings) {
        if (b.status !== "CONFIRMED" && b.status !== "COMPLETED") continue;
        const p = state.pitches.find((x) => x.pitch_id === b.pitch_id);
        const pc = state.complexes.find((x) => x.complex_id === p.complex_id);
        if (pc.owner_user_id !== ownerId || (facilityId && pc.complex_id !== facilityId)) continue;
        const month = b.booking_date.slice(0, 7);
        const svcTotal = state.bookingServices
          .filter((bs) => bs.booking_id === b.booking_id)
          .reduce((sum, a) => sum + a.total_price, 0);
        const prev = map.get(month) || {
          month,
          pitchRevenue: 0,
          serviceRevenue: 0,
          totalRevenue: 0,
          bookingCount: 0,
        };
        prev.pitchRevenue += b.pitch_price;
        prev.serviceRevenue += svcTotal;
        prev.totalRevenue += b.pitch_price + svcTotal;
        prev.bookingCount += 1;
        map.set(month, prev);
      }
      const rows = Array.from(map.values()).sort((a, b) => a.month.localeCompare(b.month));
      return { rows, rowCount: rows.length };
    }

    // Match posts & comments
    if (s === "SELECT full_name FROM users WHERE user_id = $1") {
      const u = state.users.find((x) => x.user_id === params[0]);
      return { rows: u ? [{ full_name: u.full_name }] : [], rowCount: u ? 1 : 0 };
    }
    if (s.startsWith("INSERT INTO match_posts")) {
      const post = {
        post_id: state.matchPosts.length + 1,
        author_user_id: params[0],
        author_name: params[1],
        team_name: params[2],
        team_size: params[3],
        venue_id: params[4],
        venue_name: params[5],
        has_booked_pitch: params[6],
        match_date: params[7],
        time_range: params[8],
        skill_level: params[9],
        cost_split: params[10],
        contact_phone: params[11],
        caption: params[12],
        status: "OPEN",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      state.matchPosts.push(post);
      return { rows: [post], rowCount: 1 };
    }
    if (s.startsWith("SELECT * FROM match_posts")) {
      return { rows: [...state.matchPosts].reverse(), rowCount: state.matchPosts.length };
    }
    if (s.startsWith("SELECT post_id FROM match_posts WHERE post_id = $1")) {
      const p = state.matchPosts.find((x) => x.post_id === params[0]);
      return { rows: p ? [{ post_id: p.post_id }] : [], rowCount: p ? 1 : 0 };
    }
    if (s.startsWith("INSERT INTO match_post_comments")) {
      const c = {
        comment_id: state.matchPostComments.length + 1,
        post_id: params[0],
        author_user_id: params[1],
        author_name: params[2],
        contact_phone: params[3],
        message: params[4],
        created_at: new Date().toISOString(),
      };
      state.matchPostComments.push(c);
      return { rows: [c], rowCount: 1 };
    }
    if (s.startsWith("SELECT * FROM match_post_comments")) {
      const ids = params[0] || [];
      const rows = state.matchPostComments.filter((c) => ids.includes(c.post_id));
      return { rows, rowCount: rows.length };
    }

    return { rows: [], rowCount: 0 };
  }

  return {
    state,
    query,
    connect: async () => ({ query, release: () => {} }),
  };
}

describe("Compat Booking Services, Deposit Notes & Separate Revenue Analytics", () => {
  let pool;
  let app;
  let ownerToken;
  let clientToken;
  let complexId;
  let pitchId;
  let serviceWaterId;
  let serviceBallId;
  let futureTuesday;

  function getFutureTuesday() {
    const dt = new Date(Date.now() + 2 * 86400000);
    while (dt.getUTCDay() !== 2) {
      dt.setUTCDate(dt.getUTCDate() + 1);
    }
    return dt.toISOString().slice(0, 10);
  }

  beforeEach(async () => {
    futureTuesday = getFutureTuesday();
    pool = createCompatMockPool();
    app = createApp(pool);

    await request(app).post("/api/v1/auth/register").send({
      fullName: "Chủ sân Compat",
      email: "owner-compat@test.vn",
      phone: "0911111112",
      password: "Password123",
      asPitchOwner: true,
      autoVerifyDemo: true,
    });
    const loginOwner = await request(app).post("/api/v1/auth/login").send({
      email: "owner-compat@test.vn",
      password: "Password123",
    });
    ownerToken = loginOwner.body.accessToken;

    await request(app).post("/api/v1/auth/register").send({
      fullName: "Khách Compat",
      email: "client-compat@test.vn",
      phone: "0922222223",
      password: "Password123",
      asPitchOwner: false,
      autoVerifyDemo: true,
    });
    const loginClient = await request(app).post("/api/v1/auth/login").send({
      email: "client-compat@test.vn",
      password: "Password123",
    });
    clientToken = loginClient.body.accessToken;

    const pRes = await request(app)
      .post("/api/v1/owner/pitches")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        complexName: "Cụm Sân Compat",
        addressLine: "Số 1 Đại Cồ Việt",
        pitchName: "Sân 7A",
        pitchType: "7v7",
        depositAmount: 200000,
      });
    pitchId = pRes.body.data.pitch_id;
    complexId = pRes.body.data.complex_id;

    // 2026-12-01 is Tuesday (ISO 2)
    await request(app)
      .put(`/api/v1/owner/pitches/${pitchId}/weekly-slots`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        slots: [{ dayOfWeek: 2, timeSlotId: 1, price: 600000, isActive: true }],
      });

    const svc1 = await request(app)
      .post(`/api/v1/admin/venues/${complexId}/services`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ name: "Nước suối bình", price: 30000, unit: "Bình" });
    serviceWaterId = svc1.body.id;

    const svc2 = await request(app)
      .post(`/api/v1/admin/venues/${complexId}/services`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ name: "Áo pít + bóng", price: 50000, unit: "Lượt" });
    serviceBallId = svc2.body.id;
  });

  it("preserves pre-booked services & deposit note through checkout -> admin list/detail -> settle -> revenue analytics", async () => {
    // 1. Client books pitch (600,000) + pre-booked Water x2 (60,000)
    const bookRes = await request(app)
      .post("/api/v1/player/bookings")
      .set("Authorization", `Bearer ${clientToken}`)
      .send({
        pitchId,
        bookingDate: futureTuesday,
        timeSlotId: 1,
        services: [{ serviceId: serviceWaterId, quantity: 2 }],
      });
    expect(bookRes.status).toBe(201);
    expect(bookRes.body.pitchPrice).toBe(600000);
    expect(bookRes.body.serviceTotal).toBe(60000);
    expect(bookRes.body.totalPrice).toBe(660000);
    expect(bookRes.body.addOns).toHaveLength(1);
    expect(bookRes.body.addOns[0].serviceName).toBe("Nước suối bình");
    const bookingId = bookRes.body.id;

    // 2. Client submits deposit report with note
    const repRes = await request(app)
      .post(`/api/v1/bookings/${bookingId}/deposit-reports`)
      .set("Authorization", `Bearer ${clientToken}`)
      .send({
        reportedAmount: 200000,
        clientMessage: "MBBank FT998877 - Nguyen Van A",
      });
    expect(repRes.status).toBe(201);

    // 3. Owner sees pre-booked services & depositNote in GET /admin/bookings & GET /admin/bookings/:id
    const listRes = await request(app)
      .get("/api/v1/admin/bookings")
      .set("Authorization", `Bearer ${ownerToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.content[0].pitchPrice).toBe(600000);
    expect(listRes.body.content[0].serviceTotal).toBe(60000);
    expect(listRes.body.content[0].totalPrice).toBe(660000);
    expect(listRes.body.content[0].depositNote).toBe("MBBank FT998877 - Nguyen Van A");
    expect(listRes.body.content[0].clientNote).toBe("MBBank FT998877 - Nguyen Van A");
    expect(listRes.body.content[0].addOns[0].serviceName).toBe("Nước suối bình");

    const detailRes = await request(app)
      .get(`/api/v1/admin/bookings/${bookingId}`)
      .set("Authorization", `Bearer ${ownerToken}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.pitchPrice).toBe(600000);
    expect(detailRes.body.serviceTotal).toBe(60000);
    expect(detailRes.body.totalPrice).toBe(660000);
    expect(detailRes.body.depositNote).toBe("MBBank FT998877 - Nguyen Van A");
    expect(detailRes.body.addOns[0].serviceName).toBe("Nước suối bình");

    // 4. Owner confirms deposit -> RECEIVED 200,000
    const confRes = await request(app)
      .patch(`/api/v1/admin/bookings/${bookingId}/status`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ status: "BOOKED", adminNote: "Đã nhận cọc" });
    expect(confRes.status).toBe(200);

    // 5. Owner settles invoice adding Ball x1 (50,000) -> settleAmount must be (600,000 + 60,000 - 200,000) + 50,000 = 510,000!
    const settleRes = await request(app)
      .post(`/api/v1/admin/bookings/${bookingId}/settle`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        services: [{ serviceId: serviceBallId, quantity: 1 }],
        paymentMethod: "CASH",
        adminNote: "Đã thu đủ",
      });
    expect(settleRes.status).toBe(200);
    expect(settleRes.body.pitchPrice).toBe(600000);
    expect(settleRes.body.serviceTotal).toBe(110000);
    expect(settleRes.body.totalPrice).toBe(710000);
    expect(settleRes.body.addOns).toHaveLength(2);
    expect(pool.state.financialEntries).toHaveLength(2);
    expect(pool.state.financialEntries[0].amount).toBe(200000);
    expect(pool.state.financialEntries[1].amount).toBe(510000);

    // 6. Dashboard stats separates pitch vs service revenue, service breakdown, and monthly comparison
    const statsRes = await request(app)
      .get("/api/v1/admin/dashboard/stats")
      .set("Authorization", `Bearer ${ownerToken}`);
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.totalRevenue).toBe(710000);
    expect(statsRes.body.pitchRevenue).toBe(600000);
    expect(statsRes.body.serviceRevenue).toBe(110000);
    expect(statsRes.body.pitchPerformances[0].pitchRevenue).toBe(600000);
    expect(statsRes.body.pitchPerformances[0].serviceRevenue).toBe(110000);
    expect(statsRes.body.serviceBreakdown).toEqual([
      { serviceId: serviceWaterId, serviceName: "Nước suối bình", unit: "Bình", quantitySold: 2, revenue: 60000 },
      { serviceId: serviceBallId, serviceName: "Áo pít + bóng", unit: "Lượt", quantitySold: 1, revenue: 50000 },
    ]);
    const expectedMonth = futureTuesday.slice(0, 7);
    const expectedLabel = `T${Number(futureTuesday.slice(5, 7))}/${futureTuesday.slice(0, 4)}`;
    expect(statsRes.body.monthlyRevenue).toEqual([
      { month: expectedMonth, label: expectedLabel, pitchRevenue: 600000, serviceRevenue: 110000, totalRevenue: 710000, bookingCount: 1 },
    ]);
  });

  it("persists venue description & imageUrl on PUT /admin/venues/:venueId and exposes them in player venues & availability", async () => {
    const sampleImage = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/";
    const updateRes = await request(app)
      .put(`/api/v1/admin/venues/${complexId}`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        name: "Cụm Sân Compat Mới",
        address: "Số 99 Đại Cồ Việt",
        district: "Hai Bà Trưng",
        description: "Sân cỏ FIFA Quality Pro, đèn LED 500W",
        imageUrl: sampleImage,
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body).toMatchObject({
      id: complexId,
      name: "Cụm Sân Compat Mới",
      address: "Số 99 Đại Cồ Việt",
      district: "Hai Bà Trưng",
      description: "Sân cỏ FIFA Quality Pro, đèn LED 500W",
      imageUrl: sampleImage,
    });

    const adminVenuesRes = await request(app)
      .get("/api/v1/admin/venues")
      .set("Authorization", `Bearer ${ownerToken}`);
    expect(adminVenuesRes.status).toBe(200);
    expect(adminVenuesRes.body.content[0].description).toBe("Sân cỏ FIFA Quality Pro, đèn LED 500W");
    expect(adminVenuesRes.body.content[0].imageUrl).toBe(sampleImage);

    const playerVenuesRes = await request(app).get("/api/v1/player/venues");
    expect(playerVenuesRes.status).toBe(200);
    expect(playerVenuesRes.body.content[0].description).toBe("Sân cỏ FIFA Quality Pro, đèn LED 500W");
    expect(playerVenuesRes.body.content[0].imageUrl).toBe(sampleImage);

    const availRes = await request(app).get(`/api/v1/player/venues/${complexId}/availability?date=${futureTuesday}`);
    expect(availRes.status).toBe(200);
    expect(availRes.body.address).toBe("Số 99 Đại Cồ Việt");
    expect(availRes.body.district).toBe("Hai Bà Trưng");
    expect(availRes.body.description).toBe("Sân cỏ FIFA Quality Pro, đèn LED 500W");
    expect(availRes.body.imageUrl).toBe(sampleImage);
  });

  it("returns owner-scoped reviews & comments on GET /admin/feedback and allows PITCH_OWNER replies on POST /pitches/:pitchId/comments", async () => {
    // 1. Complete a booking so client can submit a review
    const bookRes = await request(app)
      .post("/api/v1/player/bookings")
      .set("Authorization", `Bearer ${clientToken}`)
      .send({ pitchId, bookingDate: futureTuesday, timeSlotId: 1 });
    expect(bookRes.status).toBe(201);
    const bookingId = bookRes.body.id;

    await request(app)
      .patch(`/api/v1/admin/bookings/${bookingId}/status`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ status: "COMPLETED" });

    const revRes = await request(app)
      .post("/api/v1/player/reviews")
      .set("Authorization", `Bearer ${clientToken}`)
      .send({ bookingId, rating: 5, content: "Mặt cỏ rất êm, ánh sáng tốt!" });
    expect(revRes.status).toBe(201);

    // 2. Client asks a question & Owner posts a reply on /pitches/:pitchId/comments
    const clientCmt = await request(app)
      .post(`/api/v1/pitches/${pitchId}/comments`)
      .set("Authorization", `Bearer ${clientToken}`)
      .send({ content: "Sân có chỗ gửi xe ô tô không ạ?" });
    expect(clientCmt.status).toBe(201);

    const ownerReply = await request(app)
      .post(`/api/v1/pitches/${pitchId}/comments`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ content: "Có bãi đỗ ô tô miễn phí ngay cổng sân bạn nhé!" });
    expect(ownerReply.status).toBe(201);

    // 3. Another owner must NOT see this owner's reviews or comments
    await request(app).post("/api/v1/auth/register").send({
      fullName: "Chủ sân Khác",
      email: "other-owner@test.vn",
      phone: "0933333333",
      password: "Password123",
      asPitchOwner: true,
      autoVerifyDemo: true,
    });
    const otherLogin = await request(app).post("/api/v1/auth/login").send({
      email: "other-owner@test.vn",
      password: "Password123",
    });
    const otherToken = otherLogin.body.accessToken;

    const otherFb = await request(app)
      .get("/api/v1/admin/feedback")
      .set("Authorization", `Bearer ${otherToken}`);
    expect(otherFb.status).toBe(200);
    expect(otherFb.body.summary).toEqual({ averageRating: 0, totalReviews: 0, totalComments: 0 });
    expect(otherFb.body.reviews).toEqual([]);
    expect(otherFb.body.comments).toEqual([]);

    // 4. Target owner sees both reviews & comments scoped to their venue
    const fbRes = await request(app)
      .get(`/api/v1/admin/feedback?venueId=${complexId}`)
      .set("Authorization", `Bearer ${ownerToken}`);
    expect(fbRes.status).toBe(200);
    expect(fbRes.body.summary).toEqual({ averageRating: 5, totalReviews: 1, totalComments: 2 });
    expect(fbRes.body.reviews).toHaveLength(1);
    expect(fbRes.body.reviews[0]).toMatchObject({
      pitchId,
      pitchName: "Sân 7A",
      venueId: complexId,
      venueName: "Cụm Sân Compat",
      rating: 5,
      comment: "Mặt cỏ rất êm, ánh sáng tốt!",
      reviewerName: "Khách Compat",
    });
    expect(fbRes.body.comments).toHaveLength(2);
    expect(fbRes.body.comments.map((c) => c.authorRole)).toContain("PITCH_OWNER");
    expect(fbRes.body.comments.map((c) => c.authorRole)).toContain("CLIENT");
  });

  it("validates invalid IDs cleanly (400 without DB error leak) and locks past slots", async () => {
    const badAvail = await request(app).get("/api/v1/player/venues/abc/availability");
    expect(badAvail.status).toBe(400);
    expect(badAvail.body.success).toBe(false);
    expect(badAvail.body.code).toBe("INVALID_ID");

    const pastAvail = await request(app).get(`/api/v1/player/venues/${complexId}/availability?date=2020-01-07`);
    expect(pastAvail.status).toBe(200);
    expect(pastAvail.body.pitches[0].slots[0].status).toBe("PAST");

    const pastBooking = await request(app)
      .post("/api/v1/player/bookings")
      .set("Authorization", `Bearer ${clientToken}`)
      .send({ pitchId, bookingDate: "2020-01-07", timeSlotId: 1 });
    expect(pastBooking.status).toBe(400);
    expect(pastBooking.body.code).toBe("PAST_SLOT");
  });

  it("hides contactPhone on GET /match-posts for unauthenticated callers and reveals it when authenticated", async () => {
    const createRes = await request(app)
      .post("/api/v1/match-posts")
      .set("Authorization", `Bearer ${clientToken}`)
      .send({
        teamName: "FC Test",
        teamSize: "7v7",
        venueId: complexId,
        venueName: "Cụm Sân Compat",
        matchDate: futureTuesday,
        timeRange: "17:30 - 19:00",
        skillLevel: "AVERAGE",
        costSplit: "50_50",
        contactPhone: "0988777666",
        caption: "Tìm kèo giao hữu tối thứ 3",
      });
    expect(createRes.status).toBe(201);
    const postId = createRes.body.id;

    const cmtRes = await request(app)
      .post(`/api/v1/match-posts/${postId}/comments`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ message: "Đội mình nhận kèo nhé", contactPhone: "0911222333" });
    expect(cmtRes.status).toBe(201);

    const anonRes = await request(app).get("/api/v1/match-posts");
    expect(anonRes.status).toBe(200);
    expect(anonRes.body).toHaveLength(1);
    expect(anonRes.body[0].contactPhone).toBeNull();
    expect(anonRes.body[0].phoneHidden).toBe(true);
    expect(anonRes.body[0].comments[0].contactPhone).toBeUndefined();

    const authRes = await request(app)
      .get("/api/v1/match-posts")
      .set("Authorization", `Bearer ${clientToken}`);
    expect(authRes.status).toBe(200);
    expect(authRes.body).toHaveLength(1);
    expect(authRes.body[0].contactPhone).toBe("0988777666");
    expect(authRes.body[0].phoneHidden).toBe(false);
    expect(authRes.body[0].comments[0].contactPhone).toBe("0911222333");
  });
});
