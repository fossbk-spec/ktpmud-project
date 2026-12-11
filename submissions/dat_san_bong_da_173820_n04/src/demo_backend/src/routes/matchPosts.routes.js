import express from "express";
import { z } from "zod";
import { requireAuth, optionalAuth } from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";

const createPostSchema = z.object({
  teamName: z.string().trim().max(120).optional().default(""),
  teamSize: z.enum(["5v5", "7v7", "11v11"]),
  venueId: z.number().int().positive().nullable().optional().default(null),
  venueName: z.string().trim().min(2).max(200),
  hasBookedPitch: z.boolean().optional().default(false),
  matchDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "matchDate must be YYYY-MM-DD"),
  timeRange: z.string().trim().min(3).max(40),
  skillLevel: z.enum(["FUN", "AVERAGE", "GOOD", "HARD"]),
  costSplit: z.enum(["50_50", "60_40", "70_30", "LOSER_PAYS", "NEGOTIABLE"]),
  contactPhone: z.string().trim().min(8).max(30),
  caption: z.string().trim().min(3).max(1500),
});

const updateStatusSchema = z.object({
  status: z.enum(["OPEN", "MATCHED", "CLOSED"]),
});

const createCommentSchema = z.object({
  message: z.string().trim().min(1).max(1000),
  contactPhone: z.string().trim().max(30).optional(),
});

