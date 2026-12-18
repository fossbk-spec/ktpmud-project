import type { InternalAxiosRequestConfig } from "axios";
import { AxiosHeaders } from "axios";
import { localMockAdapter, resetStaticDemoDatabase } from "../localMockAdapter";

function makeConfig(
  method: string,
  url: string,
  data?: unknown,
  token?: string,
  params?: Record<string, unknown>,
): InternalAxiosRequestConfig {
  const headers = new AxiosHeaders();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return {
    method,
    url,
    data,
    params,
    headers,
  } as InternalAxiosRequestConfig;
}

async function loginAs(email: string, role: "PLAYER" | "ADMIN"): Promise<string> {
  const res = await localMockAdapter(
    makeConfig("POST", "/auth/login", { email, password: "Demo@123", role }),
  );
  return res.data.token as string;
}

describe("localMockAdapter - MatchPosts (Facebook-style Feed)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetStaticDemoDatabase();
  });

  it("seeds 6 synthetic matchPosts and hides contactPhone when unauthenticated, revealing it when logged in", async () => {
    const anonRes = await localMockAdapter(makeConfig("GET", "/match-posts"));
    expect(anonRes.status).toBe(200);
    expect(anonRes.data).toHaveLength(6);
    for (const post of anonRes.data as Array<{
      contactPhone: string | null;
      phoneHidden?: boolean;
      comments: Array<{ contactPhone?: string }>;
    }>) {
      expect(post.contactPhone).toBeNull();
      expect(post.phoneHidden).toBe(true);
      for (const comment of post.comments) {
        expect(comment.contactPhone).toBeUndefined();
      }
    }

    const clientToken = await loginAs("client@soccerbooker.vn", "PLAYER");
    const authRes = await localMockAdapter(makeConfig("GET", "/match-posts", undefined, clientToken));
    expect(authRes.status).toBe(200);
    expect(authRes.data).toHaveLength(6);
    expect(authRes.data[0].contactPhone).toMatch(/^0[35789]\d{8}$/);
    expect(authRes.data[0].phoneHidden).toBe(false);
  });

  it("migrates legacy localStorage database missing matchPosts field", async () => {
    const raw = window.localStorage.getItem("soccer_booker_static_db_v1");
    expect(raw).toBeTruthy();
    const parsed = JSON.parse(raw!);
    delete parsed.matchPosts;
    delete parsed.seq.matchPost;
    delete parsed.seq.matchPostComment;
    window.localStorage.setItem("soccer_booker_static_db_v1", JSON.stringify(parsed));

    const res = await localMockAdapter(makeConfig("GET", "/match-posts"));
    expect(res.status).toBe(200);
    expect(res.data).toHaveLength(6);

    const migratedRaw = window.localStorage.getItem("soccer_booker_static_db_v1");
    const migrated = JSON.parse(migratedRaw!);
    expect(Array.isArray(migrated.matchPosts)).toBe(true);
    expect(migrated.matchPosts).toHaveLength(6);
  });

  it("filters matchPosts by teamSize, skillLevel, costSplit, status, and accent-insensitive q", async () => {
    const resQuery = await localMockAdapter(
      makeConfig("GET", "/match-posts", undefined, undefined, { q: "bach khoa" }),
    );
    expect(resQuery.data.length).toBeGreaterThanOrEqual(1);
    expect(resQuery.data[0].venueName).toContain("Bách Khoa");

    const resFilters = await localMockAdapter(
      makeConfig("GET", "/match-posts", undefined, undefined, {
        teamSize: "5v5",
        skillLevel: "FUN",
        costSplit: "50_50",
        status: "OPEN",
      }),
    );
    expect(resFilters.data).toHaveLength(1);
    expect(resFilters.data[0].teamName).toBe("Đội Bóng Công Nghệ 04");
  });

  it("requires authentication and valid VN phone when creating a match post", async () => {
    await expect(
      localMockAdapter(
        makeConfig("POST", "/match-posts", {
          teamSize: "7v7",
          venueName: "Sân Bóng Thành Phát",
          hasBookedPitch: true,
          matchDate: "2026-12-20",
          timeRange: "19:00 - 20:30",
          skillLevel: "AVERAGE",
          costSplit: "50_50",
          contactPhone: "0900000199",
          caption: "Tìm đối giao lưu cuối tuần",
        }),
      ),
    ).rejects.toMatchObject({ response: { status: 401 } });

    const clientToken = await loginAs("client@soccerbooker.vn", "PLAYER");

    await expect(
      localMockAdapter(
        makeConfig(
          "POST",
          "/match-posts",
          {
            teamSize: "7v7",
            venueName: "Sân Bóng Thành Phát",
            hasBookedPitch: true,
            matchDate: "2026-12-20",
            timeRange: "19:00 - 20:30",
            skillLevel: "AVERAGE",
            costSplit: "50_50",
            contactPhone: "12345",
            caption: "Tìm đối giao lưu cuối tuần",
          },
          clientToken,
        ),
      ),
    ).rejects.toMatchObject({ response: { status: 400 } });

    const created = await localMockAdapter(
      makeConfig(
        "POST",
        "/match-posts",
        {
          teamName: "Đội Giao Lưu Test",
          teamSize: "7v7",
          venueId: 3,
          venueName: "Sân Bóng Thành Phát",
          hasBookedPitch: true,
          matchDate: "2026-12-20",
          timeRange: "19:00 - 20:30",
          skillLevel: "AVERAGE",
          costSplit: "50_50",
          contactPhone: "0900000199",
          caption: "Tìm đối giao lưu cuối tuần đá vui vẻ",
        },
        clientToken,
      ),
    );
    expect(created.status).toBe(201);
    expect(created.data.status).toBe("OPEN");
    expect(created.data.teamName).toBe("Đội Giao Lưu Test");
  });

  it("enforces author-only status updates (403 vs 200) and deletion", async () => {
    const clientToken = await loginAs("client@soccerbooker.vn", "PLAYER");
    const ownerToken = await loginAs("owner@soccerbooker.vn", "ADMIN");

    const created = await localMockAdapter(
      makeConfig(
        "POST",
        "/match-posts",
        {
          teamName: "Đội Giao Lưu 01",
          teamSize: "7v7",
          venueName: "Sân Bóng Đông Đô",
          hasBookedPitch: false,
          matchDate: "2026-12-21",
          timeRange: "17:30 - 19:00",
          skillLevel: "FUN",
          costSplit: "NEGOTIABLE",
          contactPhone: "0900000188",
          caption: "Tìm đối khu Cầu Giấy tối thứ 7",
        },
        clientToken,
      ),
    );
    const postId = created.data.id as number;

    await expect(
      localMockAdapter(
        makeConfig("PATCH", `/match-posts/${postId}/status`, { status: "MATCHED" }, ownerToken),
      ),
    ).rejects.toMatchObject({ response: { status: 403 } });

    const updated = await localMockAdapter(
      makeConfig("PATCH", `/match-posts/${postId}/status`, { status: "MATCHED" }, clientToken),
    );
    expect(updated.status).toBe(200);
    expect(updated.data.status).toBe("MATCHED");

    await expect(
      localMockAdapter(makeConfig("DELETE", `/match-posts/${postId}`, undefined, ownerToken)),
    ).rejects.toMatchObject({ response: { status: 403 } });

    const deleted = await localMockAdapter(
      makeConfig("DELETE", `/match-posts/${postId}`, undefined, clientToken),
    );
    expect(deleted.status).toBe(200);

    const listAfter = await localMockAdapter(makeConfig("GET", "/match-posts"));
    expect(listAfter.data.some((p: { id: number }) => p.id === postId)).toBe(false);
  });

  it("adds comments and notifies post author when commented by another user", async () => {
    const ownerToken = await loginAs("owner@soccerbooker.vn", "ADMIN");

    // Post #1 is authored by userId 2 (client)
    const commentRes = await localMockAdapter(
      makeConfig(
        "POST",
        "/match-posts/1/comments",
        {
          message: "Bên mình nhận kèo tối nay nhé!",
          contactPhone: "0900000177",
        },
        ownerToken,
      ),
    );
    expect(commentRes.status).toBe(201);
    expect(commentRes.data.message).toBe("Bên mình nhận kèo tối nay nhé!");

    const clientToken = await loginAs("client@soccerbooker.vn", "PLAYER");
    const notifRes = await localMockAdapter(
      makeConfig("GET", "/notifications", undefined, clientToken),
    );
    expect(
      notifRes.data.content.some(
        (n: { type: string; targetId: string }) =>
          n.type === "MATCH_COMMENT" && n.targetId === "1",
      ),
    ).toBe(true);
  });
});
