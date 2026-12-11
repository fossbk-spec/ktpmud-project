import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { MatchPage } from "@/pages/player/MatchPage";
import { CreateMatchPostModal } from "../CreateMatchPostModal";
import { MatchPostCard } from "../MatchPostCard";
import type { MatchPost } from "../../../types/matchPost.types";

const { mockNavigate, mockGetMatchPosts, mockCreateMatchPost, mockUpdateStatus, mockDeletePost, mockAddComment } =
  vi.hoisted(() => ({
    mockNavigate: vi.fn(),
    mockGetMatchPosts: vi.fn(),
    mockCreateMatchPost: vi.fn(),
    mockUpdateStatus: vi.fn(),
    mockDeletePost: vi.fn(),
    mockAddComment: vi.fn(),
  }));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("@/features/auth/hooks/useAuthContext", () => ({
  useAuthContext: () => ({
    isAuthenticated: true,
    user: {
      userId: "2",
      username: "Đội Giao Lưu Bách Khoa",
      email: "client@soccerbooker.vn",
      role: "CLIENT",
      token: "sb-local-2",
      type: "Bearer",
    },
    setUser: vi.fn(),
    logout: vi.fn(),
    checkAuth: vi.fn(),
  }),
}));

vi.mock("@/layouts/player/PlayerNavBar", () => ({
  PlayerNavBar: () => <nav data-testid="player-navbar">PlayerNavBar</nav>,
}));

vi.mock("@/features/venue/api/venueApi", () => ({
  getVenues: vi.fn().mockResolvedValue([
    { id: 1, name: "Cụm Sân Bóng Đá Bách Khoa", address: "Số 1 Đại Cồ Việt, Hà Nội" },
    { id: 3, name: "Sân Bóng Thành Phát", address: "Số 2 Hoàng Minh Giám, Hà Nội" },
  ]),
}));

vi.mock("../../../api/matchPostApi", () => ({
  getMatchPosts: mockGetMatchPosts,
  createMatchPost: mockCreateMatchPost,
  updateMatchPostStatus: mockUpdateStatus,
  deleteMatchPost: mockDeletePost,
  addMatchPostComment: mockAddComment,
}));