function formatPost(row, comments, isAuthenticated = true) {
  return {
    id: Number(row.post_id),
    authorUserId: Number(row.author_user_id),
    authorName: row.author_name,
    teamName: row.team_name || "",
    teamSize: row.team_size,
    venueId: row.venue_id !== null ? Number(row.venue_id) : null,
    venueName: row.venue_name,
    hasBookedPitch: Boolean(row.has_booked_pitch),
    matchDate:
      row.match_date instanceof Date
        ? row.match_date.toISOString().slice(0, 10)
        : String(row.match_date).slice(0, 10),
    timeRange: row.time_range,
    skillLevel: row.skill_level,
    costSplit: row.cost_split,
    contactPhone: isAuthenticated ? row.contact_phone : null,
    phoneHidden: !isAuthenticated,
    caption: row.caption,
    status: row.status,
    comments,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

function formatComment(row, isAuthenticated = true) {
  return {
    id: Number(row.comment_id),
    authorUserId: Number(row.author_user_id),
    authorName: row.author_name,
    ...(isAuthenticated && row.contact_phone ? { contactPhone: row.contact_phone } : {}),
    message: row.message,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export function createMatchPostsRouter(pool) {
  const router = express.Router();

  // GET /api/v1/match-posts
  router.get("/match-posts", optionalAuth, async (req, res, next) => {
    try {
      const { teamSize, skillLevel, costSplit, status, q } = req.query;
      const where = [];
      const params = [];

      if (teamSize) {
        params.push(String(teamSize));
        where.push(`team_size = $${params.length}`);
      }
      if (skillLevel) {
        params.push(String(skillLevel));
        where.push(`skill_level = $${params.length}`);
      }
      if (costSplit) {
        params.push(String(costSplit));
        where.push(`cost_split = $${params.length}`);
      }
      if (status) {
        params.push(String(status));
        where.push(`status = $${params.length}`);
      }
      if (q && String(q).trim()) {
        params.push(`%${String(q).trim().toLowerCase()}%`);
        const p = `$${params.length}`;
        where.push(
          `(LOWER(team_name) LIKE ${p} OR LOWER(venue_name) LIKE ${p} OR LOWER(caption) LIKE ${p} OR LOWER(author_name) LIKE ${p})`
        );
      }

      const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
      const { rows: postRows } = await pool.query(
        `SELECT * FROM match_posts ${whereSql} ORDER BY created_at DESC LIMIT 100`,
        params
      );

      if (postRows.length === 0) {
        return res.json([]);
      }

      const postIds = postRows.map((r) => Number(r.post_id));
      const { rows: commentRows } = await pool.query(
        `SELECT * FROM match_post_comments
         WHERE post_id = ANY($1::bigint[])
         ORDER BY created_at ASC`,
        [postIds]
      );

      const isAuthenticated = Boolean(req.user);
      const commentsByPost = new Map();
      for (const c of commentRows) {
        const pid = Number(c.post_id);
        if (!commentsByPost.has(pid)) commentsByPost.set(pid, []);
        commentsByPost.get(pid).push(formatComment(c, isAuthenticated));
      }

      const result = postRows.map((p) =>
        formatPost(p, commentsByPost.get(Number(p.post_id)) || [], isAuthenticated)
      );
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  });

  // POST /api/v1/match-posts
  router.post("/match-posts", requireAuth, async (req, res, next) => {
    try {
      const data = createPostSchema.parse(req.body);
      const userId = Number(req.user.userId);

      const { rows: userRows } = await pool.query(
        `SELECT full_name FROM users WHERE user_id = $1`,
        [userId]
      );
      const authorName = userRows[0]?.full_name || req.user.email || "Người chơi";

      const { rows } = await pool.query(
        `INSERT INTO match_posts (
           author_user_id, author_name, team_name, team_size, venue_id, venue_name,
           has_booked_pitch, match_date, time_range, skill_level, cost_split,
           contact_phone, caption, status
         )
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'OPEN')
         RETURNING *`,
        [
          userId,
          authorName,
          data.teamName || authorName,
          data.teamSize,
          data.venueId,
          data.venueName,
          data.hasBookedPitch,
          data.matchDate,
          data.timeRange,
          data.skillLevel,
          data.costSplit,
          data.contactPhone,
          data.caption,
        ]
      );

      return res.status(201).json(formatPost(rows[0], []));
    } catch (err) {
      return next(err);
    }
  });

  // PATCH /api/v1/match-posts/:postId/status
  router.patch("/match-posts/:postId/status", requireAuth, async (req, res, next) => {
    try {
      const postId = Number(req.params.postId);
      const { status } = updateStatusSchema.parse(req.body);
      const userId = Number(req.user.userId);

      const { rows: existing } = await pool.query(
        `SELECT * FROM match_posts WHERE post_id = $1`,
        [postId]
      );
      if (existing.length === 0) {
        throw new AppError(404, "MATCH_POST_NOT_FOUND", "Không tìm thấy bài đăng ghép kèo");
      }
      if (Number(existing[0].author_user_id) !== userId && req.user.role !== "ADMIN") {
        throw new AppError(403, "FORBIDDEN", "Chỉ chủ bài đăng mới được cập nhật trạng thái");
      }

      const { rows } = await pool.query(
        `UPDATE match_posts SET status = $1, updated_at = NOW() WHERE post_id = $2 RETURNING *`,
        [status, postId]
      );
      const { rows: commentRows } = await pool.query(
        `SELECT * FROM match_post_comments WHERE post_id = $1 ORDER BY created_at ASC`,
        [postId]
      );

      return res.json(formatPost(rows[0], commentRows.map(formatComment)));
    } catch (err) {
      return next(err);
    }
  });

  // DELETE /api/v1/match-posts/:postId
  router.delete("/match-posts/:postId", requireAuth, async (req, res, next) => {
    try {
      const postId = Number(req.params.postId);
      const userId = Number(req.user.userId);

      const { rows: existing } = await pool.query(
        `SELECT author_user_id FROM match_posts WHERE post_id = $1`,
        [postId]
      );
      if (existing.length === 0) {
        throw new AppError(404, "MATCH_POST_NOT_FOUND", "Không tìm thấy bài đăng ghép kèo");
      }
      if (Number(existing[0].author_user_id) !== userId && req.user.role !== "ADMIN") {
        throw new AppError(403, "FORBIDDEN", "Chỉ chủ bài đăng mới được xóa");
      }

      await pool.query(`DELETE FROM match_posts WHERE post_id = $1`, [postId]);
      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  });

  // POST /api/v1/match-posts/:postId/comments
  router.post("/match-posts/:postId/comments", requireAuth, async (req, res, next) => {
    try {
      const postId = Number(req.params.postId);
      const data = createCommentSchema.parse(req.body);
      const userId = Number(req.user.userId);

      const { rows: existing } = await pool.query(
        `SELECT post_id FROM match_posts WHERE post_id = $1`,
        [postId]
      );
      if (existing.length === 0) {
        throw new AppError(404, "MATCH_POST_NOT_FOUND", "Không tìm thấy bài đăng ghép kèo");
      }

      const { rows: userRows } = await pool.query(
        `SELECT full_name FROM users WHERE user_id = $1`,
        [userId]
      );
      const authorName = userRows[0]?.full_name || req.user.email || "Người chơi";

      const { rows } = await pool.query(
        `INSERT INTO match_post_comments (post_id, author_user_id, author_name, contact_phone, message)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [postId, userId, authorName, data.contactPhone || null, data.message]
      );

      return res.status(201).json(formatComment(rows[0]));
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