const SAMPLE_POSTS: MatchPost[] = [
  {
    id: 1,
    authorUserId: 2,
    authorName: "Đội Giao Lưu Bách Khoa",
    teamName: "Đội Giao Lưu Bách Khoa",
    teamSize: "7v7",
    venueId: 1,
    venueName: "Cụm Sân Bóng Đá Bách Khoa",
    hasBookedPitch: true,
    matchDate: "2026-12-20",
    timeRange: "17:30 - 19:00",
    skillLevel: "AVERAGE",
    costSplit: "50_50",
    contactPhone: "0900000101",
    caption: "Tối nay cần tìm 1 đối giao lưu vui vẻ sân Bách Khoa.",
    status: "OPEN",
    comments: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    authorUserId: 1,
    authorName: "CLB Phủi Cầu Giấy",
    teamName: "CLB Phủi Cầu Giấy",
    teamSize: "5v5",
    venueId: null,
    venueName: "Khu vực Cầu Giấy",
    hasBookedPitch: false,
    matchDate: "2026-12-21",
    timeRange: "19:00 - 20:30",
    skillLevel: "FUN",
    costSplit: "NEGOTIABLE",
    contactPhone: "0900000102",
    caption: "Chưa đặt sân, tìm đối đá sân 5 khu Cầu Giấy.",
    status: "OPEN",
    comments: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

describe("MatchFeed & CreateMatchPostModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetMatchPosts.mockResolvedValue(SAMPLE_POSTS);
  });

  it("renders Facebook-style feed posts, author controls, and booking CTA for unbooked pitch", async () => {
    render(
      <MemoryRouter>
        <MatchPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText("Tối nay cần tìm 1 đối giao lưu vui vẻ sân Bách Khoa.")).toBeInTheDocument();
    });

    expect(screen.getByText("Đội 7 người (7v7)", { selector: "p" })).toBeInTheDocument();
    expect(screen.getByText("Chia đôi 50/50", { selector: "p" })).toBeInTheDocument();
    expect(screen.getByText("0900000101")).toBeInTheDocument();

    // Post #1 is authored by user 2 => shows Chốt kèo & Xóa bài
    expect(screen.getByRole("button", { name: /Chốt kèo/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Xóa bài/i })).toBeInTheDocument();

    // Post #2 has hasBookedPitch: false => shows "Đặt sân ngay" button navigating to /booking
    const bookNowBtn = screen.getByRole("button", { name: /Đặt sân ngay/i });
    await userEvent.click(bookNowBtn);
    expect(mockNavigate).toHaveBeenCalledWith("/booking");
  });

  it("submits comment on a post", async () => {
    mockAddComment.mockResolvedValue({
      id: 10,
      authorUserId: 2,
      authorName: "Đội Giao Lưu Bách Khoa",
      contactPhone: "0900000155",
      message: "Bên mình nhận kèo nhé!",
      createdAt: new Date().toISOString(),
    });

    render(
      <MemoryRouter>
        <MatchPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getAllByLabelText("Nội dung bình luận nhận kèo")).toHaveLength(2);
    });

    const commentInputs = screen.getAllByLabelText("Nội dung bình luận nhận kèo");
    const phoneInputs = screen.getAllByLabelText("Số điện thoại bình luận");
    const sendButtons = screen.getAllByRole("button", { name: /Gửi/i });

    await userEvent.type(commentInputs[1], "Bên mình nhận kèo nhé!");
    await userEvent.type(phoneInputs[1], "0900000155");
    await userEvent.click(sendButtons[1]);

    await waitFor(() => {
      expect(mockAddComment).toHaveBeenCalledWith(2, {
        message: "Bên mình nhận kèo nhé!",
        contactPhone: "0900000155",
      });
    });
    expect(screen.getByText("Bên mình nhận kèo nhé!")).toBeInTheDocument();
  });

  it("validates phone number and creates a match post via CreateMatchPostModal", async () => {
    const onClose = vi.fn();
    const onCreated = vi.fn();
    mockCreateMatchPost.mockResolvedValue({
      ...SAMPLE_POSTS[0],
      id: 99,
      caption: "Tìm đối đá sân Thành Phát tối thứ 6",
    });

    render(
      <CreateMatchPostModal
        isOpen
        venues={[{ id: 1, name: "Cụm Sân Bóng Đá Bách Khoa", address: "Số 1 Đại Cồ Việt" } as never]}
        defaultAuthorName="Đội Giao Lưu Bách Khoa"
        onClose={onClose}
        onCreated={onCreated}
      />,
    );

    await userEvent.type(
      screen.getByLabelText(/Nội dung bài đăng/i),
      "Tìm đối đá sân Thành Phát tối thứ 6",
    );
    await userEvent.type(screen.getByLabelText(/SĐT liên hệ/i), "12345");
    await userEvent.click(screen.getByRole("button", { name: "Đăng bài tìm kèo" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/SĐT liên hệ không hợp lệ/i);
    expect(mockCreateMatchPost).not.toHaveBeenCalled();

    const phoneInput = screen.getByLabelText(/SĐT liên hệ/i);
    await userEvent.clear(phoneInput);
    await userEvent.type(phoneInput, "0900000188");
    await userEvent.click(screen.getByRole("button", { name: "Đăng bài tìm kèo" }));

    await waitFor(() => {
      expect(mockCreateMatchPost).toHaveBeenCalledTimes(1);
    });
    expect(onCreated).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("displays 'Đăng nhập để xem SĐT' and navigates to /login when contactPhone is masked", async () => {
    render(
      <MemoryRouter>
        <MatchPostCard
          post={{
            ...SAMPLE_POSTS[0],
            contactPhone: null,
            phoneHidden: true,
          }}
          currentUserId={null}
          isAuthenticated={false}
          onPostUpdated={vi.fn()}
          onPostDeleted={vi.fn()}
          onCommentAdded={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.queryByText("Gọi ngay")).not.toBeInTheDocument();
    const loginButtons = screen.getAllByText("Đăng nhập để xem SĐT");
    expect(loginButtons.length).toBeGreaterThanOrEqual(2);

    const ctaButton = screen.getByRole("button", { name: /Đăng nhập để xem SĐT/i });
    await userEvent.click(ctaButton);
    expect(mockNavigate).toHaveBeenCalledWith("/login");
  });
});
